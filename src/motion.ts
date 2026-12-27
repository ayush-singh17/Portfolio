import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(ScrollTrigger)

function replay(root: HTMLElement) {
  const index = root.querySelector('nav')!
  const skip = index.querySelector('button')!
  const command = index.querySelector('code')!
  const text = command.textContent!
  try {
    if (location.hash || window.scrollY > 0 || sessionStorage.getItem('home-intro')) return
    sessionStorage.setItem('home-intro', 'seen')
  } catch {
    return
  }

  const cursor = { length: 0 }
  const sequence = gsap.timeline({ onComplete: finish })
  function finish() {
    skip.hidden = true
    command.textContent = text
    index.removeEventListener('focusin', onFocus)
    window.removeEventListener('keydown', onKey)
    skip.removeEventListener('click', end)
  }
  function end() {
    sequence.progress(1)
  }
  function onKey(event: KeyboardEvent) {
    if (event.key === 'Escape') end()
  }
  function onFocus(event: FocusEvent) {
    if (event.target !== skip) end()
  }
  skip.hidden = false
  skip.addEventListener('click', end)
  window.addEventListener('keydown', onKey)
  index.addEventListener('focusin', onFocus)
  command.textContent = ''
  sequence
    .to(cursor, {
      length: text.length,
      duration: 0.95,
      ease: 'none',
      onUpdate() {
        command.textContent = text.slice(0, Math.floor(cursor.length))
      },
    })
    .from(index.querySelectorAll('li'), {
      y: 10,
      opacity: 0,
      duration: 0.52,
      stagger: 0.24,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    })
  return finish
}

export function animateJournal(root: HTMLElement) {
  const lenis = new Lenis({ lerp: 0.13, prevent: (el) => !!el.closest('dialog') })
  const tick = (seconds: number) => lenis.raf(seconds * 1000)
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  const context = gsap.context(() => {
    const finish = replay(root)
    gsap.fromTo(
      '.commit-line',
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.timeline', start: 'top 65%', end: 'bottom 80%', scrub: true },
      },
    )
    for (const chapter of root.querySelectorAll('.chapter')) {
      const heading = chapter.querySelector<HTMLElement>('.chapter-heading')!
      ScrollTrigger.create({
        trigger: chapter,
        start: 'top top',
        end: () => 'bottom ' + heading.offsetHeight,
        toggleClass: { targets: heading, className: 'stuck' },
      })
    }
    for (const el of root.querySelectorAll('.entry .reading, .project-shot, .case-text section')) {
      const image = el.classList.contains('project-shot')
      gsap.from(el, {
        y: image ? 36 : 18,
        opacity: image ? 0.15 : 0.3,
        duration: image ? 0.85 : 0.55,
        ease: 'power2.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 99%', once: true },
      })
    }
    return () => {
      finish?.()
      root.querySelectorAll('.stuck').forEach((el) => el.classList.remove('stuck'))
    }
  }, root)
  let active = true
  document.fonts.ready.then(() => {
    if (active) ScrollTrigger.refresh()
  })
  return () => {
    active = false
    gsap.ticker.remove(tick)
    lenis.destroy()
    context.revert()
  }
}
