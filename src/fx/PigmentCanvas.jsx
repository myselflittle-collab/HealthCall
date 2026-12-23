import { useEffect, useRef } from 'react'
import { reduced } from '../motion.js'

// Settling Watercolour: translucent pigment clouds diffusing slowly across dark paper.
export default function PigmentCanvas() {
  const ref = useRef(null)
  useEffect(() => {
    if (reduced()) return
    const cv = ref.current, host = cv.parentElement, ctx = cv.getContext('2d')
    const dpr = Math.min(1.5, devicePixelRatio || 1)
    let W = 0, H = 0, raf = 0, on = false, last = 0
    const cols = [[57, 127, 115], [168, 199, 174], [57, 127, 115], [120, 170, 150]]
    // each field is a cluster of soft blobs so its edge is irregular, like pigment
    const fields = Array.from({ length: 7 }, (_, i) => ({ ax: [0.06, 0.94, 0.18, 0.82, 0.5, 0.3, 0.7][i], ay: [0.15, 0.2, 0.85, 0.8, 1.05, 0.45, 0.5][i], r: 180 + Math.random() * 240, c: cols[i % 4], ph: Math.random() * 6.28, vx: 3 + Math.random() * 4, blobs: Array.from({ length: 6 }, () => [Math.random() - 0.5, Math.random() - 0.5, 0.5 + Math.random() * 0.6, Math.random() * 6.28]) }))
    const grain = document.createElement('canvas'); grain.width = grain.height = 160
    const gx = grain.getContext('2d'), gd = gx.createImageData(160, 160)
    for (let i = 0; i < gd.data.length; i += 4) { const v = Math.random() * 255; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 10 }
    gx.putImageData(gd, 0, 0)
    const fit = () => { const r = host.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    fit(); const ro = new ResizeObserver(fit); ro.observe(host)
    const io = new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting && !document.hidden; if (on && !was) raf = requestAnimationFrame(loop) }); io.observe(host)
    const t0 = performance.now()
    let bloom = null
    host.addEventListener('pigmentbloom', (e) => { bloom = { x: e.detail.x, y: e.detail.y, t: performance.now() } })
    const loop = (now) => {
      if (!on) return
      raf = requestAnimationFrame(loop)
      if (now - last < 38) return
      last = now
      const s = (now - t0) / 1000
      ctx.clearRect(0, 0, W, H)
      for (const f of fields) {
        const breath = 0.75 + 0.25 * Math.sin(s / 20 * 6.28 + f.ph)
        const cx = f.ax * W + Math.sin(s * 0.05 + f.ph) * f.vx * 8, cy = f.ay * H + Math.cos(s * 0.04 + f.ph) * f.vx * 5
        for (const [bx, by, br, bp] of f.blobs) {
          const x = cx + bx * f.r + Math.sin(s * 0.07 + bp) * 14, y = cy + by * f.r * 0.7, R = f.r * br * breath
          const g = ctx.createRadialGradient(x, y, 0, x, y, R)
          g.addColorStop(0, `rgba(${f.c},${(f.ay > 0.7 || f.ax < 0.15 || f.ax > 0.85 ? 0.16 : 0.08) * breath})`); g.addColorStop(0.7, `rgba(${f.c},0.03)`); g.addColorStop(1, `rgba(${f.c},0)`)
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 6.283); ctx.fill()
        }
      }
      if (bloom) {
        const k = (now - bloom.t) / 4000
        if (k > 1) bloom = null
        else { const R = 40 + k * 260, g = ctx.createRadialGradient(bloom.x, bloom.y, 0, bloom.x, bloom.y, R); g.addColorStop(0, `rgba(120,200,186,${0.18 * (1 - k)})`); g.addColorStop(1, 'rgba(120,200,186,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bloom.x, bloom.y, R, 0, 6.283); ctx.fill() }
      }
      ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, W, H)
    }
    const vis = () => { if (document.hidden) on = false }
    document.addEventListener('visibilitychange', vis)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis) }
  }, [])
  return <canvas ref={ref} className="pigment" aria-hidden="true" />
}
