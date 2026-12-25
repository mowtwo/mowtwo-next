import { defineConfig } from 'astro/config'

// Served at mowtwo.com/blog: the main site forwards that path to this project, so
// everything (pages and assets) has to live under /blog here as well.
export default defineConfig({
  site: 'https://mowtwo.com',
  base: '/blog',
  outDir: './dist/blog',
  trailingSlash: 'never',
  // article images are copied into the build: visitors never load them from Sanity or RankAI
  image: { remotePatterns: [{ protocol: 'https' }] },
})
