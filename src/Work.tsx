import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, X, GitBranch, Check, Terminal } from 'lucide-react'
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

const threads = ['React', 'Django', 'APIs', 'databases', 'AI/ML', 'security']
const timeline = chapters.map(([roman, title, period], index) => {
  const rows = new Map<string, Project[]>()
  for (const p of projects.filter((p) => p.chapter === index + 1)) {
    const key = p.group ?? p.slug
    rows.set(key, [...(rows.get(key) ?? []), p])
  }
  return { roman, title, period, rows: [...rows.values()] }
})

function ThreadBar({ thread, select }: { thread: string; select: (value: string) => void }) {
  const count = projects.filter((p) => p.threads.includes(thread)).length
  return (
    <div className="thread-bar columns" role="group" aria-labelledby="trace">
      <h2 id="trace">
        <GitBranch size={17} />
        Trace a thread
      </h2>
      <div className="thread-choices">
        {threads.map((t) => (
          <button key={t} onClick={() => select(thread === t ? '' : t)} aria-pressed={thread === t}>
            {thread === t && <Check size={14} aria-hidden="true" />}
            {t}
          </button>
        ))}
      </div>
      <output className="mono" aria-live="polite">
        {thread
          ? thread + ': ' + count + (count === 1 ? ' project' : ' projects')
          : projects.length + ' projects'}
      </output>
    </div>
  )
}

function CaseText({ project: p }: { project: CaseProject }) {
  const s = p.study
  return (
    <div className="case-text">
      <section>
        <h4>The problem</h4>
        <p>{s.problem}</p>
      </section>
      <section>
        <h4>What I built</h4>
        <p>{s.built}</p>
      </section>
      <section>
        <h4>Architecture</h4>
        <Diagram project={p} />
      </section>
      <section>
        <h4>One hard decision</h4>
        <p>{s.decision}</p>
      </section>
      <section>
        <h4>Evidence</h4>
        <p>{s.evidence}</p>
      </section>
      <section>
        <h4>What I’d change</h4>
        <p>{s.limits}</p>
      </section>
      <div className="repo">
        <RepoLink project={p} />
      </div>
    </div>
  )
}

type RowProps = { items: Project[]; open: (p: Project) => void; expanded: boolean; thread: string }

function Row({ items, open, expanded, thread }: RowProps) {
  const p = items[0]
  const study = expanded && p.flagship ? studies.find((item) => item.slug === p.slug) : undefined
  const match = (item: Project) => (!thread ? 'idle' : item.threads.includes(thread) ? 'match' : 'dim')
  const state = items.some((item) => match(item) === 'match') ? 'match' : match(p)
  function link(item: Project) {
    return (
      <a
        key={item.slug}
        data-project={item.slug}
        data-state={match(item)}
        id={'open-' + item.slug}
        href={item.flagship ? studyPath(item) : '#repo-' + item.slug}
        onClick={(e) => {
          if (item.flagship || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          open(item)
        }}
      >
        {item.name}
        <ArrowUpRight aria-hidden="true" />
      </a>
    )
  }
  return (
    <article className={'entry columns ' + (study ? 'case' : 'milestone')} data-state={state}>
      <div className="rail mono">
        {p.firstCommit ? (
          <time dateTime={p.firstCommit}>{date(p.firstCommit)}</time>
        ) : p.visibility === 'private' ? (
          'Private history'
        ) : (
          'No commits'
        )}
        <span aria-hidden="true" className="node" />
      </div>
      <div className="reading">
        <h3>{p.group || link(p)}</h3>
        {p.group ? (
          <div className="group-links flex flex-wrap gap-x-4">{items.map(link)}</div>
        ) : (
          <p>{p.summary}</p>
        )}
      </div>
      <aside className="notes mono">
        {p.flagship && <div className="case-tag">Case study</div>}
        {p.stack.length > 0 && (
          <div className="tech">{p.stack.slice(0, study ? undefined : 2).join(' · ')}</div>
        )}
        {(p.teamRole || p.status !== 'Public') && <Labels project={p} />}
        {(study || p.teamRole) && (
          <div className="role">
            <span>My role</span>
            {study?.study.role ?? p.teamRole}
          </div>
        )}
      </aside>
      {expanded &&
        p.screenshots.map((shot) => (
          <figure key={shot.src} className="project-shot">
            <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} />
            <figcaption className="mono">
              {shot.caption}
              <a href={shot.source}>
                Source <ArrowUpRight aria-hidden="true" />
              </a>
            </figcaption>
          </figure>
        ))}
      {study && <CaseText project={study} />}
    </article>
  )
}

function ThreadLine() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const line = ref.current!
    const root = line.parentElement!
    function align() {
      const nodes = root.querySelectorAll<HTMLElement>('.entry[data-state="match"] .node')
      if (!nodes.length) return
      const first = nodes[0].getBoundingClientRect()
      const last = nodes[nodes.length - 1].getBoundingClientRect()
      line.style.top = first.top + first.height / 2 - root.getBoundingClientRect().top + 'px'
      line.style.height = Math.max(2, last.top - first.top) + 'px'
    }
    align()
    const observer = new ResizeObserver(align)
    observer.observe(root)
    for (const row of root.querySelectorAll('article,.chapter-heading')) observer.observe(row)
    return () => observer.disconnect()
  }, [])
  return <div className="thread-line" aria-hidden="true" ref={ref} />
}

export function Journal({ expanded = false }: { expanded?: boolean }) {
  const [thread, select] = useState('')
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
    <>
      <ThreadBar thread={thread} select={select} />
      <div className="timeline">
        {expanded && <div className="commit-line" aria-hidden="true" />}
        {thread && <ThreadLine key={thread} />}
        {timeline.map(({ roman, title, period, rows }, i) => (
          <section key={roman} id={'chapter-' + (i + 1)} className="chapter" tabIndex={-1}>
            <div className="chapter-heading columns">
              <div className="caption">Chapter {roman}</div>
              <h2>{title}</h2>
              <div className="mono">{period}</div>
            </div>
            {rows.map((items) => (
              <Row key={items[0].slug} items={items} expanded={expanded} thread={thread} open={open} />
            ))}
          </section>
        ))}
      </div>
      {panel && <Panel project={panel} />}
    </>
  )
}

function HistoryReplay() {
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return
    try {
      if (sessionStorage.getItem('intro')) return
      sessionStorage.setItem('intro', 'seen')
    } catch {
      return
    }
    const frame = requestAnimationFrame(() => setPlaying(true))
    const end = () => setPlaying(false)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') end()
    }
    const timer = setTimeout(end, 3000)
    media.addEventListener('change', end)
    window.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      media.removeEventListener('change', end)
      window.removeEventListener('keydown', key)
    }
  }, [])
  if (!playing) return null
  return (
    <div className="terminal mono">
      <div className="flex items-center gap-2">
        <Terminal size={16} />
        git log --oneline
        <button className="ml-auto" onClick={() => setPlaying(false)}>
          Skip intro
        </button>
      </div>
      <ol className="replay">
        {chapters.map(([roman, title]) => (
          <li key={roman}>
            {roman}. {title}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Work() {
  return (
    <div className="page work">
      <h1>Work</h1>
      <HistoryReplay />
      <Journal />
    </div>
  )
}
