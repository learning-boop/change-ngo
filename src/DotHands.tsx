import { useEffect, useRef } from 'react'
import { DOTS_ARM, DOTS_CLASP, DOTS_REACH, DOT_SCENE } from './heroDots'

/**
 * Two hands drawn in golden dots on a canvas (inspired by dot-matrix "Kindred" style heroes).
 *  1. The dots drift in from across the hero and form a child's hand and an adult's hand, reaching.
 *  2. When `joined` turns true, every dot sweeps to its place in the second pose: the adult's hand
 *     slowly comes in and holds the child's hand.
 *  3. Afterwards the dots breathe gently and ripple away from the pointer. `bright` makes them glow.
 * The parent element gets CSS variables --sx/--sy (fingertip gap) and --cx/--cy (clasp) in pixels,
 * so other effects can be placed on the hands. With reduced motion it draws the handshake once, still.
 */
type Props = { joined: boolean; bright: boolean }

const N = DOTS_ARM.length
const ASSEMBLE_MS = 1900
const JOIN_MS = 3400      // each dot's own travel time
const JOIN_STAGGER = 900  // the adult's hand leads; dots further along each arm follow a little later

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t)

export default function DotHands({ joined, bright }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const state = useRef({ joined, bright, joinedAt: 0 })

  // let the animation loop see the latest props without restarting it
  useEffect(() => {
    const st = state.current
    if (joined && !st.joined) st.joinedAt = performance.now()
    st.joined = joined
    st.bright = bright
  }, [joined, bright])

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const st = state.current
    if (reduced) { st.joined = true; st.joinedAt = -1e9 }

    // per-dot data
    const rx = new Float32Array(N), ry = new Float32Array(N), cx = new Float32Array(N), cy = new Float32Array(N)
    const lum = new Float32Array(N), lumC = new Float32Array(N), sx = new Float32Array(N), sy = new Float32Array(N)
    const delayA = new Float32Array(N), delayJ = new Float32Array(N), phase = new Float32Array(N)
    const pushX = new Float32Array(N), pushY = new Float32Array(N)
    const armCount = [0, 0], armIndex = new Int32Array(N)
    for (let i = 0; i < N; i++) { armIndex[i] = armCount[DOTS_ARM[i]]++ }
    for (let i = 0; i < N; i++) {
      rx[i] = DOTS_REACH[i * 3]; ry[i] = DOTS_REACH[i * 3 + 1]; lum[i] = DOTS_REACH[i * 3 + 2] / 100
      cx[i] = DOTS_CLASP[i * 3]; cy[i] = DOTS_CLASP[i * 3 + 1]; lumC[i] = DOTS_CLASP[i * 3 + 2] / 100
      // start scattered across the scene, a little above where they'll land
      sx[i] = -150 + Math.random() * (DOT_SCENE.w + 300)
      sy[i] = Math.random() * DOT_SCENE.h * 0.9
      delayA[i] = Math.random() * 650
      const along = armIndex[i] / armCount[DOTS_ARM[i]]          // 0 at the arm's root, 1 at the fingertips
      delayJ[i] = (DOTS_ARM[i] === 1 ? 0 : 420) + along * JOIN_STAGGER * 0.6 + Math.random() * 140
      phase[i] = Math.random() * Math.PI * 2
    }

    // fit the 1536 × 864 scene into the hero: hands in the lower part, centred between the two poses
    let W = 0, H = 0, s = 1, ox = 0, oy = 0, dpr = 1
    let textBoxes: { l: number; t: number; r: number; b: number }[] = []
    const MID_X = (DOT_SCENE.gap.x + DOT_SCENE.clasp.x) / 2
    const layout = () => {
      const r = host.getBoundingClientRect()
      W = r.width; H = r.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      const phone = W < 760
      s = phone ? (W / DOT_SCENE.w) * 2.35 : Math.max(W / DOT_SCENE.w, (H * 0.9) / DOT_SCENE.h) * 1.15
      ox = W / 2 - MID_X * s
      oy = H * (phone ? 0.74 : 0.73) - DOT_SCENE.gap.y * s
      // dots behind the headline, text, buttons, proof row and the menu bar are dimmed so the words stay easy to read
      const hr = host.getBoundingClientRect()
      textBoxes = ['.aeth-copy h1', '.aeth-copy .hero-sub', '.aeth-cta', '.aeth-proof p', '.aeth-proof ul']
        .flatMap(sel => [...host.querySelectorAll(sel)])
        .map(el => el.getBoundingClientRect())
        .map(b => ({ l: b.left - hr.left - 18, t: b.top - hr.top - 10, r: b.right - hr.left + 18, b: b.bottom - hr.top + 10 }))
      textBoxes.push({ l: 0, t: 0, r: W, b: 84 })
      const set = (k: string, v: number) => host.style.setProperty(k, `${v.toFixed(1)}px`)
      set('--sx', ox + DOT_SCENE.gap.x * s); set('--sy', oy + DOT_SCENE.gap.y * s)
      set('--cx', ox + DOT_SCENE.clasp.x * s); set('--cy', oy + DOT_SCENE.clasp.y * s)
    }
    layout()

    // pointer ripple
    let px = -1e4, py = -1e4
    const onMove = (e: PointerEvent) => { const r = host.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top }
    const onLeave = () => { px = -1e4; py = -1e4 }
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)

    // the real hands (cut out, transparent background) shown softly under the dots, lined up exactly
    const photo = (src: string) => { const im = new Image(); im.decoding = 'async'; im.src = src; im.onload = () => { if (reduced) frame(performance.now()) }; return im }
    const handsReach = photo('/images/hands-reach-cut.webp')
    const handsClasp = photo('/images/hands-clasp-cut.webp')
    const PHOTO_MAX = 0.62

    const start = performance.now()
    let raf = 0, running = true, glow = 0
    const BUCKETS = 5
    const paths: Path2D[] = []

    const frame = (now: number) => {
      const t = now - start
      const joinT = now - st.joinedAt
      glow += ((st.bright ? 1 : 0) - glow) * 0.08
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      // underlay: the reaching hands fade in once the dots arrive, fade out as the hands start to move,
      // and the clasped hands fade in as the dots settle into the handshake
      const photoIn = reduced ? 1 : clamp01((t - 900) / 1600)
      const K = st.joined ? clamp01((joinT - 150) / (JOIN_MS + JOIN_STAGGER * 0.7)) : 0
      const aReach = photoIn * (1 - clamp01(K * 3.2)) * PHOTO_MAX
      const aClasp = photoIn * clamp01((K - 0.72) / 0.28) * PHOTO_MAX * (1 + glow * 0.25)
      const dw = DOT_SCENE.w * s, dh = DOT_SCENE.h * s
      if (aReach > 0.01 && handsReach.complete) { ctx.globalAlpha = aReach; ctx.drawImage(handsReach, ox, oy, dw, dh) }
      if (aClasp > 0.01 && handsClasp.complete) { ctx.globalAlpha = Math.min(1, aClasp); ctx.drawImage(handsClasp, ox, oy, dw, dh) }
      ctx.globalAlpha = 1
      for (let b = 0; b < BUCKETS * 2; b++) paths[b] = new Path2D()
      const R = 95, R2 = R * R
      for (let i = 0; i < N; i++) {
        // where the dot is in the scene
        let x = rx[i], y = ry[i], l = lum[i]
        if (st.joined) {
          const k = ease(clamp01((joinT - delayJ[i]) / JOIN_MS))
          x = rx[i] + (cx[i] - rx[i]) * k; y = ry[i] + (cy[i] - ry[i]) * k; l = lum[i] + (lumC[i] - lum[i]) * k
        }
        const a = reduced ? 1 : ease(clamp01((t - delayA[i]) / ASSEMBLE_MS))
        if (a < 1) { x = sx[i] + (x - sx[i]) * a; y = sy[i] + (y - sy[i]) * a }
        // gentle breathing
        if (!reduced) y += Math.sin(now / 900 + phase[i]) * 0.9
        // to screen
        let X = ox + x * s, Y = oy + y * s
        if (!reduced) {
          const dx = X - px, dy = Y - py, d2 = dx * dx + dy * dy
          let tx = 0, ty = 0
          if (d2 < R2 && d2 > 0.01) { const d = Math.sqrt(d2), f = ((R - d) / R) * 16; tx = (dx / d) * f; ty = (dy / d) * f }
          pushX[i] += (tx - pushX[i]) * 0.12; pushY[i] += (ty - pushY[i]) * 0.12
          X += pushX[i]; Y += pushY[i]
        }
        const rad = (0.85 + l * 1.85) * s * (1 + glow * 0.15)
        let dim = 0
        for (let k = 0; k < textBoxes.length; k++) { const q = textBoxes[k]; if (X > q.l && X < q.r && Y > q.t && Y < q.b) { dim = BUCKETS; break } }
        const b = Math.min(BUCKETS - 1, Math.floor(l * BUCKETS)) + dim
        paths[b].moveTo(X + rad, Y); paths[b].arc(X, Y, rad, 0, Math.PI * 2)
      }
      for (let b = 0; b < BUCKETS * 2; b++) {
        const tone = b % BUCKETS, dimmed = b >= BUCKETS
        const alpha = Math.min(1, (0.34 + (tone / (BUCKETS - 1)) * 0.56) * (1 + glow * 0.35)) * (dimmed ? 0.25 : 1)
        ctx.fillStyle = `rgba(255, ${204 + tone * 9}, ${118 + tone * 24}, ${alpha})`
        ctx.fill(paths[b])
      }
      if (running && !reduced) raf = requestAnimationFrame(frame)
    }

    const ro = new ResizeObserver(() => { layout(); if (reduced) frame(performance.now()) })
    ro.observe(host)
    // only animate while the hero is on screen
    const io = new IntersectionObserver(([en]) => {
      const vis = en.isIntersecting
      if (vis && !running) { running = true; raf = requestAnimationFrame(frame) }
      if (!vis) { running = false; cancelAnimationFrame(raf) }
    })
    io.observe(host)
    raf = requestAnimationFrame(frame)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      ro.disconnect(); io.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="dot-canvas" aria-hidden="true" />
}
