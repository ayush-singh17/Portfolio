import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { pages, render } from './dist-ssr/render.js'

const template = await readFile('dist/index.html', 'utf8')
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
for (const page of pages) {
  const title = escape(page.title + ' — Ayush Singh')
  const description = escape(page.description)
  const meta = `<title>${title}</title>
    <meta name="description" content="${description}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:type" content="website" />
    <meta property="og:image" content="/preview.svg" />
    <meta name="twitter:card" content="summary" />`
  const html = template
    .replace(/<title>.*?<\/title>/, () => meta)
    .replace('<div id="root"></div>', () => '<div id="root">' + render(page.path) + '</div>')
  const file = 'dist' + page.path + (page.path.endsWith('/') ? 'index.html' : '')
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}
console.log('PASS · ' + pages.length + ' static pages')
