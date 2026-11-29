import { getPosts, postUrl } from '../lib/posts'
import { profile, technologies, concepts, monthYear } from '../lib/profile'

// Same shape as the old scripts/extractKnowledgeBase.js output — the AI chat backend reads this file.
export async function GET() {
  const posts = await getPosts()
  const period = (d: string) => (d === 'Present' ? 'Present' : monthYear(d))
  const kb = {
    generatedAt: new Date().toISOString(),
    profile: profile.profile,
    openToWork: profile.openToWork,
    roleInterests: profile.roleInterests,
    preferredContact: profile.preferredContact,
    pitch: profile.pitch,
    technicalSkills: technologies,
    conceptsAndPlatforms: concepts,
    workExperience: profile.worklog.map((w) => ({
      company: w.company,
      role: w.title,
      period: `${period(w.date.start)} - ${period(w.date.end)}`,
      highlights: w.summary
    })),
    sideProjects: profile.sideProjects.map(({ name, description, link }) => ({ name, description, link })),
    blog: {
      website: 'https://deployandpray.com/blog',
      articles: posts.map((p) => ({
        title: p.data.title,
        topics: p.data.tags,
        url: `https://deployandpray.com${postUrl(p)}`
      }))
    },
    contact: profile.contact
  }
  return new Response(JSON.stringify(kb, null, 2), { headers: { 'Content-Type': 'application/json' } })
}
