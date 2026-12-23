import { useEffect, useRef } from 'react'
import { reduced } from '../motion.js'

// The Window of Care: the consultation illustration materialises as watercolour pigment
// diffusing inward through a WebGL shader. `progress` is a ref (0..1) the pinned timeline drives.
const FRAG = `
precision highp float;
uniform sampler2D uTex; uniform float uP; uniform float uT; uniform vec2 uRes; uniform vec2 uScale; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), u.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<4;i++){ v += a*n(p); p *= 2.03; a *= .5; } return v; }
void main(){
  vec2 uv = vUv;
  float g = fbm(uv * 3.2 + uT * 0.03);
  // Pigment Awakens: a faint, desaturated painting is already there; colour blooms outward from the consultation
  vec2 focus = vec2(0.56, 0.46);
  float r = distance(uv * vec2(1.4, 1.0), focus * vec2(1.4, 1.0)) / 0.95;
  float thr = uP * 1.35 - 0.12;
  float m = 1.0 - smoothstep(thr - 0.08, thr + 0.08, r + (g - 0.5) * 0.35);
  m = clamp(m + smoothstep(0.82, 0.96, uP), 0.0, 1.0);
  vec2 disp = (vec2(fbm(uv * 9.0), fbm(uv * 9.0 + 4.0)) - 0.5) * (1.0 - m) * 2.0 / uRes;
  vec2 tuv = (uv + disp) * uScale + (1.0 - uScale) * vec2(0.62, 0.5);   // object-fit: cover; object-position: 62% 50%
  vec3 art = texture2D(uTex, tuv).rgb;
  vec3 bg = vec3(0.063, 0.302, 0.294);
  float lum = dot(art, vec3(0.299, 0.587, 0.114));
  vec3 faint = mix(bg, mix(vec3(lum), art, 0.25), 0.35);
  float edge = smoothstep(0.0, 0.5, m) * smoothstep(1.0, 0.5, m);
  vec3 col = mix(faint, art, m);
  col *= 1.0 - edge * 0.15;                       // pigment pools at the drying front (≤15%)
  gl_FragColor = vec4(col, 1.0);
}`
const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`

export default function CareWindow({ src, alt, progress }) {
  const host = useRef(null)
  useEffect(() => {
    if (reduced()) return
    let dispose = () => {}, alive = true
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting || !alive) return
      io.disconnect()
      const THREE = await import('three')            // loaded only when the section approaches
      if (!alive) return
      const el = host.current, canvas = document.createElement('canvas'); canvas.className = 'cw-canvas'; el.appendChild(canvas)
      let renderer
      try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }) } catch { canvas.remove(); return }
      renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1))
      const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
      let T = 1.5
      const tex = new THREE.TextureLoader().load(src, (t) => { T = t.image.width / t.image.height; fit(); el.classList.add('gl-ready') }); tex.colorSpace = THREE.SRGBColorSpace
      const uni = { uTex: { value: tex }, uP: { value: 0 }, uT: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uScale: { value: new THREE.Vector2(1, 1) } }
      const mat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG, transparent: false })
      const geo = new THREE.PlaneGeometry(2, 2); scene.add(new THREE.Mesh(geo, mat))
      const fit = () => { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return; renderer.setSize(r.width, r.height, false); uni.uRes.value.set(r.width, r.height); const A = r.width / r.height; uni.uScale.value.set(A > T ? 1 : A / T, A > T ? T / A : 1) }
      fit(); const ro = new ResizeObserver(fit); ro.observe(el)
      let raf = 0, vis = true, t0 = performance.now()
      const vo = new IntersectionObserver(([v]) => { vis = v.isIntersecting; if (vis) loop() }); vo.observe(el)
      const loop = () => { if (!vis) return; uni.uP.value = progress.current; uni.uT.value = (performance.now() - t0) / 1000; renderer.render(scene, cam); raf = requestAnimationFrame(loop) }
      loop()
      dispose = () => { cancelAnimationFrame(raf); ro.disconnect(); vo.disconnect(); geo.dispose(); mat.dispose(); tex.dispose(); renderer.dispose(); canvas.remove() }
    }, { rootMargin: '600px 0px' })
    io.observe(host.current)
    return () => { alive = false; io.disconnect(); dispose() }
  }, [src])
  return <div ref={host} className="care-window"><img src={src} alt={alt} loading="lazy" /></div>
}
