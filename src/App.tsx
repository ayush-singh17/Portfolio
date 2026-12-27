import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, Copy, Mail, Menu, Moon, Sun, X } from 'lucide-react'
import { email, github, links, studies, studyPath } from './data'
import Home from './Home'
import { Study, Work } from './Work'

const navigation = [
  ['Home', '/'],
  ['Work', '/work/'],
  ['About', '/about/'],
  ['Contact', '/contact/'],
]

function ThemeSwitch() {
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    function update() {
      try {
        if (localStorage.getItem('theme')) return
      } catch {}
      if (!document.documentElement.dataset.manual) applyTheme(media.matches)
    }
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  function applyTheme(dark: boolean) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#121821' : '#FFFFFF')
  }
  function toggle() {
    const root = document.documentElement
    applyTheme(root.dataset.theme !== 'dark')
    root.dataset.manual = 'true'
    try {
      localStorage.setItem('theme', root.dataset.theme!)
    } catch {}
  }
  return (
    <button className="theme icon" onClick={toggle} aria-label="Toggle color theme">
      <Moon className="moon" />
      <Sun className="sun" />
    </button>
  )
}

function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('keydown', key)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('pointerdown', dismiss)
    }
  }, [open])
  return (
    <header className="wrap flex items-center justify-between" ref={header}>
      <a className="mark" href="/" aria-label="Ayush Singh home">
        <svg viewBox="0 0 54 36" width="47" aria-hidden="true">
          <path
            fill="currentColor"
            d="M0 33 17 3h9l4 30h-8l-.7-6H12l-3 6H0Zm15-12h6l-1-10Zm15 4h12c3 0 4-4 1-4l-5-1c-12-2-8-17 3-17h13l-3 7H40c-3 0-4 4-1 4l5 1c13 2 8 18-3 18H31z"
          />
        </svg>
      </a>
      <button
        ref={trigger}
        aria-controls="navigation"
        aria-expanded={open}
        className="menu icon"
        onClick={() => setOpen(!open)}
        aria-label="Menu"
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav id="navigation" aria-label="Main" className={open ? 'open' : ''}>
        {navigation.map(([label, url]) => (
          <a
            key={url}
            href={url}
            aria-current={path === url || (url === '/work/' && path.startsWith(url)) ? 'page' : undefined}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="tools flex gap-4 items-center">
        <a href={github} className="github flex items-center gap-1">
          GitHub <ArrowUpRight size={16} />
        </a>
        <ThemeSwitch />
      </div>
    </header>
  )
}

function Contact() {
  const [notice, setNotice] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setNotice('Email copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.getElementById('email')!)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      setNotice('Email selected. Copy it with your device’s copy command.')
    }
  }
  return (
    <article className="page narrow">
      <h1>Contact</h1>
      <p>Write to me about a project, a research question or an opportunity.</p>
      <div className="email flex flex-wrap items-center gap-2">
        <a id="email" href={'mailto:' + email}>
          {email}
        </a>
        <button className="icon" aria-label="Copy email" onClick={copy}>
          {notice === 'Email copied' ? <Check /> : <Copy />}
        </button>
      </div>
      <div role="status" className="mono min-h-6">
        {notice}
      </div>
      {links.slice(1).map(([name, url]) => (
        <a key={url} href={url} className="social flex justify-between items-center">
          {name}
          <ArrowUpRight />
        </a>
      ))}
    </article>
  )
}

function About() {
  return (
    <article className="page narrow prose">
      <h1>About me</h1>
      <p>
        I’m Ayush Singh. I started with a restaurant reservation form. By the time I built a cinema booking
        system, the question had changed. What happens when two people click the same seat at once?
      </p>
      <h2>Education</h2>
      <p>
        I study Information Technology at Manipal Institute of Technology, Manipal. My projects range from
        browser interfaces to programming a stepper motor on an ARM microcontroller.
      </p>
      <h2>Research</h2>
      <p>
        My faculty-mentored work on JournalFinder asks how well a research abstract can identify a suitable
        journal. I compare different ways to describe a journal and test them against papers held out of the
        index.
      </p>
      <a className="inline-link" href={studyPath(studies[0])}>
        Read the study <ArrowRight />
      </a>
      <h2>How I work</h2>
      <p>
        I like to start with a failure I can reproduce. For a booking system that means competing requests.
        For a desktop assistant it means a document that tries to give the assistant orders. Those examples
        become tests I can run again.
      </p>
      <a className="inline-link" href="/contact/">
        <Mail /> Contact me
      </a>
    </article>
  )
}

function NotFound() {
  return (
    <article className="page narrow">
      <span className="eyebrow">404</span>
      <h1>Page not found</h1>
      <p>That address doesn’t match a page in this portfolio.</p>
      <div className="actions">
        <a className="primary" href="/">
          Home
        </a>
        <a href="/work/">
          Work <ArrowRight />
        </a>
      </div>
    </article>
  )
}

export default function App({ path }: { path: string }) {
  const project = studies.find((p) => studyPath(p) === path)
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header path={path} />
      <main className="wrap" id="main" tabIndex={-1}>
        {project ? (
          <Study project={project} />
        ) : path === '/' ? (
          <Home />
        ) : path === '/work/' ? (
          <Work />
        ) : path === '/about/' ? (
          <About />
        ) : path === '/contact/' ? (
          <Contact />
        ) : (
          <NotFound />
        )}
      </main>
      <footer className="wrap flex flex-wrap items-center justify-between gap-4">
        <span className="mono">Ayush Singh</span>
        <div className="flex flex-wrap gap-x-6">
          {links.map(([name, url]) => (
            <a href={url} key={url}>
              {name}
              <ArrowUpRight size={15} />
            </a>
          ))}
        </div>
      </footer>
    </>
  )
}
