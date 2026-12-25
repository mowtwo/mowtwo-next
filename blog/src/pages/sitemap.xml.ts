import { getPosts } from '../lib/posts'
import { xml } from '../lib/xml'

export async function GET() {
  const posts = await getPosts()
  const rows = posts.map((p) => `  <url><loc>https://mowtwo.com/blog/${encodeURIComponent(p.slug)}</loc><lastmod>${p.updated.toISOString()}</lastmod></url>`)
  if (posts.length) rows.unshift('  <url><loc>https://mowtwo.com/blog</loc></url>')
  return xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`)
}
