import { useEffect } from 'react'
import { reduced, finePointer } from '../motion.js'

// Pigment drops that soak into the paper, only over the three large illustrations ([data-ink]).
export default function InkPointer() {
  useEffect(() => {
    if (reduced() || !finePointer()) return
    const cv = document.createElement('canvas'); cv.className = 'ink-pointer'; document.body.appendChild(cv)
    const ctx = cv.getContext('2d'), dpr = Math.min(1.5, devicePixelRatio || 1)
    const fit = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    fit(); addEventListener('resize', fit)
    const P = []; let lastEmit = 0, raf = 0, running = false
    const mv = (e) => {
      if (!e.target.closest?.('[data-ink]') || e.target.closest('a,button,input,select,textarea,label')) return
      const now = performance.now(); if (now - lastEmit < 70 || P.length >= 14) return
      lastEmit = now
      P.push({ x: e.clientX + (Math.random() - 0.5) * 6, y: e.clientY + (Math.random() - 0.5) * 6, t: now, ttl: 500 + Math.random() * 250, r: 4 + Math.random() * 8, dx: (Math.random() - 0.5) * 12, dy: (Math.random() - 0.5) * 12 })
      if (!running) { running = true; raf = requestAnimationFrame(loop) }
    }
    const loop = (now) => {
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i], k = (now - p.t) / p.ttl
        if (k >= 1) { P.splice(i, 1); continue }
        const R = p.r * (1 + k * 1.8), g = ctx.createRadialGradient(p.x + p.dx * k, p.y + p.dy * k, 0, p.x + p.dx * k, p.y + p.dy * k, R)
        g.addColorStop(0, `rgba(36,123,112,${0.12 * (1 - k)})`); g.addColorStop(1, 'rgba(36,123,112,0)')
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x + p.dx * k, p.y + p.dy * k, R, 0, 6.283); ctx.fill()
      }
      if (P.length) raf = requestAnimationFrame(loop); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight) }
    }
    addEventListener('pointermove', mv, { passive: true })
    return () => { removeEventListener('pointermove', mv); removeEventListener('resize', fit); cancelAnimationFrame(raf); cv.remove() }
  }, [])
  return null
}
