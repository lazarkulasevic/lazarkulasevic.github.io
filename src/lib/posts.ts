import { getCollection, type CollectionEntry } from 'astro:content'

export type Post = CollectionEntry<'blog'>

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft)
  return posts.sort((a, b) => +b.data.publishedOn - +a.data.publishedOn)
}

export const postUrl = (p: Post) => `/blog/${p.id}`

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const dd = (d: Date) => String(d.getDate()).padStart(2, '0')

/** 30 Jan 2026 */
export const shortDate = (d: Date) => `${dd(d)} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
/** 30 Jan */
export const dayMonth = (d: Date) => `${dd(d)} ${MONTHS[d.getMonth()]}`

export const tagSlug = (t: string) => t.toLowerCase().replace(/\s+/g, '-')

/** Rough reading time from the raw markdown body (code blocks count half). */
export function readingTime(body = '') {
  const code = (body.match(/```[\s\S]*?```/g) || []).join(' ')
  const prose = body.replace(/```[\s\S]*?```/g, ' ')
  const words = prose.split(/\s+/).length + code.split(/\s+/).length / 2
  return Math.max(1, Math.round(words / 230))
}

/** Tags ordered by how many posts use them. */
export function topTags(posts: Post[], limit = 8) {
  const counts = new Map<string, number>()
  posts.forEach((p) => p.data.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)))
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([t]) => t)
}
