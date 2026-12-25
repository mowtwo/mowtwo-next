import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

/**
 * Optional GitHub sign-in and cloud save for the secret base. Everything is in this one file:
 *
 *   GET    /api/base/me        is it set up, who is signed in
 *   GET    /api/base/login     → GitHub → /api/base/callback → back to the game
 *   POST   /api/base/logout
 *   GET / PUT / DELETE  /api/base/save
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

async function handle(req: Request): Promise<Response> {
  const action = new URL(req.url).pathname.split('/').pop()
  const c = config()
  if (action === 'me' && req.method === 'GET') return json(c ? { ready: true, user: userOf(req, c) } : { ready: false, user: null })
  if (!c) return json({ error: 'not set up' }, 503)
  try {
    if (action === 'login' && req.method === 'GET') return login(req, c)
    if (action === 'callback' && req.method === 'GET') return await callback(req, c)
    if (action === 'logout' && req.method === 'POST') return ours(req) ? json({ ok: true }, 200, [cookie(req, SESSION, '', 0)]) : json({ error: 'wrong origin' }, 403)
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
