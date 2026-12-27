import assert from 'node:assert/strict'
import { preview } from 'vite'
import { readFile, access } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import axe from 'axe-core'

const readJSON = async (file) => JSON.parse(await readFile(file, 'utf8'))
const data = await readJSON('src/data/projects.json')
const cases = data.filter((p) => p.flagship).sort((a, b) => a.study.order - b.study.order)
const details = data.filter((p) => !p.flagship)
const route = (p) => '/work/' + p.slug + '/'
const routes = ['/', '/work/', '/about/', '/contact/', ...cases.map(route), '/404.html']
const mail = 'ayushsngh1706@gmail.com'
const contact = [
  'mailto:' + mail,
  'https://github.com/ayush-singh17',
  'https://www.linkedin.com/in/ayush-singh-a0971b314/',
]
const root = resolve('dist')
const fileFor = (path) => resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : ''))
let current = 'F12'
function pass(id, context, message) {
  console.log('PASS', id, context, message)
}
async function validate() {
  const fields =
    'slug name chapter summary stack threads firstCommit lastCommit mainFolders repoUrl visibility status teamRole flagship screenshots'.split(
      ' ',
    )
  const expected = (await readFile('DESIGN.md', 'utf8')).split('## 7. Story arc')[1].split('## 8.')[0]
  const chapters = expected.split('\n').filter((line) => /^\| [IV]+\./.test(line))
  assert.equal(chapters.length, 4)
  for (const [i, line] of chapters.entries()) {
    const names = line
      .split('|')[3]
      .replace(' (JournalFinder)', '')
      .replaceAll('★ ', '')
      .split(',')
      .map((s) => s.trim())
    const chapter = data.filter((p) => p.chapter === i + 1)
    assert.deepEqual(
      chapter
        .map((p) => (p.repoUrl ? new URL(p.repoUrl).pathname.split('/')[2] : p.name + ' (private)'))
        .sort(),
      names.sort(),
    )
    const dates = chapter.map((p) => p.firstCommit).filter(Boolean)
    assert.deepEqual(dates, [...dates].sort())
  }
  assert.equal(new Set(data.map((p) => p.slug)).size, data.length)
  assert.deepEqual(
    cases.map((p) => p.slug),
    ['journalfinder', 'pminds', 'anime-assistant', 'provenance-engine', 'movie-booking'],
  )
  for (const p of data) {
    for (const field of fields) assert(Object.hasOwn(p, field), p.slug + ' lacks ' + field)
    assert.match(p.slug, /^[a-z0-9-]+$/)
    assert(p.summary && p.name && p.status)
    for (const field of ['stack', 'threads', 'mainFolders', 'screenshots']) assert(Array.isArray(p[field]))
    if (p.visibility === 'private') assert.equal(p.repoUrl, null)
    else {
      assert.match(p.repoUrl, /^https:\/\/github\.com\/ayush-singh17\/[\w.-]+(\/blob\/main\/[\w./-]+)?$/)
      if (p.slug === 'codex') assert.deepEqual([p.firstCommit, p.lastCommit], [null, null])
      else assert(Date.parse(p.firstCommit) <= Date.parse(p.lastCommit))
    }
  }
  assert(!JSON.stringify(data).includes('TODO'))
  pass('F12', 'data', 'required fields, dates, project inventory, unique slugs and private URLs')
}

const hrefs = (locator) => locator.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')))
const active = (locator) => locator.evaluate((e) => e === document.activeElement)
async function layout(page) {
  await page.evaluate(() => document.fonts.ready)
  const failures = await page.evaluate(() => {
    const failures = []
    if (document.documentElement.scrollWidth > innerWidth) failures.push('page overflow')
    for (const el of document.querySelectorAll('a,button,dialog[open],figure,figure li div')) {
      const box = el.getBoundingClientRect()
      if (!box.width || !box.height) continue
      const reason = el.outerHTML.slice(0, 95)
      if (box.x < -0.5 || box.right > innerWidth + 0.5 || el.scrollWidth > el.clientWidth + 1)
        failures.push('overflow ' + reason)
      if (el.matches('button,a') && Math.min(box.width, box.height) < 43.99)
        failures.push('target ' + reason)
      if (el.matches('figure li div') && parseFloat(getComputedStyle(el).fontSize) < 13)
        failures.push('diagram ' + reason)
    }
    return failures
  })
  assert.deepEqual(failures, [], page.url() + ' ' + failures.join(', '))
}
async function contrast(page) {
  await page.addScriptTag({ content: axe.source })
  const result = await page.evaluate(async () => {
    const { violations, passes } = await window.axe.run(document, { runOnly: ['color-contrast'] })
    return {
      issues: violations.flatMap((v) => v.nodes.map((n) => n.target + ': ' + n.failureSummary)),
      passes: passes.length,
    }
  })
  assert.deepEqual(result.issues, [], page.url() + ' ' + result.issues.join('\n'))
  assert(result.passes > 0)
}

