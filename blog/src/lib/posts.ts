import { getImage } from 'astro:assets'
import sanitize from 'sanitize-html'
import { highlight } from './code'
import { lookOf, type Look } from './look'
import { fetchPosts, type RawPost } from './sanity'

export type Heading = { id: string; text: string }
export type Picture = { src: string; srcset: string; width: number; height: number }
export type Post = {
  title: string
  slug: string
  description: string
  html: string
  /** the summary RankAI puts first, without its label */
  tldr: string
  toc: Heading[]
  faq: { q: string; a: string }[]
  cover: Picture | null
  tags: string[]
  minutes: number
  published: Date
  updated: Date
  look: Look
}

/** RankAI sends no tags; these come from the title. */
const TOPICS: [string, RegExp][] = [
  ['Agents', /\bagents?\b|\bmcp\b/i],
  ['RAG', /\brag\b|retrieval|vector|embedding/i],
  ['Electron', /electron/i],
  ['Plugins', /plugins?\b|extensions?\b/i],
  ['WebGL', /webgl|three\.?js|shader|\b3d\b/i],
  ['SEO', /\bseo\b|\baeo\b|\bgeo\b|search engine|structured data/i],
  ['Frontend', /react|next\.?js|frontend|front-end|typescript/i],
  ['Backend', /fastapi|python|postgres|backend/i],
]

const text = (html: string) =>
  sanitize(html.replace(/<\/(p|h\d|li|td|th|div|pre|blockquote)>/g, ' $&'), { allowedTags: [], allowedAttributes: {} })
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '') || 'section'

const words = (s: string) => new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter((w) => w.length > 3))
/** a first heading that only says the title again */
const repeats = (heading: string, title: string) => {
  const [h, t] = [words(heading), words(title)]
  return !heading.includes('?') && [...t].filter((w) => h.has(w)).length >= t.size * 0.8
}

/** first paragraph, cut at a word */
const opening = (html: string) => {
  const t = text(html.match(/<p>[\s\S]*?<\/p>/)?.[0] ?? html)
  return t.length <= 155 ? t : t.slice(0, 154).replace(/\s+\S*$/, '') + '…'
}

/** copy a remote image into the build; a broken one is dropped rather than failing the article */
async function picture(src: string, widths: number[]): Promise<Picture | null> {
  try {
    const img = await getImage({ src, inferSize: true, widths, format: 'webp', quality: 80 })
    return { src: img.src, srcset: img.srcSet.attribute, width: Number(img.attributes.width), height: Number(img.attributes.height) }
  } catch (e) {
    console.warn(`[blog] skipped image ${src}: ${e instanceof Error ? e.message : e}`)
    return null
  }
}

async function replaceAsync(s: string, re: RegExp, fn: (m: RegExpMatchArray) => Promise<string>) {
  const parts = await Promise.all([...s.matchAll(re)].map(fn))
  let i = 0
  return s.replace(re, () => parts[i++])
}

