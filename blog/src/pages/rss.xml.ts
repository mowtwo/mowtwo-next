import { getPosts } from '../lib/posts'
import { esc, xml } from '../lib/xml'

export async function GET() {
  const items = (await getPosts()).map((p) => {
    const url = `https://mowtwo.com/blog/${encodeURIComponent(p.slug)}`
    return `<item><title>${esc(p.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${p.published.toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`
  })
  return xml(`<rss version="2.0"><channel><title>M2 — Notes</title><link>https://mowtwo.com/blog</link><description>Notes by Chen Wencheng (M2)</description><language>en</language>\n${items.join('\n')}\n</channel></rss>\n`)
}
