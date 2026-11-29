import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { getPosts, postUrl } from '../lib/posts'

export async function GET(context: APIContext) {
  const posts = await getPosts()
  return rss({
    title: 'deploy & pray',
    description:
      'Reducing the finger-crossing — ideas, strategies and stories from software development, by Lazar Kulasevic.',
    site: context.site!,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.publishedOn,
      link: postUrl(p),
      categories: p.data.tags
    }))
  })
}
