import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

/**
 * Optional GitHub sign-in and cloud save for the secret base. Everything is in this one file:
 *
 *   GET    /api/base/me        is it set up, who is signed in
 *   GET    /api/base/login     → GitHub → /api/base/callback → back to the game
 *   POST   /api/base/logout
 *   GET / PUT / DELETE  /api/base/save
 *   POST   /api/base/word      does anybody answer to this word
 *   GET / PUT / DELETE  /api/base/words   the list itself, for the owner of the site only
 *
 * No scope is asked for, so GitHub only tells us the public profile. Its token is used once, to
 * read who it is, and thrown away. We keep one small JSON save per account id, nothing else.
 *
 * Environment: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, and a Redis over REST
 * (KV_REST_API_URL / _TOKEN or UPSTASH_REDIS_REST_URL / _TOKEN, both set by Vercel's integration).
 * Without them `me` answers { ready: false } and the game hides the sign-in button.
 */
const env = process.env
const config = () => {
  const c = {
    id: env.GITHUB_CLIENT_ID,
    secret: env.GITHUB_CLIENT_SECRET,
    redis: env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL,
    redisToken: env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN,
  }
  return c.id && c.secret && c.redis && c.redisToken ? (c as { id: string; secret: string; redis: string; redisToken: string }) : null
}
type Config = NonNullable<ReturnType<typeof config>>
type User = { id: number; login: string; avatar: string }

const SESSION = 'm2_base'
const FLOW = 'm2_base_flow'
const DAYS = 30
const MAX_SAVE = 4096
/** the GitHub account that keeps the list of words; account numbers are public and never change hands */
const OWNER = 41664636

/* ------------------------------------------------------- small tools -- */

const json = (body: unknown, status = 200, cookies: string[] = []) => {
  const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store' })
  for (const c of cookies) headers.append('Set-Cookie', c)
  return new Response(JSON.stringify(body), { status, headers })
}
const redirect = (to: string, cookies: string[]) => {
  const headers = new Headers({ Location: to, 'Cache-Control': 'private, no-store' })
  for (const c of cookies) headers.append('Set-Cookie', c)
  return new Response(null, { status: 302, headers })
}
const cookie = (req: Request, name: string, value: string, seconds: number) =>
  `${name}=${value}; Path=/api/base; HttpOnly; SameSite=Lax; Max-Age=${seconds}${new URL(req.url).protocol === 'https:' ? '; Secure' : ''}`
const readCookie = (req: Request, name: string) =>
  req.headers
    .get('cookie')
    ?.split(/;\s*/)
    .find((c) => c.startsWith(`${name}=`))
    ?.slice(name.length + 1)

/** signed, not secret: { data, exp } + HMAC. `use` keeps one kind of cookie from passing as another. */
const mac = (c: Config, use: string, text: string) => createHmac('sha256', `m2-base:${c.secret}`).update(`${use}.${text}`).digest()
const seal = (c: Config, use: string, data: unknown, seconds: number) => {
  const text = Buffer.from(JSON.stringify({ data, exp: Date.now() + seconds * 1000 })).toString('base64url')
  return `${text}.${mac(c, use, text).toString('base64url')}`
}
function unseal<T>(c: Config, use: string, value: string | undefined): T | null {
  const [text, sig] = value?.split('.') ?? []
  if (!text || !sig) return null
  const [a, b] = [mac(c, use, text), Buffer.from(sig, 'base64url')]
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const { data, exp } = JSON.parse(Buffer.from(text, 'base64url').toString()) as { data: T; exp: number }
    return exp > Date.now() ? data : null
  } catch {
    return null
  }
}
const userOf = (req: Request, c: Config) => unseal<User>(c, 'session', readCookie(req, SESSION))
/** writes must come from our own pages */
const ours = (req: Request) => req.headers.get('origin') === new URL(req.url).origin

