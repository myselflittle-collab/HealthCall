import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, reduced } from '../motion.js'

// The Living Care Thread: one hand-drawn teal line that travels the whole page through the gutters,
// traces a frame around the video illustration and dissolves into the footer.
// Its tip follows the reader (≈62% down the viewport); anchors are elements with data-thread.
export default function CareThread() {
  const svg = useRef(null)
  useEffect(() => {
    const page = svg.current.parentElement
    const head = svg.current.querySelector('.ct-head'), drawn = svg.current.querySelector('.ct-draw'), ghost = svg.current.querySelector('.ct-ghost'), nib = svg.current.querySelector('.ct-nib')
    let samples = [], L = 0
    const build = () => {
      const W = page.clientWidth, H = page.scrollHeight, top = page.getBoundingClientRect().top + scrollY
      svg.current.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.current.style.height = H + 'px'
      const g = 48                                          // 48px from the viewport edge
      const pts = []
      let curX = null
      const sway = (i) => Math.sin(i * 1.7) * 16
      document.querySelectorAll('[data-thread]').forEach((el, i) => {
        const r = el.getBoundingClientRect(), y0 = r.top + scrollY - top, kind = el.dataset.thread
        const off = parseFloat(el.dataset.threadOffset) || 0
        if (kind === 'frame') {                             // the Window of Care
          const pad = 18, x1 = r.left - pad, x2 = Math.min(W - 24, r.right + pad), y1 = y0 - pad, y2 = y0 + r.height + pad, j = (k) => Math.sin(i * 7 + k) * 6
          if (curX !== null) pts.push([curX, y1 - 70])
          pts.push([x1 + j(2), y1 + j(3)], [(x1 + x2) / 2, y1 - 8 + j(4)], [x2 + j(5), y1 + j(6)], [x2 - 6 + j(7), (y1 + y2) / 2], [x2 + j(8), y2 + j(9)], [(x1 + x2) / 2, y2 + 10 + j(10)], [x1 + j(11), y2 + j(12)])
          curX = x1
        } else if (kind === 'under') {                      // becomes an underline beneath a phrase
          if (curX !== null) pts.push([curX, y0 + r.height + 20])          // come down the gutter first, never across the words
          pts.push([r.right + 12, y0 + r.height + 7], [r.left, y0 + r.height + 5], [r.left - 40, y0 + r.height + 60])
          curX = r.left - 40
        } else {
          const x = kind === 'right' ? W - g : g
          if (curX === null) pts.push([x, y0 + off])
          else if (Math.abs(x - curX) > 40) { pts.push([curX + sway(i), y0 + off - 34], [x, y0 + off + 34]) }   // cross over in the section's top padding
          else pts.push([x + sway(i), y0 + off])
          curX = x
        }
      })
      const ft = document.querySelector('.foot')
      if (ft) { const fy = ft.getBoundingClientRect().top + scrollY - top; pts.push([curX, fy - 20], [W * 0.5, fy + 4]) } else pts.push([W * 0.5, H - 40])
      // Catmull-Rom through the anchors → smooth cubic Béziers
      let d = `M${pts[0][0]} ${pts[0][1]}`
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = 0.18
        d += ` C${p1[0] + (p2[0] - p0[0]) * t} ${p1[1] + (p2[1] - p0[1]) * t}, ${p2[0] - (p3[0] - p1[0]) * t} ${p2[1] - (p3[1] - p1[1]) * t}, ${p2[0]} ${p2[1]}`
      }
      drawn.setAttribute('d', d); ghost.setAttribute('d', d); head.setAttribute('d', d)
      L = drawn.getTotalLength()
      drawn.style.strokeDasharray = L
      head.style.strokeDasharray = `100 ${L + 200}`
      samples = []
      for (let s = 0; s <= L; s += 24) { const p = drawn.getPointAtLength(s); samples.push([s, p.y, p.x]) }
      update()
    }
    // longest length whose point is above the reader's eye line
    const lenAtY = (y) => { let best = 0; for (const [s, py] of samples) { if (py <= y) best = s; else if (py > y + 400) break } return best }
    let cur = 0
    const setLen = (len) => {
      cur = len; drawn.style.strokeDashoffset = L - len; head.style.strokeDashoffset = -(len - 100)
      const p = drawn.getPointAtLength(Math.max(0, len)); nib.setAttribute('cx', p.x); nib.setAttribute('cy', p.y)
    }
    const tween = { v: 0 }
    const update = () => {
      if (!L) return
      const target = reduced() ? L : lenAtY(scrollY - (page.getBoundingClientRect().top + scrollY) + innerHeight * 0.62)
      if (reduced()) { setLen(L); return }
      gsap.to(tween, { v: Math.max(target, 0), duration: 0.6, ease: 'power2.out', overwrite: true, onUpdate: () => setLen(tween.v) })
    }
    build()
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: build })
    const ro = new ResizeObserver(() => ScrollTrigger.refresh()); ro.observe(page)
    return () => { st.kill(); ro.disconnect() }
  }, [])
  return (
    <svg ref={svg} className="care-thread" aria-hidden="true" preserveAspectRatio="none">
      <defs><filter id="ctRough"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="3" /></filter></defs>
      <path className="ct-ghost" />
      <path className="ct-draw" filter="url(#ctRough)" />
      <path className="ct-head" filter="url(#ctRough)" />
      <circle className="ct-nib" r="3.5" />
    </svg>
  )
}