async function checkTheme(page, theme) {
  const actual = await page.evaluate(() => [
    document.documentElement.dataset.theme,
    document.querySelector('meta[name="theme-color"]').content,
    getComputedStyle(document.body).backgroundColor,
  ])
  assert.deepEqual(
    actual,
    theme === 'dark' ? ['dark', '#121821', 'rgb(18, 24, 33)'] : ['light', '#FFFFFF', 'rgb(255, 255, 255)'],
  )
}

async function swipe(page, direction) {
  const client = await page.context().newCDPSession(page)
  const card = page.locator('.card')
  await card.scrollIntoViewIfNeeded()
  const box = await card.boundingBox()
  const send = (type, fraction) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints:
        type === 'touchEnd' ? [] : [{ x: box.x + box.width * fraction, y: box.y + box.height / 2 }],
    })
  await send('touchStart', 0.5 + 0.3 * direction)
  for (let step = 1; step <= 8; step++) {
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())))
    await send('touchMove', 0.5 + (0.3 - step * 0.075) * direction)
  }
  await send('touchEnd')
  await client.detach()
}

async function test(browser, baseURL, mobile, theme) {
  const label = (mobile ? 'mobile' : 'desktop') + '-' + theme
  const options = {
    baseURL,
    viewport: mobile ? { width: 360, height: 800 } : { width: 1440, height: 960 },
    colorScheme: theme,
    hasTouch: true,
    isMobile: mobile,
  }
  const context = await browser.newContext({
    ...options,
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const page = await context.newPage()
  page.setDefaultTimeout(9000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (msg) => {
    if (
      msg.type() === 'error' &&
      !(msg.location().url === baseURL + '/missing/deep/' && msg.text().includes('404'))
    )
      errors.push(msg.text())
  })
  const go = async (path) => {
    const response = await page.goto(path)
    assert.equal(response.status(), path === '/missing/deep/' ? 404 : 200, path)
    await page.evaluate(() => document.fonts.ready)
  }
  const check = async (id, message, action) => {
    current = 'browser flows'
    try {
      await action()
    } catch (error) {
      throw new Error(id + ' ' + label + ' ' + message, { cause: error })
    }
    pass(id, label, message)
  }
  const use = (locator) => (mobile ? locator.tap() : locator.click())
  const button = (name) => page.getByRole('button', { name, exact: true })
  const toggle = button('Toggle color theme')
  const opposite = theme === 'light' ? 'dark' : 'light'
  const skip = button('Skip intro')
  const menu = button('Menu')
  const card = page.locator('.card')
  const press = (key) => page.keyboard.press(key)
  try {
    await check('F1', 'system default and pre-paint theme', async () => {
      await page.addInitScript(() => {
        requestAnimationFrame(() => {
          window.paintTheme = document.documentElement.dataset.theme
        })
      })
      await go('/')
      await checkTheme(page, theme)
      await page.waitForFunction(() => window.paintTheme)
      assert.equal(await page.evaluate(() => window.paintTheme), theme)
    })
    await check('F4', 'opening stays visible, skip by pointer and once per visit', async () => {
      await skip.waitFor()
      assert(await page.locator('.opening h1').isVisible())
      assert.equal(await page.locator('.replay li').count(), 4)
      assert.match(await page.locator('.terminal').innerText(), /git log --oneline/)
      await use(skip)
      await skip.waitFor({ state: 'detached' })
      await page.reload()
      await page.waitForFunction(() => document.fonts.status === 'loaded')
      assert.equal(await skip.count(), 0)
    })
    await check('F4', 'keyboard skip, timed replay and reduced motion', async () => {
      await page.evaluate(() => sessionStorage.clear())
      await go('/')
      await skip.waitFor()
      await press('Escape')
      await skip.waitFor({ state: 'detached' })
      await page.evaluate(() => sessionStorage.clear())
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await go('/')
      assert.equal(await skip.count(), 0)
      assert.equal(
        await page.locator('.primary').evaluate((el) => getComputedStyle(el).transitionDuration),
        '0s',
      )
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await go('/')
      await skip.waitFor()
      await skip.waitFor({ state: 'detached', timeout: 3950 })
    })
    await check('F1', 'toggle, reload, cross-page persistence and storage denial', async () => {
      await use(toggle)
      await checkTheme(page, opposite)
      await page.reload()
      await checkTheme(page, opposite)
      await go('/about/')
      await checkTheme(page, opposite)
      await use(toggle)
      const blocked = await context.newPage()
      await blocked.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw new Error('Storage blocked')
          },
        })
      })
      await blocked.goto('/')
      await blocked.locator('.theme').click()
      await checkTheme(blocked, opposite)
      await blocked.close()
    })
    await check('F3', 'static opening and chapter links without JavaScript', async () => {
      const nojs = await browser.newPage({ ...options, javaScriptEnabled: false })
      await nojs.goto('/')
      assert.match(await nojs.locator('h1').innerText(), /Ayush Singh/)
      assert(await nojs.locator('.opening p').isVisible())
      assert.deepEqual(await hrefs(nojs.locator('.actions a')), ['/work/', '/contact/'])
      assert.deepEqual(
        await hrefs(nojs.locator('.chapter-index a')),
        [1, 2, 3, 4].map((i) => '/work/#chapter-' + i),
      )
      await nojs.close()
    })
    await check('F3', 'opening actions and chapter destinations', async () => {
      for (const [i, path] of ['/work/', '/contact/'].entries()) {
        await go('/')
        await use(page.locator('.opening .actions a').nth(i))
        await page.waitForURL(baseURL + path)
      }
      for (let i = 1; i <= 4; i++) {
        await go('/')
        await use(page.locator('.chapter-index a').nth(i - 1))
        await page.waitForURL(baseURL + '/work/#chapter-' + i)
        await page.waitForFunction(
          (id) => Math.abs(document.querySelector(id).getBoundingClientRect().top) <= 42,
          '#chapter-' + i,
        )
      }
    })
    await check('F2', 'keyboard navigation, Escape and footer destinations', async () => {
      await go('/')
      await press('Tab')
      assert(await active(page.locator('.skip')))
      assert.equal(await page.locator('.skip').evaluate((el) => getComputedStyle(el).outlineWidth), '2px')
      await press('Tab')
      assert(await active(page.locator('.mark')))
      await press('Tab')
      if (mobile) {
        assert(await active(menu))
        await press('Enter')
        await layout(page)
        await press('Tab')
        assert(await active(page.locator('nav a').first()))
        await press('Escape')
        assert(await active(menu))
        assert(!(await page.locator('nav').isVisible()))
        await press('Space')
        await press('Tab')
      }
      assert.deepEqual(await hrefs(page.locator('nav a')), routes.slice(0, 4))
      await press('Tab')
      assert(await active(page.locator('nav a').nth(1)))
      await press('Enter')
      await page.waitForURL(baseURL + '/work/')
      assert.deepEqual(await hrefs(page.locator('footer a')), contact)
    })
    await check('F5', 'buttons, arrow keys, bidirectional swipe and five destinations', async () => {
      await go('/')
      await use(button('Previous project'))
      assert.equal(await card.getAttribute('href'), route(cases.at(-1)))
      await use(button('Next project'))
      await card.focus()
      await press('ArrowRight')
      assert.equal(await card.getAttribute('href'), route(cases[1]))
      await press('ArrowLeft')
      await swipe(page, 1)
      await page.waitForFunction(
        (url) => document.querySelector('.card')?.getAttribute('href') === url,
        route(cases[1]),
      )
      await swipe(page, -1)
      await page.waitForFunction(
        (url) => document.querySelector('.card')?.getAttribute('href') === url,
        route(cases[0]),
      )
      for (const [i, p] of cases.entries()) {
        for (let j = 0; j < i; j++) await use(button('Next project'))
        assert.equal(await card.getAttribute('href'), route(p))
        assert((await card.innerText()).includes(p.name))
        assert((await card.innerText()).includes(p.status))
        await layout(page)
        await use(card.getByText('Read case study'))
        await page.waitForURL(baseURL + route(p))
        assert.equal(await page.locator('h1').innerText(), p.name)
        await go('/')
      }
    })
    await check('F6', 'every entry once, chronological chapters and grouped backends', async () => {
      await go('/work/')
      await layout(page)
      assert.equal(await page.locator('.chapter').count(), 4)
      assert.deepEqual(
        await page.locator('[data-project]').evaluateAll((els) => els.map((el) => el.dataset.project)),
        data.map((p) => p.slug),
      )
      assert.deepEqual(await page.locator('.group-links a').allTextContents(), [
        'LittleLemonAPI',
        'LittleLemon_Project',
        'LittleLemon',
      ])
      const rail = await page.locator('.rail').first().boundingBox()
      const name = await page.locator('[data-project]').first().boundingBox()
      assert(mobile ? rail.y + rail.height <= name.y : rail.x + rail.width <= name.x)
    })
    await check('F9', 'group roles, private and in-progress labels', async () => {
      assert.match(data.find((p) => p.slug === 'rdetect').teamRole, /code implementation/)
      assert.match(data.find((p) => p.slug === 'digital-speedometer').teamRole, /implemented.*in C/)
      assert.equal(data.find((p) => p.slug === 'provenance-engine').firstCommit, null)
      for (const p of data.filter((p) => p.teamRole || p.status === 'In progress')) {
        const row = page.locator('.entry').filter({ has: page.locator('[data-project="' + p.slug + '"]') })
        const text = await row.innerText()
        if (p.teamRole) {
          assert.match(text, /Group project/)
          assert(text.includes(p.teamRole))
        }
        if (p.status === 'In progress') assert.match(text, /In progress/)
        if (p.visibility === 'private') assert.match(text, /Private repository/)
      }
      for (const slug of ['rdetect', 'digital-speedometer', 'movie-booking'])
        assert(data.find((p) => p.slug === slug).teamRole)
      for (const slug of ['gpt2-from-scratch', 'provenance-engine'])
        assert.equal(data.find((p) => p.slug === slug).status, 'In progress')
    })
    await check('F7', 'case blocks, diagrams, evidence, credit and next project order', async () => {
      for (const [i, p] of cases.entries()) {
        await go(route(p))
        const study = page.locator('.study')
        assert.deepEqual(await study.locator('h2').allTextContents(), [
          'The problem',
          'What I built',
          'My role',
          'Architecture',
          'One hard decision',
          'Evidence',
          'Limits and what I’d change',
        ])
        const blocks = await study
          .locator('h2 + *, .repo, .next')
          .evaluateAll((nodes) => nodes.map((n) => n.textContent))
        assert.deepEqual(blocks.slice(0, 6), [
          p.study.problem,
          p.study.built,
          p.study.role,
          p.study.architecture.join(''),
          p.study.decision,
          p.study.evidence,
        ])
        assert.equal(blocks[6], p.study.limits)
        assert(blocks[7].includes(p.repoUrl ? 'GitHub' : 'Private repository'))
        assert(blocks[8].includes('Next project'))
        if (['pminds', 'anime-assistant', 'provenance-engine'].includes(p.slug))
          assert.match(blocks[2], /Solo project/)
        if (p.slug === 'journalfinder') assert.match(blocks[2], /Jimcy at MIT Manipal/)
        if (p.slug === 'movie-booking') assert.match(blocks[2], /peer.*schema.*full stack/)
        if (p.slug === 'provenance-engine') {
          assert.equal(p.visibility, 'private')
          assert.match(blocks[5], /Greyhaven.*88%.*92%.*92%.*rate limit.*50%.*67%.*3 expected claims/)
          assert.equal(await study.locator('button,a[href*="github.com"]').count(), 0)
        } else assert.equal(await study.locator('.repo a').getAttribute('href'), p.repoUrl)
        await layout(page)
        await use(study.locator('.next'))
        await page.waitForURL(baseURL + route(cases[(i + 1) % cases.length]))
      }
    })
    await check('F8', 'all detail links, hashes, fields, focus trap and return', async () => {
      await go('/work/')
      const panel = page.locator('dialog[open]')
      for (const [i, p] of details.entries()) {
        const opener = page.locator('#open-' + p.slug)
        if (i === 0) {
          await opener.focus()
          await press('Enter')
        } else await use(opener)
        await panel.waitFor()
        assert.equal(page.url(), baseURL + '/work/#repo-' + p.slug)
        const close = button('Close details')
        const link = panel.locator('a')
        assert(await active(close))
        await press('Shift+Tab')
        assert(await active(link))
        await press('Tab')
        assert(await active(close))
        assert.equal(await link.getAttribute('href'), p.repoUrl)
        assert.equal(await panel.locator('h2').textContent(), p.name)
        assert((await panel.innerText()).includes(p.summary))
        assert.deepEqual(await panel.locator('dt').allTextContents(), [
          'Stack',
          'First commit',
          'Last commit',
          'Main folders',
        ])
        const date = (value) =>
          value
            ? new Date(value).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                timeZone: 'UTC',
              })
            : 'No commits'
        assert.deepEqual(await panel.locator('dd').allTextContents(), [
          p.stack.join(' · ') || 'No code yet',
          date(p.firstCommit),
          date(p.lastCommit),
          p.mainFolders.join(' / ') || (p.firstCommit ? 'Root files only' : 'No folders yet'),
        ])
        const box = await panel.boundingBox()
        assert(
          mobile
            ? box.width === 360 && box.height === 800
            : box.width < options.viewport.width && box.x > 0,
        )
        await layout(page)
        if (!i) {
          await contrast(page)
          await checkTheme(page, theme)
        }
        if (i % 3 === 0) await press('Escape')
        else if (i % 3 === 1) await page.goBack()
        else await use(close)
        await panel.waitFor({ state: 'detached' })
        assert(await active(opener), 'focus ' + p.slug)
        assert.equal(page.url(), baseURL + '/work/')
      }
      for (const method of ['Back', 'Escape']) {
        const p = details.at(-1)
        await go('/')
        await go('/work/#repo-' + p.slug)
        await panel.waitFor()
        assert(await active(button('Close details')))
        if (method === 'Back') await page.goBack()
        else await press('Escape')
        await panel.waitFor({ state: 'detached' })
        assert(await active(page.locator('#open-' + p.slug)))
      }
    })
    await check('F10', 'about, real clipboard, direct contacts and 404 recovery', async () => {
      await go('/about/')
      assert.deepEqual(await page.locator('main h2').allTextContents(), [
        'Education',
        'Research',
        'How I work',
      ])
      await go('/contact/')
      assert.deepEqual(await hrefs(page.locator('main a')), contact)
      assert.equal(await page.locator('form').count(), 0)
      await use(button('Copy email'))
      await page.getByText('Email copied', { exact: true }).waitFor()
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), mail)
      await go('/missing/deep/')
      assert.match(await page.locator('main').innerText(), /404/)
      assert.deepEqual(await hrefs(page.locator('main a')), ['/', '/work/'])
      await layout(page)
    })
    await check('F11', 'metadata, assets, internal links, target sizes and keyboard access', async () => {
      const titles = new Set(),
        descriptions = new Set()
      for (const path of routes) {
        await go(path)
        await layout(page)
        const title = await page.title()
        const description = await page.locator('meta[name=description]').getAttribute('content')
        assert(title && description)
        assert.equal(await page.locator('meta[property="og:title"]').getAttribute('content'), title)
        assert.equal(
          await page.locator('meta[property="og:description"]').getAttribute('content'),
          description,
        )
        for (const selector of ['link[rel=icon]', 'meta[property="og:image"]']) {
          const url = await page
            .locator(selector)
            .getAttribute(selector.startsWith('link') ? 'href' : 'content')
          assert(url)
          await access(fileFor(url))
        }
        titles.add(title)
        descriptions.add(description)
        assert(!/\bTODO\b/.test(await page.locator('body').innerText()))
        for (const href of await hrefs(page.locator('a'))) {
          const url = new URL(href, page.url())
          if (url.origin !== baseURL)
            assert(contact.includes(href) || data.some((p) => p.repoUrl === href), href)
          else await access(fileFor(url.pathname))
        }
        await press('Tab')
        await press('Enter')
        assert(await active(page.locator('main')), path + ' skip link')
      }
      assert.equal(titles.size, routes.length)
      assert.equal(descriptions.size, routes.length)
    })
    await check('F1', 'every route, AA text contrast and toggles', async () => {
      for (const path of routes) {
        await go(path)
        await checkTheme(page, theme)
        await contrast(page)
        await use(toggle)
        await checkTheme(page, opposite)
        await use(toggle)
        await checkTheme(page, theme)
      }
    })
    await check('F11', 'no application console errors or page exceptions', async () => {
      await go('/')
      await page.mouse.move(0, 0)
      await page.screenshot({ path: 'check-' + label + '.png', fullPage: true, animations: 'disabled' })
      assert.deepEqual(errors, [])
    })
  } finally {
    await context.close()
  }
}

let browser, server
try {
  await validate()
  await access(fileFor('/404.html'))
  server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  const baseURL = 'http://127.0.0.1:' + server.httpServer.address().port
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  await Promise.all(
    [false, true].flatMap((mobile) =>
      ['light', 'dark'].map((theme) => test(browser, baseURL, mobile, theme)),
    ),
  )
  console.log('PASS')
} catch (error) {
  console.error('FAIL', current, error)
  process.exitCode = 1
} finally {
  await browser?.close()
  await server?.close()
}