async function redis(c: Config, ...command: string[]) {
  const r = await fetch(c.redis, { method: 'POST', headers: { Authorization: `Bearer ${c.redisToken}`, 'Content-Type': 'application/json' }, body: JSON.stringify(command), signal: AbortSignal.timeout(6000) })
  if (!r.ok) throw new Error(`redis ${r.status}`)
  return ((await r.json()) as { result: string | null }).result
}
/** the same, for commands that answer with a list */
const redisList = async (c: Config, ...command: string[]) => ((await redis(c, ...command)) as unknown as string[] | null) ?? []
const keyOf = (u: User) => `m2-base:save:${u.id}`

/* ------------------------------------------------------------ routes -- */

type Flow = { state: string; verifier: string; zh: boolean }

function login(req: Request, c: Config) {
  const url = new URL(req.url)
  const flow: Flow = { state: randomBytes(24).toString('base64url'), verifier: randomBytes(32).toString('base64url'), zh: url.searchParams.get('lang') === 'zh' }
  const to = new URL('https://github.com/login/oauth/authorize')
  to.search = new URLSearchParams({
    client_id: c.id,
    redirect_uri: `${url.origin}/api/base/callback`,
    state: flow.state,
    code_challenge: createHash('sha256').update(flow.verifier).digest('base64url'),
    code_challenge_method: 'S256',
  }).toString()
  return redirect(to.href, [cookie(req, FLOW, seal(c, 'flow', flow, 600), 600)])
}

