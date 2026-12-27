import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import './home.css'
import App from './App'
import { pages } from './data'

const root = document.getElementById('root')!
const path = window.location.pathname.replace(/index\.html$/, '').replace(/([^/.])$/, '$1/')
const page = pages.find((p) => p.path === path) ?? pages[pages.length - 1]!
const app = <App path={page.path} />
if (root.hasChildNodes()) {
  hydrateRoot(root, app)
} else {
  document.title = page.title + ' — Ayush Singh'
  createRoot(root).render(app)
}
