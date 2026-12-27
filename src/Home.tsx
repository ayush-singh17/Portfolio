import { useEffect, useRef } from 'react'
import { chapters, intro } from './data'
import { Journal } from './Work'

export default function Home() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let dispose: (() => void) | undefined
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const setup = async () => {
      dispose?.()
      dispose = undefined
      if (preference.matches) return
      const { animateJournal } = await import('./motion')
      if (root.current && !dispose && !preference.matches) dispose = animateJournal(root.current)
    }
    void setup()
    preference.addEventListener('change', setup)
    return () => {
      preference.removeEventListener('change', setup)
      dispose?.()
    }
  }, [])
  return (
    <div className="journal-home" ref={root}>
      <div className="opening">
        <h1>Ayush Singh</h1>
        <p>{intro}</p>
        <nav aria-label="Chapter index" className="chapter-index columns">
          <div className="command mono">
            <span aria-hidden="true">$</span> <code>git log --oneline</code>
            <button type="button" hidden>
              Skip intro
            </button>
          </div>
          <ol>
            {chapters.map(([roman, title, dates], i) => (
              <li key={roman}>
                <a href={'#chapter-' + (i + 1)}>
                  <span className="index-desc">
                    <span className="numeral mono">{roman}.</span>
                    <span className="index-title">{title}</span>
                    <span className="leader" aria-hidden="true" />
                  </span>
                  <span className="dates mono">{dates}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <Journal expanded />
    </div>
  )
}
