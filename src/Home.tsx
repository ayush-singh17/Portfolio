import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  GitBranch,
  GitCommitHorizontal,
  Layers,
  Terminal,
} from 'lucide-react'
import { chapters, intro, studies, studyPath } from './data'
import StackDrawing from './StackDrawing'
import { Diagram, Labels } from './Project'

function ChapterIndex() {
  const [replay, setReplay] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return
    try {
      if (sessionStorage.getItem('intro')) return
      sessionStorage.setItem('intro', 'seen')
    } catch {
      return
    }
    const frame = requestAnimationFrame(() => setReplay(true))
    const end = () => setReplay(false)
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
  return (
    <section className="chapter-index" aria-label="Chapter index">
      <div className="section-label flex items-center justify-between">
        <h2 className={replay ? 'eyebrow log-title' : 'eyebrow'} ref={title} tabIndex={-1}>
          <GitBranch />
          Chapter index
        </h2>
        {replay ? (
          <div className="terminal flex items-center gap-4">
            <span className="mono flex items-center gap-2">
              <Terminal size={16} />
              git log --oneline
            </span>
            <button
              onClick={() => {
                setReplay(false)
                title.current?.focus({ preventScroll: true })
              }}
            >
              Skip intro
            </button>
          </div>
        ) : (
          <span className="mono period">2025 — 2026</span>
        )}
      </div>
      <ol className={replay ? 'replay' : ''}>
        {chapters.map(([roman, name, date], i) => (
          <li key={roman}>
            <a href={'/work/#chapter-' + (i + 1)}>
              <span className="numeral mono">{roman}</span>
              <span className="chapter-name">{name}</span>
              {replay && <GitCommitHorizontal aria-hidden className="commit" />}
              <span className="mono dates">{date}</span>
              <ArrowUpRight className="diagonal" />
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Carousel() {
  const [position, setPosition] = useState(0)
  const start = useRef<[number, number] | null>(null)
  const card = useRef<HTMLAnchorElement>(null)
  const project = studies[position]
  const move = (step: number) =>
    setPosition((current) => (current + step + studies.length) % studies.length)
  useEffect(() => {
    const element = card.current!
    function finish(event: TouchEvent) {
      if (!start.current) return
      const point = event.changedTouches[0]
      const dx = point.clientX - start.current[0]
      const dy = point.clientY - start.current[1]
      start.current = null
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        if (event.cancelable) event.preventDefault()
        move(dx < 0 ? 1 : -1)
      }
    }
    element.addEventListener('touchend', finish, { passive: false })
    return () => element.removeEventListener('touchend', finish)
  }, [])
  return (
    <section
      className="carousel"
      aria-label="Selected work"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault()
          move(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      <div className="flex items-center justify-between section-label">
        <h2 className="eyebrow">
          <Layers />
          Selected work
        </h2>
        <div className="carousel-controls flex items-center gap-2">
          <span className="mono">
            {position + 1} / {studies.length}
          </span>
          <button className="icon" aria-label="Previous project" onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          <button className="icon" aria-label="Next project" onClick={() => move(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <a
          className="card"
          href={studyPath(project)}
          ref={card}
          onTouchStart={(event) => {
            const point = event.touches[0]
            start.current = event.touches.length === 1 ? [point.clientX, point.clientY] : null
          }}
          onTouchCancel={() => {
            start.current = null
          }}
        >
          <div className="card-copy">
            <Labels project={project} />
            <h3>{project.name}</h3>
            <p>{project.summary}</p>
            <span className="inline-link">
              Read case study <ArrowRight />
            </span>
          </div>
          <Diagram project={project} />
        </a>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <section className="opening">
        <div className="intro">
          <div className="eyebrow">
            <span className="rule" />
            Software developer
          </div>
          <h1>
            Ayush Singh<span>.</span>
          </h1>
          <p>{intro}</p>
          <div className="actions">
            <a className="primary" href="/work/">
              See the work <ArrowRight />
            </a>
            <a href="/contact/">
              Contact <ArrowUpRight />
            </a>
          </div>
        </div>
        <StackDrawing />
      </section>
      <ChapterIndex />
      <Carousel />
    </>
  )
}
