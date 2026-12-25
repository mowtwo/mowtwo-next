import { readFile } from 'node:fs/promises'

/** Public dataset, read at build time only. Neither value is a secret. */
const PROJECT = 'm9avnozq'
/** `staging` holds test articles sent from RankAI's staging site; they never reach the live blog */
const DATASET = process.env.SANITY_DATASET === 'staging' ? 'staging' : 'production'

/** What RankAI saves per article, plus Sanity's own timestamps. */
export type RawPost = {
  title: string
  slug: string
  htmlContent: string
  featuredImageUrl?: string | null
  metaDescription?: string | null
  _createdAt: string
  _updatedAt: string
}

const QUERY = `*[_type == "RankAIBlogPosts" && !(_id in path("drafts.**")) && defined(htmlContent)] | order(_createdAt desc) {
  title, "slug": coalesce(slug.current, slug), htmlContent, featuredImageUrl, metaDescription, _createdAt, _updatedAt
}`

export async function fetchPosts(): Promise<RawPost[]> {
  if (process.env.BLOG_FIXTURES) return JSON.parse(await readFile('fixtures/posts.json', 'utf8'))
  // the live API, not the CDN: a build starts seconds after a publish and must see it
  const res = await fetch(`https://${PROJECT}.api.sanity.io/v2025-02-19/data/query/${DATASET}?query=${encodeURIComponent(QUERY)}`)
  // fail the build: the previous deployment stays up, which beats an empty blog
  if (!res.ok) throw new Error(`Sanity answered ${res.status}: ${(await res.text()).slice(0, 300)}`)
  return ((await res.json()) as { result: RawPost[] }).result
}
