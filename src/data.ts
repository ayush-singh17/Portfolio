import data from './data/projects.json'

interface Study {
  order: number
  role: string
  problem: string
  built: string
  architecture: string[]
  decision: string
  evidence: string
  limits: string
}

export interface Exhibit {
  intro: string
  metadata: string
  hint: string
  stops: { image: string; alt: string; title: string; note: string }[]
  closingTitle: string
  closingNote: string
}

export interface Project {
  exhibit?: Exhibit
  name: string
  slug: string
  chapter: number
  summary: string
  stack: string[]
  threads: string[]
  firstCommit: string | null
  lastCommit: string | null
  mainFolders: string[]
  repoUrl: string | null
  visibility: string
  status: string
  teamRole: string | null
  flagship: boolean
  screenshots: {
    src: string
    width: number
    height: number
    alt: string
    caption: string
    source: string
  }[]
  study?: Study
  group?: string
}

export const projects: Project[] = data
export const studies = projects
  .filter((p): p is Project & { study: Study } => p.flagship && !!p.study)
  .sort((a, b) => a.study.order - b.study.order)
export type CaseProject = (typeof studies)[number]
export const chapters = [
  ['I', 'First interfaces and prompts', 'Jul – Aug 2025'],
  ['II', 'Backends that have to hold up', 'Mar – Jun 2026'],
  ['III', 'AI products', 'May – Nov 2026'],
  ['IV', 'Under the hood', 'Nov – Dec 2026'],
]
export const email = 'ayushsngh1706@gmail.com'
export const github = 'https://github.com/ayush-singh17'
export const links = [
  ['Email', 'mailto:' + email],
  ['GitHub', github],
  ['LinkedIn', 'https://www.linkedin.com/in/ayush-singh-a0971b314/'],
]
export const intro = 'I build web apps, recommendation systems and AI assistants.'
export const studyPath = (p: Project) => '/work/' + p.slug + '/'
export const pages = [
  { path: '/', title: 'Developer portfolio', description: intro },
  {
    path: '/work/',
    title: 'Work',
    description: 'Four chapters of software projects, from my first interfaces to AI and embedded systems.',
  },
  ...studies.map((p) => ({ path: studyPath(p), title: p.name, description: p.summary })),
  {
    path: '/about/',
    title: 'About',
    description:
      'My background in information technology, research on journal discovery and approach to software.',
  },
  {
    path: '/contact/',
    title: 'Contact',
    description: 'Get in touch with Ayush Singh by email, GitHub or LinkedIn.',
  },
  {
    path: '/404.html',
    title: '404 · Page not found',
    description: 'This page is unavailable. Return to the portfolio or browse projects.',
  },
]

export const timeline = chapters.map(([roman, title, period], index) => {
  const rows = new Map<string, Project[]>()
  for (const p of projects.filter((p) => p.chapter === index + 1)) {
    const key = p.group ?? p.slug
    rows.set(key, [...(rows.get(key) ?? []), p])
  }
  return { roman, title, period, rows: [...rows.values()] }
})