async function render(raw: RawPost, i: number, all: RawPost[]): Promise<Post> {
  let html = sanitize(raw.htmlContent, {
    allowedTags: [...sanitize.defaults.allowedTags, 'img', 'details', 'summary', 'del', 'ins'],
    allowedAttributes: { a: ['href', 'title', 'rel', 'target'], img: ['src', 'alt'], th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'], code: ['class'], ol: ['start'], p: ['class'], h2: ['class'] },
    allowedClasses: { p: ['rankai-tldr'], h2: ['rankai-tldr'] },
    allowedSchemes: ['https', 'http', 'mailto'],
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href ?? ''
        const outside = /^https?:\/\//.test(href) && !/^https?:\/\/(www\.)?mowtwo\.com(\/|$)/.test(href)
        const out: sanitize.Attributes = outside ? { href, target: '_blank', rel: 'noopener' } : { href }
        return { tagName, attribs: out }
      },
    },
  })
  html = html.replace(/<div>\s*<\/div>/g, '')
  html = html.replace(/^\s*<h2>([\s\S]*?)<\/h2>/, (m, t) => (repeats(text(t), raw.title) ? '' : m))
  let tldr = ''
  html = html
    .replace(/(?:<h2 class="rankai-tldr">[\s\S]*?<\/h2>\s*)?((?:<p class="rankai-tldr">[\s\S]*?<\/p>\s*)+)/, (_, p: string) => {
      tldr = p.replace(/ class="rankai-tldr"/g, '').replace(/<strong>\s*TL;?DR:?\s*<\/strong>:?\s*/i, '')
      return ''
    })
    .replace(/ class="rankai-tldr"/g, '')
  // the page prints the title itself; any other h1 becomes a section
  html = html.replace(/^\s*<h1>[\s\S]*?<\/h1>/, '').replace(/<(\/?)h1>/g, '<$1h2>')

  const cover = raw.featuredImageUrl ? await picture(raw.featuredImageUrl, [480, 960, 1600]) : null
  // the cover again at the very top of the body
  if (raw.featuredImageUrl) html = html.replace(/^\s*(?:<(?:p|figure)>\s*)?<img[^>]*src="([^"]*)"[^>]*>(?:\s*<\/(?:p|figure)>)?/, (m, src) => (src.split('?')[0] === raw.featuredImageUrl!.split('?')[0] ? '' : m))
  html = await replaceAsync(html, /<img ([^>]*)>/g, async (m) => {
    const src = m[1].match(/src="([^"]+)"/)?.[1].replace(/&amp;/g, '&')
    const alt = m[1].match(/alt="([^"]*)"/)?.[1] ?? ''
    const p = src && (await picture(src, [480, 800, 1600]))
    return p ? `<img src="${p.src}" srcset="${p.srcset}" sizes="(max-width: 760px) 92vw, 720px" width="${p.width}" height="${p.height}" alt="${alt}" loading="lazy" decoding="async">` : ''
  })
  html = html.replace(/<table>/g, '<div class="table"><table>').replace(/<\/table>/g, '</table></div>')

  const toc: Heading[] = []
  const used = new Set<string>()
  html = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, level, inner) => {
    const t = text(inner)
    let id = slugify(t)
    while (used.has(id)) id += '-2'
    used.add(id)
    if (level === '2') toc.push({ id, text: t })
    return `<h${level} id="${id}">${inner}</h${level}>`
  })

  // questions under an FAQ heading, for the structured data
  const faqPart = html.split(/<h2 /).find((s) => /^[^>]*>[^<]*(faq|frequently asked)/i.test(s)) ?? ''
  const faq = [...faqPart.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3|$)/g)].map((m) => ({ q: text(m[1]), a: text(m[2]) })).filter((x) => x.a)

  // answers fold away: they are often the longest part of the page
  if (faq.length)
    html = html
      .split(/(?=<h2 )/)
      .map((s) => (/^[^>]*>[^<]*(faq|frequently asked)/i.test(s) ? s.replace(/(<h3[^>]*>[\s\S]*?<\/h3>)([\s\S]*?)(?=<h3|<\/body|$)/g, '<details class="faq"><summary>$1</summary><div>$2</div></details>') : s))
      .join('')

  const plain = text(tldr + html)
  const tags = TOPICS.filter(([, re]) => re.test(raw.title)).map(([t]) => t)
  return {
    title: raw.title,
    slug: raw.slug,
    description: raw.metaDescription?.trim() || opening(tldr || html),
    html: await highlight(html),
    tldr,
    toc,
    faq,
    cover,
    tags,
    look: lookOf(raw.slug, tags, all.length - 1 - i), // newest first
    minutes: Math.max(1, Math.round(plain.split(' ').length / 220)),
    published: new Date(raw._createdAt),
    updated: new Date(raw._updatedAt),
  }
}

const load = async () => Promise.all((await fetchPosts()).filter((p) => p.slug && p.title).map(render))
let cache: Promise<Post[]> | undefined
/** one fetch per build; the dev server asks again on every refresh */
export const getPosts = () => (import.meta.env.DEV ? load() : (cache ??= load()))

export const day = (d: Date) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
