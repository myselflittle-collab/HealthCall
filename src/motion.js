// Shared motion core: smooth scroll, scroll-linked reveals and hover physics.
// Each site layers its own signature effect on top of this.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)
export { gsap, ScrollTrigger, SplitText }

// respects the OS setting and the site's own 'Reduce motion' toggle in the footer
export const reduced = () => typeof window !== 'undefined' && (window.matchMedia('(prefers-reduced-motion: reduce)').matches || (() => { try { return localStorage.getItem('hc-motion') === 'off' } catch { return false } })())
export const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

let lenis = null
export function startLenis() {
  if (reduced() || lenis) return lenis
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true })
  window.__lenis = lenis
  window.__lenis = lenis
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  // in-page anchors glide instead of jumping
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]')
    if (!a) return
    const id = a.getAttribute('href')
    if (id === '#') { e.preventDefault(); lenis.scrollTo(0); return }
    const el = document.querySelector(id)
    if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -80 }) }
  })
  return lenis
}
export const scrollToEl = (el, offset = -80) => { if (lenis) lenis.scrollTo(el, { offset }); else el?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }) }

// Headings marked [data-split] reveal line by line through a mask.
export function splitReveals(root = document, { y = 110, dur = 0.95, stagger = 0.09, ease = 'expo.out' } = {}) {
  if (reduced()) return []
  return [...root.querySelectorAll('[data-split]')].map((el) => {
    const s = SplitText.create(el, { type: 'lines,words', mask: 'lines', linesClass: 'sl' })
    gsap.from(s.lines, { yPercent: y, duration: dur, stagger, ease, scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
    return s
  })
}

// [data-rise] blocks fade/rise in; children with [data-rise-child] stagger.
export function riseReveals(root = document) {
  if (reduced()) return
  root.querySelectorAll('[data-rise]').forEach((el) => {
    const kids = el.querySelectorAll('[data-rise-child]')
    const targets = kids.length ? kids : [el]
    gsap.from(targets, { y: 46, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } })
  })
}

// [data-parallax="0.2"] drifts against scroll.
export function parallax(root = document) {
  if (reduced()) return
  root.querySelectorAll('[data-parallax]').forEach((el) => {
    const k = parseFloat(el.dataset.parallax) || 0.15
    gsap.fromTo(el, { yPercent: -k * 50 }, { yPercent: k * 50, ease: 'none', scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true } })
  })
}

// [data-magnetic] buttons lean toward the pointer.
export function magnetic(root = document, strength = 0.35) {
  if (reduced() || !finePointer()) return
  root.querySelectorAll('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' })
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * strength); yTo((e.clientY - r.top - r.height / 2) * strength) })
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0) })
  })
}

// [data-tilt] cards tilt in 3D and expose --mx/--my for a spotlight.
export function tilt(root = document, max = 8) {
  if (reduced() || !finePointer()) return
  root.querySelectorAll('[data-tilt]').forEach((el) => {
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' })
    gsap.set(el, { transformPerspective: 900 })
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
      ry((px - 0.5) * max * 2); rx((0.5 - py) * max * 2)
      el.style.setProperty('--mx', px * 100 + '%'); el.style.setProperty('--my', py * 100 + '%')
    })
    el.addEventListener('pointerleave', () => { rx(0); ry(0) })
  })
}

// Count-up numbers: <b data-count="1200" data-suffix="+">
export function counters(root = document) {
  root.querySelectorAll('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count), suf = el.dataset.suffix || '', pre = el.dataset.prefix || ''
    const fmt = (v) => pre + Math.round(v).toLocaleString('en-IN') + suf
    if (reduced()) { el.textContent = fmt(end); return }
    const o = { v: 0 }
    gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: () => (el.textContent = fmt(o.v)), scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
  })
}

export function refreshSoon() { setTimeout(() => ScrollTrigger.refresh(), 400); window.addEventListener('load', () => ScrollTrigger.refresh()) }
