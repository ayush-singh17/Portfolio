import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { chapters, projects, studies, studyPath } from './data'
import type { CaseProject, Project } from './data'
import { Diagram, Labels, RepoLink } from './Project'

const date = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : 'No commits'

export function Study({ project: p }: { project: CaseProject }) {
  const s = p.study
  const next = studies[s.order % studies.length]
  return (
    <article className="page narrow study prose">
      <a href={'/work/#chapter-' + p.chapter} className="inline-link">
        <ArrowLeft /> All work
      </a>
      <h1>{p.name}</h1>
      <Labels project={p} />
      <p>{p.summary}</p>
      <div className="mono stack">{p.stack.join(' · ')}</div>
      <h2>The problem</h2>
      <p>{s.problem}</p>
      <h2>What I built</h2>
      <p>{s.built}</p>
      <h2>My role</h2>
      <p>{s.role}</p>
      <h2>Architecture</h2>
      <Diagram project={p} />
      <h2>One hard decision</h2>
      <p>{s.decision}</p>
      <h2>Evidence</h2>
      <p>{s.evidence}</p>
      <h2>Limits and what I’d change</h2>
      <p>{s.limits}</p>
      <div className="repo">
        <RepoLink project={p} />
      </div>
      <a className="next flex items-center justify-between" href={studyPath(next)}>
        <div>
          <span className="eyebrow">Next project</span>
          <h3>{next.name}</h3>
        </div>
        <ArrowRight />
      </a>
    </article>
  )
}

function Panel({ project: p }: { project: Project }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => {
      dialog.close()
      document.getElementById('open-' + p.slug)?.focus()
    }
  }, [p])
  return (
    <dialog
      aria-labelledby="detail-title"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        history.back()
      }}
      onClick={(e) => {
        if (e.target === ref.current && e.clientX < ref.current.getBoundingClientRect().left) history.back()
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Tab') return
        const items = ref.current!.querySelectorAll<HTMLElement>('button,a[href]')
        const from = items[e.shiftKey ? 0 : items.length - 1]
        if (document.activeElement === from) {
          e.preventDefault()
          items[e.shiftKey ? items.length - 1 : 0].focus()
        }
      }}
    >
      <div className="flex justify-between items-center">
        <span className="eyebrow">Repository</span>
        <button className="icon" onClick={() => history.back()} aria-label="Close details">
          <X />
        </button>
      </div>
      <h2 id="detail-title">{p.name}</h2>
      <Labels project={p} />
      <p>{p.summary}</p>
      {p.teamRole && (
        <p>
          <strong>My role</strong> · {p.teamRole}
        </p>
      )}
      <dl>
        <dt>Stack</dt>
        <dd>{p.stack.join(' · ') || 'No code yet'}</dd>
        <dt>First commit</dt>
        <dd>{date(p.firstCommit)}</dd>
        <dt>Last commit</dt>
        <dd>{date(p.lastCommit)}</dd>
        <dt>Main folders</dt>
        <dd>{p.mainFolders.join(' / ') || (p.firstCommit ? 'Root files only' : 'No folders yet')}</dd>
      </dl>
      <RepoLink project={p} />
    </dialog>
  )
}

function Row({ items, open }: { items: Project[]; open: (p: Project) => void }) {
  const p = items[0]
  function link(item: Project) {
    return (
      <a
        key={item.slug}
        data-project={item.slug}
        id={'open-' + item.slug}
        href={item.flagship ? studyPath(item) : '#repo-' + item.slug}
        onClick={(e) => {
          if (item.flagship || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          open(item)
        }}
      >
        {item.name}
        {item.flagship ? <ArrowRight /> : <ArrowUpRight />}
      </a>
    )
  }
  return (
    <article className="entry">
      <div className="rail mono">
        {p.firstCommit
          ? date(p.firstCommit)
          : p.visibility === 'private'
            ? 'Private history'
            : 'No commits'}
      </div>
      <div>
        <h3>{p.group || link(p)}</h3>
        {p.group ? (
          <div className="group-links flex flex-wrap gap-x-4">{items.map(link)}</div>
        ) : (
          <p>{p.summary}</p>
        )}
        {(p.status !== 'Public' || p.teamRole) && <Labels project={p} />}
        {p.teamRole && <p className="role">{p.teamRole}</p>}
      </div>
      <aside className="mono">
        {p.flagship && <div className="case-tag">Case study</div>}
        {p.stack.slice(0, 2).join(' · ')}
      </aside>
    </article>
  )
}

export function Work() {
  const [panel, setPanel] = useState<Project | null>(null)
  function open(p: Project) {
    history.pushState({ panel: p.slug }, '', '#repo-' + p.slug)
    setPanel(p)
  }
  useEffect(() => {
    function sync() {
      const match = projects.find((p) => !p.flagship && location.hash === '#repo-' + p.slug)
      if (match && history.state?.panel !== match.slug) {
        history.replaceState(null, '', location.pathname)
        open(match)
      } else setPanel(match ?? null)
    }
    sync()
    if (location.hash.startsWith('#chapter-'))
      document.getElementById(location.hash.slice(1))?.scrollIntoView()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  return (
    <div className="page work">
      <h1>Work</h1>
      <p>Four chapters, ordered by the first commit in each project.</p>
      {chapters.map(([roman, name, period], i) => {
        const rows = new Map<string, Project[]>()
        for (const p of projects.filter((p) => p.chapter === i + 1)) {
          const key = p.group ?? p.slug
          rows.set(key, [...(rows.get(key) ?? []), p])
        }
        return (
          <section key={roman} id={'chapter-' + (i + 1)} className="chapter">
            <div className="eyebrow">
              Chapter {roman} · {period}
            </div>
            <h2>{name}</h2>
            {[...rows].map(([key, items]) => (
              <Row key={key} items={items} open={open} />
            ))}
          </section>
        )
      })}
      {panel && <Panel project={panel} />}
    </div>
  )
}
