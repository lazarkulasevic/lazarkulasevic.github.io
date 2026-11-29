import { getPosts, postUrl } from '../lib/posts'

// Hand-rolled to keep the old /sitemap.xml URL that robots.txt points to.
export async function GET() {
  const posts = await getPosts()
  const site = 'https://deployandpray.com'
  const urls = [
    { loc: '/', lastmod: posts[0]?.data.publishedOn },
    { loc: '/portfolio/' },
    { loc: '/blog/', lastmod: posts[0]?.data.publishedOn },
    ...posts.map((p) => ({ loc: postUrl(p), lastmod: p.data.updatedOn ?? p.data.publishedOn }))
  ]
  const body = urls
    .map(
      (u) =>
        `  <url><loc>${site}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod.toISOString()}</lastmod>` : ''}</url>`
    )
    .join('\n')
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } }
  )
}
