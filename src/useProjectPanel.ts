import { useEffect, useState } from 'react'
import { projects } from './data'
import type { Project } from './data'

export function useProjectPanel() {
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
  return { open, panel }
}