async function callback(req: Request, c: Config) {
  const url = new URL(req.url)
  const flow = unseal<Flow>(c, 'flow', readCookie(req, FLOW))
  const home = flow?.zh ? '/zh/secret-base' : '/secret-base'
  const done = cookie(req, FLOW, '', 0)
  const code = url.searchParams.get('code')
  // said no on GitHub, came back too late, or this is not the browser that started
  if (!flow || !code || url.searchParams.get('state') !== flow.state) return redirect(home, [done])
  try {
    const t = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: c.id, client_secret: c.secret, code, redirect_uri: `${url.origin}/api/base/callback`, code_verifier: flow.verifier }),
      signal: AbortSignal.timeout(8000),
    })
    const { access_token } = (await t.json()) as { access_token?: string }
    if (!access_token) throw new Error('no token')
    const r = await fetch('https://api.github.com/user', { headers: { Authorization: `Bearer ${access_token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'secret-base' }, signal: AbortSignal.timeout(8000) })
    if (!r.ok) throw new Error(`user ${r.status}`)
    const u = (await r.json()) as { id: number; login: string; avatar_url: string }
    const user: User = { id: u.id, login: u.login, avatar: u.avatar_url }
    return redirect(home, [done, cookie(req, SESSION, seal(c, 'session', user, DAYS * 86400), DAYS * 86400)])
  } catch (e) {
    console.error('github sign-in failed:', (e as Error).message)
    return redirect(home, [done])
  }
}

async function save(req: Request, c: Config) {
  const user = userOf(req, c)
  if (!user) return json({ error: 'signed out' }, 401)
  if (req.method === 'GET') return json({ save: JSON.parse((await redis(c, 'GET', keyOf(user))) ?? 'null') })
  if (!ours(req)) return json({ error: 'wrong origin' }, 403)
  if (req.method === 'DELETE') {
    await redis(c, 'DEL', keyOf(user))
    return json({ ok: true })
  }
  const text = await req.text()
  if (text.length > MAX_SAVE) return json({ error: 'too big' }, 413)
  let body: { save?: { at?: unknown }; seen?: unknown }
  try {
    body = JSON.parse(text)
  } catch {
    return json({ error: 'not json' }, 400)
  }
  if (typeof body?.save !== 'object' || typeof body.save?.at !== 'number' || typeof body.seen !== 'number') return json({ error: 'not a save' }, 400)
  // another device saved since this one last looked: let the player choose
  const cloud = JSON.parse((await redis(c, 'GET', keyOf(user))) ?? 'null') as { at: number } | null
  if (cloud && cloud.at !== body.seen) return json({ save: cloud }, 409)
  await redis(c, 'SET', keyOf(user), JSON.stringify(body.save))
  return json({ ok: true })
}

type Word = { word: string; who: string; name: string; say: string }
const WORDS = 'm2-base:words'
const TRIES = 10
const plain = (w: string) => w.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
/** filed under a keyed hash, so that a look at the keys gives nothing away */
const fieldOf = (c: Config, w: string) => mac(c, 'word', plain(w)).toString('base64url')
async function bodyOf(req: Request): Promise<Record<string, unknown>> {
  const text = await req.text()
  if (text.length > 1024) return {}
  try {
    const x: unknown = JSON.parse(text)
    return typeof x === 'object' && x ? (x as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}
async function word(req: Request, c: Config) {
  if (!ours(req)) return json({ error: 'wrong origin' }, 403)
  const { word: w } = await bodyOf(req)
  if (typeof w !== 'string' || !plain(w) || w.length > 40) return json({ error: 'no word' }, 400)
  // a word is short: what protects it is not being allowed to try them all
  const from = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'nobody'
  const key = `m2-base:tries:${mac(c, 'tries', from).toString('base64url').slice(0, 22)}:${Math.floor(Date.now() / 60000)}`
  const n = Number(await redis(c, 'INCR', key))
  if (n === 1) await redis(c, 'EXPIRE', key, '120')
  if (n > TRIES) return json({ error: 'slow down' }, 429)
  const found = JSON.parse((await redis(c, 'HGET', WORDS, fieldOf(c, w))) ?? 'null') as Word | null
  if (!found) return json({ error: 'nobody' }, 404)
  return json({ guest: { id: found.who, name: { zh: found.name, en: found.name }, say: { zh: found.say, en: found.say } } })
}
async function words(req: Request, c: Config) {
  if (userOf(req, c)?.id !== OWNER) return json({ error: 'not found' }, 404)
  if (req.method === 'GET') return json({ words: (await redisList(c, 'HVALS', WORDS)).map((v) => JSON.parse(v) as Word) })
  if (!ours(req)) return json({ error: 'wrong origin' }, 403)
  const b = await bodyOf(req)
  const text = (k: string, most: number) => (typeof b[k] === 'string' && (b[k] as string).length <= most ? (b[k] as string).trim() : '')
  const w = text('word', 40)
  if (!plain(w)) return json({ error: 'no word' }, 400)
  if (req.method === 'DELETE') {
    await redis(c, 'HDEL', WORDS, fieldOf(c, w))
    return json({ ok: true })
  }
  const entry: Word = { word: w, who: text('who', 4), name: text('name', 20), say: text('say', 60) }
  if (!/^g\d{1,2}$/.test(entry.who) || !entry.name) return json({ error: 'not an entry' }, 400)
  await redis(c, 'HSET', WORDS, fieldOf(c, w), JSON.stringify(entry))
  return json({ ok: true })
}

async function handle(req: Request): Promise<Response> {
  const action = new URL(req.url).pathname.split('/').pop()
  const c = config()
  if (action === 'me' && req.method === 'GET') {
    const user = c && userOf(req, c)
    return json({ ready: !!c, user, owner: user?.id === OWNER })
  }
  if (!c) return json({ error: 'not set up' }, 503)
  try {
    if (action === 'login' && req.method === 'GET') return login(req, c)
    if (action === 'callback' && req.method === 'GET') return await callback(req, c)
    if (action === 'logout' && req.method === 'POST') return ours(req) ? json({ ok: true }, 200, [cookie(req, SESSION, '', 0)]) : json({ error: 'wrong origin' }, 403)
    if (action === 'word' && req.method === 'POST') return await word(req, c)
    if (action === 'words' && req.method !== 'POST') return await words(req, c)
    if (action === 'save' && req.method !== 'POST') return await save(req, c)
    return json({ error: 'not found' }, 404)
  } catch (e) {
    console.error('secret base api:', (e as Error).message)
    return json({ error: 'try again' }, 502)
  }
}
export const GET = handle
export const POST = handle
export const PUT = handle
export const DELETE = handle
