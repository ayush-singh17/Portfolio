import {
  ArrowRight,
  ArrowUpRight,
  LockKeyhole,
  Users,
  Workflow,
  Server,
  Monitor,
  Layers,
  Database,
} from 'lucide-react'
import type { CaseProject, Project } from './data'

export function Labels({ project: p }: { project: Project }) {
  return (
    <div className="labels mono flex flex-wrap gap-x-4 gap-y-1">
      {p.visibility === 'private' && (
        <span>
          <LockKeyhole />
          Private repository
        </span>
      )}
      {p.teamRole && (
        <span>
          <Users />
          Group project
        </span>
      )}
      <span>{p.status}</span>
    </div>
  )
}

export function RepoLink({ project: p }: { project: Project }) {
  return p.repoUrl ? (
    <a href={p.repoUrl} className="inline-link">
      {p.repoUrl.includes('/blob/') ? 'View file on GitHub' : 'View on GitHub'} <ArrowUpRight />
    </a>
  ) : (
    <span className="mono flex gap-2 items-center">
      <LockKeyhole size={16} />
      Private repository
    </span>
  )
}

export function Diagram({ project }: { project: CaseProject }) {
  const icons = [Monitor, Server, Workflow, project.slug === 'movie-booking' ? Database : Layers]
  return (
    <figure className="diagram" aria-label={project.name + ' architecture'}>
      <ol>
        {project.study.architecture.map((step, i) => {
          const Icon = icons[i]
          return (
            <li key={step}>
              {i > 0 && <ArrowRight className="connector" />}
              <div>
                <Icon />
                {step}
              </div>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}
