import { gsap, ScrollTrigger, SplitText, reduced, finePointer, startLenis, magnetic, refreshSoon } from '../motion.js'

// HealthCall motion: calm, precise, never bouncy. power2/power3 eases only.
export function initScenes(root, { windowP }) {
  if (reduced()) { root.classList.add('still'); windowP.current = 1; return () => {} }
  startLenis()
  document.documentElement.classList.add('gsap')
  const mm = gsap.matchMedia()
  const ctx = gsap.context(() => {
    const lines = (sel, opt = {}) => root.querySelectorAll(sel).forEach((el) => {
      const s = new SplitText(el, { type: 'lines', mask: 'lines' })
      gsap.from(s.lines, { yPercent: 110, duration: 0.85, stagger: 0.11, ease: 'power3.out', ...opt, scrollTrigger: opt.now ? undefined : { trigger: el, start: 'top 95%', once: true } })
    })
    // ink reveal: grows the organic blot mask (CSS var --ink) behind [data-inkreveal]
    const ink = (sel, { start = 'top 95%', dur = 0.75, delay = 0, from = 110, trigger } = {}) => root.querySelectorAll(sel).forEach((el) => {
      gsap.fromTo(el, { '--inkr': from + '%' }, { '--inkr': '340%', duration: dur, delay, ease: 'power2.inOut', scrollTrigger: { trigger: trigger || el, start, once: true }, onComplete: () => el.classList.add('inked') })
    })

    /* header */
    const intro = gsap.timeline({ defaults: { ease: 'power2.out' } })
    intro.from('.top .brand', { y: 8, opacity: 0, duration: 0.45 }, 0.1)
      .from('.top .nav a', { y: 8, opacity: 0, stagger: 0.06, duration: 0.45 }, 0.16)
      .from('.top .top-r > *', { y: 8, opacity: 0, stagger: 0.06, duration: 0.45 }, 0.3)

    /* hero: paper first, then words, then ink */
    intro.from('.hero .eyebrow', { opacity: 0, y: 6, duration: 0.5 }, 0.1)
    const h1 = new SplitText('.hero h1', { type: 'lines', mask: 'lines' })
    intro.from(h1.lines, { yPercent: 110, duration: 0.85, stagger: 0.11, ease: 'power3.out' }, 0.2)
      .fromTo('.hero-art', { '--inkr': '0%', scale: 1.035 }, { '--inkr': '340%', scale: 1, duration: 1.6, ease: 'power2.inOut', onComplete: () => root.querySelector('.hero-art')?.classList.add('inked') }, 0.35)
      .from('.hero .lead', { y: 14, opacity: 0, duration: 0.6 }, 0.65)
      .from('.search', { y: 28, opacity: 0, duration: 0.7, ease: 'power3.out' }, 1.0)
      .from('.hero .assure li', { y: 10, opacity: 0, stagger: 0.08, duration: 0.5 }, 1.2)
    gsap.to('.hero-art img', { y: -42, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 } })
    gsap.to('.hero-in', { y: -14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 } })
    if (finePointer()) {
      const art = root.querySelector('.hero-art img')
      const xT = gsap.quickTo(art, 'x', { duration: 0.45 }), sT = gsap.quickTo(art, 'scale', { duration: 0.45 })
      root.querySelector('.hero-art')?.addEventListener('pointermove', (e) => { const r = e.currentTarget.getBoundingClientRect(); xT(((e.clientX - r.left) / r.width - 0.5) * 10); sT(1.015) })
      root.querySelector('.hero-art')?.addEventListener('pointerleave', () => { xT(0); sT(1) })
    }

    /* trust strip */
    gsap.from('.trust-item svg', { scale: 0.92, opacity: 0, duration: 0.5, stagger: 0.1, scrollTrigger: { trigger: '.trust', start: 'top 95%', once: true } })
    gsap.from('.trust-item div', { y: 10, opacity: 0, duration: 0.5, stagger: 0.1, scrollTrigger: { trigger: '.trust', start: 'top 95%', once: true } })

    /* specialties: cards, then their watercolours bloom */
    lines('#specialties .sec-head h2')
    gsap.from('#specialties .sec-head p', { y: 12, opacity: 0, duration: 0.6, scrollTrigger: { trigger: '#specialties', start: 'top 95%', once: true } })
    ScrollTrigger.batch('.spec', { start: 'top 95%', once: true, onEnter: (b) => {
      gsap.from(b, { y: 12, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' })
      b.forEach((el, i) => gsap.fromTo(el.querySelector('img'), { '--inkr': '110%', scale: 1.025 }, { '--inkr': '340%', scale: 1, duration: 0.75, delay: i * 0.06, ease: 'power2.inOut', onComplete: () => el.querySelector('img').classList.add('inked') }))
    } })

    /* doctors */
    lines('.docs-head h2')
    gsap.from('.docs-head p, .filters', { y: 12, opacity: 0, duration: 0.5, stagger: 0.08, scrollTrigger: { trigger: '.docs-head', start: 'top 95%', once: true } })
    gsap.from('.doc', { y: 24, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.docs', start: 'top 95%', once: true } })
    gsap.from('.doc .portrait', { y: 10, opacity: 0, duration: 0.6, stagger: 0.08, delay: 0.1, scrollTrigger: { trigger: '.docs', start: 'top 95%', once: true } })   // clean portrait fade
    gsap.from('.booking', { y: 24, opacity: 0, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: '.booking', start: 'top 95%', once: true } })

    /* THE WINDOW OF CARE — one short pin; pigment diffuses as you scroll */
    mm.add('(min-width: 1100px) and (min-height: 700px)', () => {
      windowP.current = 0
      const p = { v: 0 }
      const vt = gsap.timeline({ scrollTrigger: { trigger: '.video', start: 'top 64px', end: '+=40%', pin: true, scrub: 0.8, anticipatePin: 1 } })
      vt.to(p, { v: 1, ease: 'none', duration: 1, onUpdate: () => (windowP.current = p.v) }, 0)
        .fromTo('.care-window', { scale: 0.985 }, { scale: 1, duration: 0.4, ease: 'power2.out' }, 0.6)
      lines('.video-copy h2')
      return () => { windowP.current = 1 }
    })
    mm.add('(max-width: 1099px), (max-height: 699px)', () => { windowP.current = 1; lines('.video-copy h2') })

    /* how it works: the three illustrations reveal, the connecting line draws with scroll */
    lines('.how h2')
    const hp = root.querySelector('.how-thread path'), steps = root.querySelectorAll('.how-step')
    gsap.set(steps, { opacity: 0.25 }); gsap.set('.how-step img', { '--inkr': '110%' })
    const ht = gsap.timeline({ scrollTrigger: { trigger: '.how-row', start: 'top 85%', end: 'bottom 55%', scrub: 0.5 } })
    if (hp) { const L = hp.getTotalLength(); ht.fromTo(hp, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0) }
    steps.forEach((s, i) => ht.to(s, { opacity: 1, duration: 0.12 }, 0.08 + i * 0.3).to(s.querySelector('img'), { '--inkr': '340%', duration: 0.18 }, 0.08 + i * 0.3))
    /* packages */
    lines('.pkgs .sec-head h2')
    gsap.from('.pkg', { x: (i) => (i ? 16 : -16), opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.pkg-row', start: 'top 95%', once: true } })
    gsap.fromTo('.pkg img', { clipPath: 'inset(0 0 0 30%)', x: 24 }, { clipPath: 'inset(0 0 0 0%)', x: 0, duration: 0.8, delay: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.pkg-row', start: 'top 95%', once: true } })

    /* stories */
    lines('.stories .sec-head h2')
    gsap.from('.story', { opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out', scrollTrigger: { trigger: '.story-grid', start: 'top 95%', once: true } })

    /* reminders: phone and notification drift at different speeds */
    lines('.remind h2')
    gsap.from('.remind-in > div:first-child p, .remind .feat li, .remind-in > div:first-child .btn', { y: 14, opacity: 0, duration: 0.5, stagger: 0.08, scrollTrigger: { trigger: '.remind', start: 'top 95%', once: true } })
    ink('.phone-wrap', { trigger: '.remind', start: 'top 95%', dur: 0.85 })
    gsap.fromTo('.phone-wrap', { y: 24 }, { y: -24, ease: 'none', scrollTrigger: { trigger: '.remind', start: 'top bottom', end: 'bottom top', scrub: 0.8 } })
    gsap.fromTo('.notif', { y: 14, x: -20, opacity: 0 }, { y: -30, x: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.remind', start: 'top 70%', end: 'bottom top', scrub: 0.8 } })

    /* FAQ */
    lines('.faq h2')
    gsap.from('.acc-i', { y: 12, opacity: 0, duration: 0.45, stagger: 0.06, scrollTrigger: { trigger: '.acc', start: 'top 95%', once: true } })

    /* final CTA: the cityscape paints itself from the lower left */
    gsap.fromTo('.cta > img', { '--inkr': '110%' }, { '--inkr': '340%', duration: 1.2, ease: 'power2.inOut', scrollTrigger: { trigger: '.cta', start: 'top 95%', once: true }, onComplete: () => root.querySelector('.cta > img')?.classList.add('inked') })
    lines('.cta h2')
    gsap.from('.cta-copy p, .cta-copy .btn', { y: 12, opacity: 0, duration: 0.5, stagger: 0.1, delay: 0.3, scrollTrigger: { trigger: '.cta', start: 'top 85%', once: true } })
    gsap.to('.cta > img', { y: -10, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: 0.7 } })

    /* footer: columns settle, then a bloom where the thread arrives */
    gsap.from('[data-fcol]', { y: 26, opacity: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '.foot', start: 'top 85%', once: true } })
    gsap.from('.fwm span', { yPercent: 105, duration: 0.85, ease: 'power3.out', scrollTrigger: { trigger: '.fwm', start: 'top 95%', once: true } })
    gsap.from('.fwm em', { yPercent: 105, duration: 0.95, delay: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.fwm', start: 'top 95%', once: true } })
    ScrollTrigger.create({ trigger: '.foot', start: 'top 60%', once: true, onEnter: () => { const f = root.querySelector('.foot'); f.dispatchEvent(new CustomEvent('pigmentbloom', { detail: { x: f.clientWidth / 2, y: 30 } })) } })

    magnetic(root, 0.2)
  }, root)
  refreshSoon()
  return () => { mm.revert(); ctx.revert() }
}
