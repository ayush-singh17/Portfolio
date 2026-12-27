import { useLayoutEffect, useRef } from 'react'
import type { Exhibit, Project } from './data'
import { studyPath } from './data'

const clamp = (value: number) => Math.max(0, Math.min(1, value))

function followScroll(track: HTMLElement) {
  const media = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)')
  const stops = Array.from(track.querySelectorAll<HTMLElement>('.stop'), (section) => ({
    section,
    figure: section.querySelector('figure')!,
  }))
  const bar = track.querySelector<HTMLElement>('.bar')!
  let frame = 0
  function draw() {
    frame = 0
    track.classList.toggle('moving', media.matches)
    if (!media.matches) {
      for (const { section, figure } of stops) {
        section.style.opacity = ''
        figure.style.transform = ''
      }
      bar.style.width = ''
      return
    }
    const box = track.getBoundingClientRect()
    const progress = clamp(-box.top / (box.height - innerHeight))
    stops.forEach(({ section, figure }, i) => {
      const x = progress * stops.length - i
      const last = i === stops.length - 1
      const fadeIn = i === 0 ? 1 : x / 0.15 + 0.5
      const fadeOut = last ? 1 : (1 - x) / 0.15 + 0.5
      const grow = clamp((x - 0.05) / 0.5)
      const exit = last ? clamp((x - 0.8) / 0.2) : 0
      section.style.opacity = String(clamp(Math.min(fadeIn, fadeOut)))
      figure.style.transform = `scale(${0.72 + 0.3 * grow - 0.3 * exit}) translateY(${(0.5 - clamp(x)) * 3}vh)`
    })
    bar.style.width = progress * 100 + '%'
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function configure() {
    window.removeEventListener('scroll', schedule)
    if (media.matches) window.addEventListener('scroll', schedule, { passive: true })
    cancelAnimationFrame(frame)
    draw()
  }
  configure()
  window.addEventListener('resize', schedule)
  media.addEventListener('change', configure)
  const observer = new ResizeObserver(schedule)
  observer.observe(document.body)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    media.removeEventListener('change', configure)
  }
}

type RoomProps = { project: Project; exhibit: Exhibit; label: string }

export function ProjectRoom({ project, exhibit, label }: RoomProps) {
  const track = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => followScroll(track.current!), [exhibit])
  return (
    <article className="exhibit" data-project={project.slug}>
      <header className="room-pad">
        <span className="mono">{label}</span>
        <h2>{project.name}</h2>
        <p>{exhibit.intro}</p>
        <p className="mono">
          {exhibit.metadata}
          <br />
          {exhibit.hint}
        </p>
      </header>
      <div ref={track} className="track">
        <div className="stage">
          {exhibit.stops.map(({ image, alt, title, note }, index) => (
            <section key={image} className="stop">
              <figure>
                <img src={image} alt={alt} />
              </figure>
              <div className="note">
                <span className="mono">
                  {index + 1} / {exhibit.stops.length}
                </span>
                <h3>{title}</h3>
                <p>{note}</p>
              </div>
            </section>
          ))}
          <i className="bar" aria-hidden="true" />
        </div>
      </div>
      <div className="room-pad closing">
        <h3>{exhibit.closingTitle}</h3>
        <p>{exhibit.closingNote}</p>
        {project.flagship && (
          <a href={studyPath(project)} className="mono">
            Read the full case study ↗
          </a>
        )}
      </div>
    </article>
  )
}
