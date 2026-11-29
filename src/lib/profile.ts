import { load } from 'js-yaml'
import raw from '../data/profile.yaml?raw'

export interface WorkItem {
  title: string
  company: string
  date: { start: string; end: string }
  summary: string[]
}

export interface SideProject {
  name: string
  description: string
  link: string
  branch?: string
  branchFrom?: string
  when?: string
}

export interface Profile {
  profile: { name: string; title: string; summary: string }
  about: string
  sideProjects: SideProject[]
  contact: { linkedin: string; github: string }
  worklog: WorkItem[]
  technologies: string
  concepts: string
  openToWork: boolean
  roleInterests: string[]
  preferredContact: string
  pitch: string
}

export const profile = load(raw) as Profile

const TECH_NAMES: Record<string, string> = {
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  next: 'Next.js',
  node: 'Node.js',
  'github actions': 'GitHub Actions',
  postgresql: 'PostgreSQL',
  tiptap: 'TipTap',
  signalr: 'SignalR'
}
const CONCEPT_NAMES: Record<string, string> = {
  'trunk-based development': 'Trunk-Based Development'
}

const csv = (s: string, names: Record<string, string>) =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => names[x.toLowerCase()] ?? x)

export const technologies = csv(profile.technologies, TECH_NAMES)
export const concepts = csv(profile.concepts, CONCEPT_NAMES)

const parse = (d: string) => (d === 'Present' ? new Date() : new Date(d))
export const monthYear = (d: string) =>
  d === 'Present' ? 'present' : new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' }).format(parse(d))

/** "Paginated Web Editor – Built a rich text editor…" → { title, body } */
export function splitHighlight(s: string) {
  const i = s.indexOf(' – ')
  return i === -1 ? { title: '', body: s } : { title: s.slice(0, i), body: s.slice(i + 3) }
}

const firstStart = profile.worklog.map((w) => parse(w.date.start)).sort((a, b) => +a - +b)[0]
export const yearsInProduction = Math.floor((Date.now() - +firstStart) / (365.25 * 24 * 3600 * 1000))
export const firstDeploy = monthYear(profile.worklog[profile.worklog.length - 1].date.start)
export const projectCount = profile.worklog.reduce((n, w) => n + w.summary.length, 0)
export const current = profile.worklog[0]
