import { chapters, intro } from './data'
import { Journal } from './Work'

export default function Home() {
  return (
    <>
      <div className="opening">
        <h1>Ayush Singh</h1>
        <p>{intro}</p>
        <nav aria-label="Chapter index" className="chapter-index columns">
          <span className="caption">Chapters</span>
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
    </>
  )
}
