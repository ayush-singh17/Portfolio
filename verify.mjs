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
  const press = (key) => page.keyboard.press(key)
  try {
    await check('F1', 'system default and pre-paint theme', async () => {
      await page.addInitScript(() => {
        window.reveals = new Set()
        new MutationObserver((records) => {
          for (const { target } of records) {
            if (target.nodeType !== 1) continue
            if (
              target.matches('.command code') &&
              target.textContent.length > 0 &&
              target.textContent.length < 17 &&
              document.querySelector('.chapter-index li:last-child')?.style.opacity === '0'
            )
              window.typed = true
            if (
              target.matches('.project-shot,.reading') &&
              target.style.opacity &&
              Number(target.style.opacity) < 1 &&
              target.style.transform.includes('translate')
            )
              window.reveals.add(target.className)
          }
        }).observe(document, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style'],
        })
        requestAnimationFrame(() => {
          window.paintTheme = document.documentElement.dataset.theme
        })
      })
      await go('/')
      await checkTheme(page, theme)
      await page.waitForFunction(() => window.paintTheme)
      assert.equal(await page.evaluate(() => window.paintTheme), theme)
    })
    await check(
      'F4',
      'Home terminal types, skips by pointer and Escape, and ends once per session',
      async () => {
        const command = page.locator('.command code')
        const ready = async () => {
          await skip.waitFor({ state: 'hidden', timeout: 3950 })
          assert.equal(await command.textContent(), 'git log --oneline')
          assert(
            await page
              .locator('.chapter-index li')
              .evaluateAll(
                (rows) => rows.length === 4 && rows.every((el) => getComputedStyle(el).opacity === '1'),
              ),
          )
        }
        await skip.waitFor()
        await use(skip)
        await ready()
        await page.reload()
        await page.locator('html.lenis').waitFor()
        await ready()
        for (const mode of ['escape', 'play']) {
          await page.evaluate(() => sessionStorage.removeItem('home-intro'))
          await go('/')
          await skip.waitFor()
          if (mode === 'escape') await press('Escape')
          else await page.waitForFunction(() => window.typed)
          await ready()
        }
        await page.evaluate(() => sessionStorage.removeItem('home-intro'))
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await go('/')
        await ready()
        assert.equal(await page.locator('html.lenis').count(), 0)
        assert.equal(await page.evaluate(() => sessionStorage.getItem('home-intro')), null)
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        await skip.waitFor()
        await press('Escape')
        await ready()
      },
    )
    await check('F4', 'opening stays visible, skip by pointer and once per visit', async () => {
      await go('/work/')
      await skip.waitFor()
      assert(await page.locator('.work h1').isVisible())
      assert.equal(await page.locator('.replay li').count(), 4)
      assert.match(await page.locator('.terminal').innerText(), /git log --oneline/)
      await use(skip)
      await skip.waitFor({ state: 'detached' })
      await page.reload()
      await page.waitForFunction(() => document.fonts.status === 'loaded')
      assert.equal(await skip.count(), 0)
    })
    await check('F4', 'keyboard skip, timed replay and reduced motion', async () => {
      await page.evaluate(() => sessionStorage.removeItem('intro'))
      await go('/work/')
      await skip.waitFor()
      await press('Escape')
      await skip.waitFor({ state: 'detached' })
      await page.evaluate(() => sessionStorage.removeItem('intro'))
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await go('/work/')
      assert.equal(await skip.count(), 0)
      assert.equal(await toggle.evaluate((el) => getComputedStyle(el).transitionDuration), '0s')
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await go('/work/')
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
      assert.equal(await nojs.locator('.timeline [data-project]').count(), data.length)
      assert.deepEqual(
        await hrefs(nojs.locator('.chapter-index a')),
        [1, 2, 3, 4].map((i) => '#chapter-' + i),
      )
      await nojs.close()
    })
    await check('F2', 'compact journal opening, corner theme switch and footer navigation', async () => {
      await go('/')
      await layout(page)
      const opening = page.locator('.opening')
      assert.equal(await opening.locator('h1').innerText(), 'Ayush Singh')
      assert.equal(await opening.locator('p').count(), 1)
      assert.match(await opening.locator('p').innerText(), /^[^.!?]+[.!?]$/)
      assert.deepEqual(await opening.evaluate((el) => [...el.children].map((n) => n.tagName)), [
        'H1',
        'P',
        'NAV',
      ])
      assert.equal(
        await page
          .locator(
            'header, .menu, .mark, .hero, .drawing, .primary, .opening svg, .opening button:not(.command button), main img:not(.project-shot img), main canvas, main picture, main svg:not(.lucide)',
          )
          .count(),
        0,
      )
      assert.doesNotMatch(await page.locator('body').innerText(), /see the work|^AS$/im)
      const title = await opening.locator('h1').boundingBox()
      const corner = await toggle.boundingBox()
      const wrap = await page.locator('main').boundingBox()
      assert(title.height < (mobile ? 58 : 105))
      assert(title.y < 70 && corner.y <= 64 && corner.x + corner.width >= wrap.x + wrap.width - 10)
      assert((await opening.boundingBox()).height < (mobile ? 475 : 525))
      assert((await page.locator('.chapter-heading').first().boundingBox()).y < (mobile ? 650 : 700))
      assert.equal(await opening.locator('.chapter-index li').count(), 4)
      const typeScale = await page.evaluate(() =>
        ['.opening h1', '.chapter h2', '.entry h3', '.entry p', '.rail'].map((selector) =>
          parseFloat(getComputedStyle(document.querySelector(selector)).fontSize),
        ),
      )
      assert.deepEqual(typeScale, mobile ? [52, 32, 26, 17, 13] : [96, 52, 36, 19, 13])
      const indexRows = await page
        .locator('.chapter-index a')
        .evaluateAll((links) => links.map((a) => a.getBoundingClientRect().height))
      assert(
        indexRows.every((h) => h >= 44 && h <= 48),
        'four compact index lines',
      )
      assert.deepEqual(await hrefs(page.locator('footer nav a')), routes.slice(0, 4))
      assert.deepEqual(await hrefs(page.locator('footer div a')), contact)
      await press('Tab')
      assert(await active(page.locator('.skip')))
      assert.equal(await page.locator('.skip').evaluate((el) => getComputedStyle(el).outlineWidth), '2px')
      await press('Tab')
      assert(await active(toggle))
      await press('Tab')
      assert(await active(page.locator('.chapter-index a').first()))
      await press('Enter')
      await page.waitForURL(baseURL + '/#chapter-1')
    })
    await check('F2', 'secondary navigation by keyboard and Escape', async () => {
      await go('/about/')
      await press('Tab')
      await press('Tab')
      if (mobile) {
        assert(await active(menu))
        await press('Enter')
        await layout(page)
        await press('Tab')
        assert(await active(page.locator('header nav a').first()))
        await press('Escape')
        assert(await active(menu))
        assert(!(await page.locator('header nav').isVisible()))
        await press('Space')
        await press('Tab')
      }
      assert.deepEqual(await hrefs(page.locator('header nav a')), routes.slice(0, 4))
      await press('Tab')
      assert(await active(page.locator('header nav a').nth(1)))
      await press('Enter')
      await page.waitForURL(baseURL + '/work/')
    })
    await check('F3', 'four index links scroll to the corresponding inline chapters', async () => {
      await go('/')
      const names = [
        'First interfaces and prompts',
        'Backends that have to hold up',
        'AI products',
        'Under the hood',
      ]
      assert.deepEqual(await page.locator('.chapter-index .index-title').allTextContents(), names)
      assert.deepEqual(await page.locator('.chapter h2').allTextContents(), names)
      for (let i = 1; i <= 4; i++) {
        await use(page.locator('.chapter-index a').nth(i - 1))
        await page.waitForURL(baseURL + '/#chapter-' + i)
        const box = await page.locator('#chapter-' + i).boundingBox()
        assert(Math.abs(box.y) <= 20)
      }
    })
    await check(
      'F5',
      'local, wide project captures with source links and original dimensions',
      async () => {
        await go('/')
        const captures = data.filter((p) => p.screenshots.length)
        assert.deepEqual([...new Set(captures.map((p) => p.chapter))], [1, 2, 3, 4])
        assert.equal(await page.locator('main img').count(), captures.flatMap((p) => p.screenshots).length)
        for (const p of captures) {
          const row = page.locator('.entry').filter({ has: page.locator('#open-' + p.slug) })
          for (const shot of p.screenshots) {
            assert(shot.source.startsWith(p.repoUrl + '/tree/'))
            assert.match(shot.source, /\/tree\/[a-f0-9]{40}$/)
            assert.match(shot.src, /^\/shots\/[a-z-]+\.(jpg|png)$/)
            const image = row.locator('img[src="' + shot.src + '"]')
            const caption = image.locator('..').locator('figcaption')
            assert.equal(await caption.locator('a').getAttribute('href'), shot.source)
            assert((await caption.innerText()).includes(shot.caption))
            assert(shot.alt.length > 30 && (await image.getAttribute('alt')) === shot.alt)
            assert.deepEqual(
              await image.evaluate(async (el) => {
                await el.decode()
                return [
                  el.naturalWidth,
                  el.naturalHeight,
                  Number(el.getAttribute('width')),
                  Number(el.getAttribute('height')),
                ]
              }),
              [shot.width, shot.height, shot.width, shot.height],
            )
            const box = await image.boundingBox()
            assert(
              box.width >= (mobile ? 288 : 920) &&
                Math.abs(box.height - (box.width * shot.height) / shot.width) < 1,
            )
          }
        }
      },
    )
    await check('F5', 'no carousel, hero, illustration or project pager', async () => {
      await go('/')
      assert.equal(
        await page
          .locator(
            '.carousel,.card,[aria-roledescription=carousel],[aria-label="Previous project"],[aria-label="Next project"],[class*=isometric],.opening img,.opening figure, .opening [role=img]',
          )
          .count(),
        0,
      )
      assert.doesNotMatch(await page.locator('main').innerText(), /selected work|1\s*\/\s*5\b/i)
      assert.equal(
        await page
          .locator('main svg')
          .evaluateAll(
            (icons) =>
              icons.filter(
                (icon) =>
                  icon.getBoundingClientRect().width > 32 || icon.getBoundingClientRect().height > 32,
              ).length,
          ),
        0,
      )
      assert(
        await page
          .locator('.opening')
          .evaluate((el) =>
            [el, ...el.querySelectorAll('*')].every((n) => getComputedStyle(n).backgroundImage === 'none'),
          ),
      )
    })
    await check(
      'F6',
      'full journal inventory, chronological flow, grouped milestones and column geometry',
      async () => {
        assert.equal(await page.locator('.timeline > .chapter').count(), 4)
        assert.equal(await page.locator('.case-text').count(), 5)
        assert.equal(await page.locator('.entry.milestone').count(), details.length - 2)
        assert.equal(await page.locator('.group-links').count(), 1)
        assert.deepEqual(await page.locator('.group-links a').allTextContents(), [
          'LittleLemonAPI',
          'LittleLemon_Project',
          'LittleLemon',
        ])
        const inventory = await page
          .locator('.timeline [data-project]')
          .evaluateAll((els) =>
            els.map((el) => [
              el.dataset.project,
              el.textContent,
              el.closest('section.chapter').id,
              el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
            ]),
          )
        assert.deepEqual(
          inventory,
          data.map((p) => [p.slug, p.name, 'chapter-' + p.chapter, true]),
        )
        const issues = await page.evaluate((mobile) => {
          const errors = []
          const track = getComputedStyle(document.querySelector('.timeline'), '::before')
          if (track.width !== '1px' || track.backgroundColor === 'rgba(0, 0, 0, 0)')
            errors.push('thin timeline rule')
          const probe = document.createElement('span')
          probe.style.cssText = 'position:absolute;width:68ch'
          document.querySelector('.journal-home').append(probe)
          const max = probe.getBoundingClientRect().width
          probe.remove()
          const margin = document.querySelector('.entry .notes').getBoundingClientRect().x
          if (
            !mobile &&
            [...document.querySelectorAll('.chapter-index .dates')].some(
              (date) => Math.abs(date.getBoundingClientRect().x - margin) > 1,
            )
          )
            errors.push('index date alignment')
          const contentX = document.querySelector('.entry h3').getBoundingClientRect().x
          for (const el of document.querySelectorAll('.chapter h2,.entry h3,.entry .reading p')) {
            if (Math.abs(el.getBoundingClientRect().x - contentX) > 1)
              errors.push('reading column alignment')
          }
          if (
            !mobile &&
            Math.abs(document.querySelector('.opening h1').getBoundingClientRect().x - contentX) > 1
          )
            errors.push('title alignment')
          for (const el of document.querySelectorAll('main, .opening, .chapter, .entry, .timeline')) {
            const css = getComputedStyle(el)
            if (
              ['sticky', 'fixed', 'absolute'].includes(css.position) ||
              css.scrollSnapType !== 'none' ||
              css.boxShadow !== 'none' ||
              css.backgroundImage !== 'none'
            )
              errors.push('unobstructed document flow')
          }
          let bottom = 0
          for (const row of document.querySelectorAll('.entry')) {
            const box = row.getBoundingClientRect()
            const rect = (s) => row.querySelector(s).getBoundingClientRect()
            const date = rect('.rail'),
              title = rect('h3'),
              note = rect('aside')
            if (box.top < bottom - 1 || box.height <= 0 || getComputedStyle(row).position === 'fixed')
              errors.push('normal flow')
            bottom = box.bottom
            if (mobile) {
              if (
                date.bottom > title.top + 1 ||
                Math.abs(title.x - date.x) > 1 ||
                Math.abs(title.x - note.x) > 1 ||
                date.x < 16
              )
                errors.push('stacked rows')
            } else {
              const reading = rect('.reading')
              if (
                getComputedStyle(row).display !== 'grid' ||
                getComputedStyle(row).gridTemplateColumns.split(' ').length !== 3 ||
                Math.abs(date.width - 160) > 0.5 ||
                date.right >= reading.x ||
                reading.right >= note.x ||
                Math.abs(note.x - margin) > 1 ||
                Math.abs(note.x - reading.right - 40) > 1 ||
                Math.abs(reading.x - date.right - 40) > 1 ||
                reading.width > max + 1 ||
                reading.width < 420
              )
                errors.push('three columns')
            }
            if (row.querySelector('p') && rect('p').width > max + 1) errors.push('68ch')
            if (
              row.classList.contains('milestone') &&
              box.height -
                (row.querySelector('.project-shot')
                  ? rect('.project-shot').height + (mobile ? 24 : 36)
                  : 0) >
                (mobile ? 435 : 250)
            )
              errors.push('compact milestone ' + row.querySelector('h3').textContent)
          }
          return errors
        }, mobile)
        assert.deepEqual(issues, [])
        await layout(page)
      },
    )
    await check('F6', 'native vertical scrolling without snapping or overlays', async () => {
      assert.equal(await page.evaluate(() => window.scrollY), 0)
      await page.mouse.move(120, 350)
      await page.mouse.wheel(0, 320)
      await page.waitForFunction(
        () => window.scrollY === 320 && !document.documentElement.classList.contains('lenis-scrolling'),
      )
      await page.mouse.wheel(0, -320)
      await page.waitForFunction(
        () => window.scrollY === 0 && !document.documentElement.classList.contains('lenis-scrolling'),
      )
    })
    await check(
      'F14',
      'wheel scroll draws the rail, reveals images and hands sticky titles to the next chapter',
      async () => {
        await page.locator('html.lenis').waitFor()
        const rail = page.locator('.commit-line')
        const progress = () =>
          rail.evaluate(
            (el) => el.getBoundingClientRect().height / el.parentElement.getBoundingClientRect().height,
          )
        const initial = await progress()
        assert(initial < 0.05)
        await page.mouse.wheel(0, 1000)
        await page.waitForFunction(
          () => scrollY === 1000 && !document.documentElement.classList.contains('lenis-scrolling'),
        )
        assert((await progress()) > initial)
        await page.waitForFunction(
          () => window.reveals.has('project-shot') && window.reveals.has('reading'),
        )
        for (let i = 1; i <= 4; i++) {
          const section = page.locator('#chapter-' + i)
          await section.evaluate((el) => scrollBy(0, el.getBoundingClientRect().top + 350))
          const heading = section.locator('.chapter-heading.stuck')
          await heading.waitFor()
          assert(Math.abs((await heading.boundingBox()).y) < 1)
          assert.equal(await page.locator('.chapter-heading.stuck').count(), 1)
        }
        assert((await progress()) > 0.5)
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.locator('html.lenis').waitFor({ state: 'detached' })
        assert.equal(await progress(), 1)
        assert(
          await page
            .locator('.reading,.project-shot,.case-text section,.chapter-index li')
            .evaluateAll((els) =>
              els.every(
                (el) => getComputedStyle(el).opacity === '1' && getComputedStyle(el).transform === 'none',
              ),
            ),
        )
        await checkTheme(page, theme)
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        await page.locator('html.lenis').waitFor()
        await page.evaluate(() => scrollTo(0, 0))
        await page.waitForFunction(
          () => document.querySelector('.commit-line').getBoundingClientRect().height < 100,
        )
      },
    )
    await check('F7', 'all seven parts of each inline case study, in order', async () => {
      for (const p of cases) {
        const row = page
          .locator('.entry.case')
          .filter({ has: page.locator('[data-project="' + p.slug + '"]') })
        const study = row.locator('.case-text')
        assert.deepEqual(await study.locator('h4').allTextContents(), [
          'The problem',
          'What I built',
          'Architecture',
          'One hard decision',
          'Evidence',
          'What I’d change',
        ])
        assert.deepEqual(
          await study.evaluate((el) =>
            [...el.children].map((n) => n.querySelector('p,figure')?.textContent ?? n.className),
          ),
          [
            p.study.problem,
            p.study.built,
            p.study.architecture.join(''),
            p.study.decision,
            p.study.evidence,
            p.study.limits,
            'repo',
          ],
        )
        assert(
          await study.evaluate((el) =>
            [...el.children].every(
              (n) =>
                n.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && n.offsetHeight > 0,
            ),
          ),
        )
        assert((await row.locator('.notes').textContent()).includes(p.study.role))
        assert.equal(await row.locator('h3 a').getAttribute('href'), route(p))
        if (p.repoUrl) assert.equal(await study.locator('.repo a').getAttribute('href'), p.repoUrl)
        else {
          assert.match(await study.locator('.repo').innerText(), /Private repository/)
          assert.equal(await study.locator('a,button').count(), 0)
        }
      }
    })
    await check(
      'F13',
      'all six threads, matching nodes, measured cobalt line, count, dimming and clear',
      async () => {
        const threads = ['React', 'Django', 'APIs', 'databases', 'AI/ML', 'security']
        assert.deepEqual(await page.locator('.thread-bar button').allTextContents(), threads)
        const line = page.locator('.thread-line')
        const count = page.locator('.thread-bar output')
        const assertCleared = async () => {
          assert.equal(await line.count(), 0)
          assert(
            await page
              .locator('.commit-line')
              .evaluate((el) => getComputedStyle(el).visibility === 'visible'),
          )
          assert.equal(await count.innerText(), data.length + ' projects')
          assert.equal(
            await page.locator('[data-state]:not([data-state=idle]),[aria-pressed=true]').count(),
            0,
          )
        }
        await assertCleared()
        for (const t of threads) {
          const previousHeight = await page
            .locator('.commit-line')
            .evaluate((el) => el.getBoundingClientRect().height)
          await use(button(t))
          await line.waitFor()
          assert.equal(await line.evaluate((e) => getComputedStyle(e).animationDuration), '0.4s')
          assert(
            await page
              .locator('.commit-line')
              .evaluate((el) => getComputedStyle(el).visibility === 'hidden'),
          )
          await line.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
          const expected = data.filter((p) => p.threads.includes(t)).map((p) => p.slug)
          assert.equal(await count.innerText(), t + ': ' + expected.length + ' projects')
          assert.equal(await page.locator('[aria-pressed=true]').textContent(), t)
          const matches = await page
            .locator('[data-project][data-state=match]')
            .evaluateAll((els) => els.map((el) => el.dataset.project))
          assert.deepEqual(matches, expected)
          const geometry = await line.evaluate((el) => {
            const box = el.getBoundingClientRect(),
              style = getComputedStyle(el)
            const nodes = [...document.querySelectorAll('.entry[data-state=match] .node')].map((node) => {
              const r = node.getBoundingClientRect()
              return [r.x + r.width / 2, r.y + r.height / 2, getComputedStyle(node).backgroundColor]
            })
            const titles = [...document.querySelectorAll('[data-project]')].map((link) => [
              link.dataset.project,
              getComputedStyle(link).color,
              link.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true }),
            ])
            return {
              width: box.width,
              x: box.x + box.width / 2,
              top: box.top,
              bottom: box.bottom,
              color: style.backgroundColor,
              nodes,
              titles,
            }
          })
          const cobalt = theme === 'light' ? 'rgb(43, 71, 201)' : 'rgb(147, 169, 255)'
          const muted = theme === 'light' ? 'rgb(86, 93, 102)' : 'rgb(152, 162, 177)'
          assert.equal(geometry.color, cobalt)
          assert(geometry.width >= 2 && geometry.bottom > geometry.top)
          assert.equal(
            geometry.nodes.length,
            new Set(data.filter((p) => p.threads.includes(t)).map((p) => p.group ?? p.slug)).size,
          )
          assert(
            Math.abs(geometry.nodes[0][1] - geometry.top) < 2 &&
              Math.abs(geometry.nodes.at(-1)[1] - geometry.bottom) < 2,
          )
          assert(
            geometry.nodes.every(
              ([x, y, color]) =>
                Math.abs(x - geometry.x) < 2 &&
                y >= geometry.top - 2 &&
                y <= geometry.bottom + 2 &&
                color === cobalt,
            ),
          )
          assert.deepEqual(
            geometry.titles,
            data.map((p) => [p.slug, expected.includes(p.slug) ? cobalt : muted, true]),
          )
          await layout(page)
          if (t === 'React' && label === 'desktop-light') {
            await page.mouse.move(0, 0)
            await page.screenshot({
              path: 'check-thread.png',
              animations: 'disabled',
              clip: { x: 0, y: 0, width: 1440, height: 1120 },
              fullPage: true,
            })
          }
          await use(button(t))
          await assertCleared()
          const restored = await page
            .locator('.commit-line')
            .evaluate((el) => el.getBoundingClientRect().height)
          assert(Math.abs(restored - previousHeight) < 1)
        }
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await button('React').focus()
        await press('Enter')
        await line.waitFor()
        assert.equal(await line.evaluate((el) => getComputedStyle(el).animationName), 'none')
        assert((await line.boundingBox()).height > 100)
        await press('Space')
        await assertCleared()
        await page.emulateMedia({ reducedMotion: 'no-preference' })
      },
    )
    await check('F8', 'home detail panel returns focus and preserves the thread', async () => {
      await use(button('Django'))
      const item = page.locator('#open-littlelemon-api')
      await use(item)
      await page.locator('dialog[open]').waitFor()
      assert.equal(page.url(), baseURL + '/#repo-littlelemon-api')
      await press('Escape')
      await page.locator('dialog').waitFor({ state: 'detached' })
      assert(await active(item))
      assert.equal(await button('Django').getAttribute('aria-pressed'), 'true')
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
            assert(
              contact.includes(href) ||
                data.some((p) => p.repoUrl === href || p.screenshots.some((shot) => shot.source === href)),
              href,
            )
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
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.locator('html.lenis').waitFor({ state: 'detached' })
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
