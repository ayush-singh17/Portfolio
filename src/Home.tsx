import { useProjectPanel } from './useProjectPanel'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { intro, studyPath, timeline } from './data'
import type { Project } from './data'
import { Panel } from './Work'
import { ProjectRoom } from './ProjectRoom'

type OpenProject = (project: Project) => void

function StudyLink({ project, open }: { project: Project; open: OpenProject }) {
  return (
    <a
      id={'open-' + project.slug}
      data-project={project.slug}
      href={project.flagship ? studyPath(project) : '#repo-' + project.slug}
      onClick={(event) => {
        if (project.flagship || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
        event.preventDefault()
        open(project)
      }}
    >
      {project.name} <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  )
}

function Room({ chapter, open }: { chapter: number; open: OpenProject }) {
  const { roman, title, period, rows } = timeline[chapter - 1]
  const features = rows.flat().filter((p) => p.exhibit)
  const compact = rows.map((row) => row.filter((p) => !p.exhibit)).filter((row) => row.length)
  return (
    <section
      id={'chapter-' + chapter}
      className="room"
      tabIndex={-1}
      aria-label={'Room ' + roman + ' · ' + title}
    >
      {features.length === 0 && (
        <div className="room-title">
          <span className="mono">
            Room {roman} · {period}
          </span>
          <h2>{title}</h2>
        </div>
      )}
      {features.map(
        (project, index) =>
          project.exhibit && (
            <ProjectRoom
              key={project.slug}
              project={project}
              exhibit={project.exhibit}
              label={'Room ' + roman + ' · ' + title + ' · Work ' + (index + 1)}
            />
          ),
      )}
      {compact.length > 0 && (
        <div className="studies">
          <h3 className="mono">Studies</h3>
          <ul>
            {compact.map((items) => {
              const p = items[0]
              return (
                <li key={p.slug}>
                  <div className={p.group ? 'study-group' : ''}>
                    {p.group && <strong>{p.group}</strong>}
                    {items.map((item) => (
                      <StudyLink key={item.slug} project={item} open={open} />
                    ))}
                  </div>
                  <span className="mono">
                    {[
                      p.visibility === 'private' ? 'Private repository' : '',
                      p.teamRole ? 'Group project' : '',
                      p.status === 'In progress' ? p.status : '',
                      p.stack[0],
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}

export default function Home() {
  const { open, panel } = useProjectPanel()
  return (
    <>
      <div className="gallery-index">
        <div>
          <h1>Ayush Singh</h1>
          <p>{intro}</p>
        </div>
        <nav aria-label="Room index">
          {timeline.map(({ roman, title }, i) => (
            <a key={roman} href={'#chapter-' + (i + 1)}>
              <span className="mono">{roman}.</span>
              {title}
              <ArrowDown aria-hidden="true" size={17} />
            </a>
          ))}
        </nav>
      </div>
      {timeline.map(({ roman }, i) => (
        <Room key={roman} chapter={i + 1} open={open} />
      ))}
      {panel && <Panel project={panel} />}
    </>
  )
}
