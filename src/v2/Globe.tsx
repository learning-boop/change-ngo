import { useCallback, useEffect, useRef, useState } from 'react'
import { LINKS, img } from '../shared'
import { I } from './icons'

/* ============================================================
   The Change NGO globe: the 19 programmes as service cards on a
   Fibonacci sphere, drawn like the globe in the Change logo
   (meridians, parallels and a soft globe body). The title sits
   on the sphere's centre and turns against the globe so it always
   faces you. Drag to spin, scroll a little to move closer, click a
   card for its story, or switch to a flat grid of all programmes.
   ============================================================ */

export type Service = { name: string; sub: string; icon: string; photo: string | null; pos?: string; note: string }

export const SERVICES: Service[] = [
  { name: 'Vidya', sub: 'Support My School', icon: 'book', photo: 'news-aser', pos: '55% 50%', note: 'Standing with schools so that every child has a fair chance to learn and grow.' },
  { name: 'Ankur', sub: 'Child development · autism, Down syndrome, speech', icon: 'hand', photo: 'ananya', pos: '40% 30%', note: 'Early support for children with autism, Down syndrome and speech needs, and for the families who care for them.' },
  { name: 'Aashraya', sub: 'Elder · women · child care village', icon: 'house', photo: 'swachh-band', pos: '50% 35%', note: 'A caring village for elders, women and children who need safety, shelter and company.' },
  { name: 'The WTR', sub: 'Clean drinking water for all', icon: 'drop', photo: null, note: 'Clean, safe drinking water, because health and dignity begin with a glass of water.' },
  { name: 'Aarogya', sub: 'Health for all', icon: 'pulse', photo: 'child-health', pos: '75% 40%', note: 'Health camps and care that bring doctors closer to the people who need them.' },
  { name: 'Haritha', sub: 'Green India', icon: 'sprout', photo: 'news-green-andhra', pos: '50% 40%', note: 'Planting and protecting green spaces for a cleaner, cooler Andhra Pradesh.' },
  { name: 'Jeeva', sub: 'For animals', icon: 'paw', photo: null, note: 'Care and compassion for animals, the neighbours we often forget.' },
  { name: 'Annapurna', sub: 'Food for the needy', icon: 'bowl', photo: 'food-distribution', pos: '60% 50%', note: 'Warm meals for people in need, served with respect.' },
  { name: 'Suraksha', sub: 'Safe child & women', icon: 'shield', photo: 'suraksha', pos: '68% 40%', note: 'Safety, awareness and support for children and women.' },
  { name: 'Sahaya', sub: 'Livelihood initiative', icon: 'people', photo: 'news-stem', pos: '50% 35%', note: 'Livelihood support that helps families stand on their own feet.' },
  { name: 'Yuva', sub: 'Youth empowerment', icon: 'cap', photo: 'sewing-machine', pos: '40% 40%', note: 'Skills, confidence and opportunity for young people.' },
  { name: 'Vikas', sub: 'Village development', icon: 'huts', photo: 'guiding-children', pos: '45% 60%', note: 'Working with villages on the things that make daily life better.' },
  { name: 'Life Changer', sub: 'Honouring change makers', icon: 'star', photo: 'events-4', pos: '50% 35%', note: 'Honouring the people whose quiet work changes their communities.' },
  { name: 'Life Saver', sub: 'CPR & emergency action', icon: 'pulse', photo: 'hero-help', pos: '62% 50%', note: 'Training people in CPR and emergency action, so that more lives can be saved.' },
  { name: 'Swachh Maan', sub: 'Clean · caring · conscious citizens', icon: 'broom', photo: 'swachh-kids', pos: '50% 40%', note: 'Clean surroundings and caring, conscious citizens, starting with children.' },
  { name: 'Human Library', sub: 'Share time, share knowledge', icon: 'library', photo: 'master-sai', pos: '45% 40%', note: 'People share their time and life experience, so that others can learn from them.' },
  { name: 'Social Passport', sub: 'Access to identity, rights & welfare', icon: 'passport', photo: 'smiling-child', pos: '50% 35%', note: 'Helping people reach the identity documents, rights and welfare they are entitled to.' },
  { name: 'Second Life', sub: 'Reuse · recycle · recreate', icon: 'recycle', photo: null, note: 'Reuse, recycle, recreate: giving things a second life instead of turning them into waste.' },
  { name: 'Change Lab', sub: 'Social innovation laboratory', icon: 'flask', photo: 'digital-classroom', pos: '50% 40%', note: 'A space to test new ideas that solve social problems.' },
]

const N = SERVICES.length
const D = Math.PI / 180
const GA = Math.PI * (3 - Math.sqrt(5))
/** Fibonacci sphere: unit vector in CSS space (y down) plus the card's longitude / latitude. */
const PTS = SERVICES.map((_, i) => {
  const y = 1 - (i / (N - 1)) * 2
  const rad = Math.sqrt(Math.max(0, 1 - y * y))
  const th = i * GA
  const x = Math.cos(th) * rad, z = Math.sin(th) * rad
  return { v: [x, -y, z] as [number, number, number], lat: Math.asin(y) / D, lon: Math.atan2(x, z) / D }
})
/** The same rotation CSS applies for "rotateY(sy) rotateX(sx)". */
function rot([x, y, z]: [number, number, number], sy: number, sx: number) {
  const cx = Math.cos(sx * D), snx = Math.sin(sx * D)
  const y1 = y * cx - z * snx, z1 = y * snx + z * cx
  const cy = Math.cos(sy * D), sny = Math.sin(sy * D)
  return [x * cy + z1 * sny, y1, -x * sny + z1 * cy]
}
const wrap = (a: number) => ((a % 360) + 540) % 360 - 180
const TILT = -4, PITCH = 32, DEG_PX = 0.13
/** automatic motion: one slow turn every 70 s after 2.5 s without input; every few seconds one programme is spotlit for 4.2 s */
const SPIN = 360 / 70000, IDLE = 2500, SHOW_FOR = 4200, BETWEEN = 4500
const WORDS = ['Nineteen', 'programmes.', 'One', 'circle', 'of', 'care.']
const MERIDIANS = [0, 30, 60, 90, 120, 150]
const PARALLELS = [-60, -30, 0, 30, 60]

type Cam = { dragX: number; dragY: number; velX: number; velY: number; camZ: number; R: number; persp: number; p: number;
  target: { x: number; y: number } | null; lit: number;
  /** spotlight tour: last time the visitor did something, when to spotlight the next card, which were shown lately, the card now spotlit */
  lastInput: number; tourAt: number; shown: number[]; spot: number; spotUntil: number; grid: boolean
  drag: null | { id: number; x: number; y: number; sx: number; sy: number; moved: number; card: number; type: string; live: boolean } }

export default function Globe({ query }: { query: string }) {
  const heroRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLHeadingElement>(null)
  const haloRef = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const shade = useRef<{ d: string; o: string }[]>(SERVICES.map(() => ({ d: '', o: '' })))
  const cam = useRef<Cam>({ dragX: 0, dragY: 0, velX: 0, velY: 0, camZ: 0, R: 300, persp: 1150, p: 0, target: null, lit: -1, drag: null,
    lastInput: 0, tourAt: 0, shown: [], spot: -1, spotUntil: 0, grid: false })
  /** the visitor did something: pause the automatic spin and tour for a while */
  const touch = useCallback(() => {
    const c = cam.current
    c.lastInput = performance.now()
    c.tourAt = c.lastInput + IDLE + 2500
  }, [])

  const [revealed, setRevealed] = useState(false)
  const [deep, setDeep] = useState(false)
  const [grid, setGrid] = useState(false)
  const [open, setOpen] = useState(-1)

  /* ---------- turn the globe so card k faces the viewer ---------- */
  const faceCard = useCallback((k: number) => {
    const c = cam.current, [x, y, z] = PTS[k].v
    let best = { sx: TILT, sy: 0, s: -2 }
    for (let sx = -PITCH; sx <= PITCH; sx += 0.5) {
      const y1 = y * Math.cos(sx * D) - z * Math.sin(sx * D), z1 = y * Math.sin(sx * D) + z * Math.cos(sx * D)
      const sy = Math.atan2(-x, z1) / D
      const score = Math.hypot(x, z1) - Math.abs(y1) * 0.001
      if (score > best.s) best = { sx, sy, s: score }
    }
    const tx = c.dragX + wrap(best.sy - c.dragX)
    c.target = { x: tx, y: best.sx - TILT }
    c.velX = c.velY = 0
  }, [])
  const resetView = useCallback(() => {
    const c = cam.current
    c.target = { x: c.dragX - wrap(c.dragX), y: 0 }
    c.velX = c.velY = 0
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [])

  /* ---------- size: radius, card width and perspective from the viewport ---------- */
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let lw = 0, lh = 0
    const layout = (force = false) => {
      const w = stage.clientWidth, h = stage.clientHeight
      if (!force && Math.abs(w - lw) < 20 && Math.abs(h - lh) < 20) return
      lw = w; lh = h
      const hr = w <= 380 ? .38 : w <= 640 ? .42 : .46
      const wr = w <= 380 ? .48 : w <= 640 ? .52 : .58
      const floor = w <= 380 ? 108 : w <= 640 ? 120 : 155
      const R = Math.max(floor, Math.min(480, h * hr, w * wr))
      const cw = Math.round(Math.max(72, R * (w <= 380 ? .44 : w <= 640 ? .46 : .47)))
      const persp = w <= 380 ? 620 : w <= 640 ? 760 : w <= 900 ? 920 : 1150
      Object.assign(cam.current, { R, persp })
      stage.style.setProperty('--persp', `${persp}px`)
      stage.style.setProperty('--R', `${R}px`)
      stage.style.setProperty('--cw', `${cw}px`)
      cards.current.forEach((el, i) => {
        if (!el) return
        const { v: [x, y, z], lat, lon } = PTS[i]
        el.style.transform = `translate3d(${(x * R).toFixed(2)}px,${(y * R).toFixed(2)}px,${(z * R).toFixed(2)}px) rotateY(${lon.toFixed(3)}deg) rotateX(${lat.toFixed(3)}deg)`
      })
    }
    layout(true)
    const onResize = () => layout()
    const onOrient = () => window.setTimeout(() => layout(true), 220)
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onOrient)
    window.visualViewport?.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onOrient)
      window.visualViewport?.removeEventListener('resize', onResize)
    }
  }, [])

  /* ---------- camera loop ---------- */
  useEffect(() => {
    const c = cam.current
    let raf = 0, visible = true, lastDeep = false, last = performance.now()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    c.tourAt = performance.now() + 3500
    const frame = () => {
      const now = performance.now(), dt = Math.min(64, now - last)
      last = now
      const hero = heroRef.current
      if (hero) {
        const top = hero.getBoundingClientRect().top
        c.p = Math.min(1, Math.max(0, -top / (window.innerHeight * 0.16)))
      }
      if (c.target) {
        c.dragX += (c.target.x - c.dragX) * 0.09
        c.dragY += (c.target.y - c.dragY) * 0.09
        if (Math.abs(c.target.x - c.dragX) < 0.03 && Math.abs(c.target.y - c.dragY) < 0.03) { c.dragX = c.target.x; c.dragY = c.target.y; c.target = null }
      } else if (!c.drag?.live && c.lit < 0) {
        // after a short rest the globe turns slowly by itself
        if (!reduced && c.spot < 0 && now - c.lastInput > IDLE && Math.abs(c.velX) < 0.05) c.dragX -= SPIN * dt
        c.dragX += c.velX; c.dragY += c.velY
        c.velX *= 0.94; c.velY *= 0.94
        if (Math.abs(c.velX) < 0.002) c.velX = 0
        if (Math.abs(c.velY) < 0.002) c.velY = 0
      }
      c.dragY = Math.max(-PITCH - TILT, Math.min(PITCH - TILT, c.dragY))
      const R = c.R
      c.camZ += (c.p * Math.min(64, R * 0.12) - c.camZ) * 0.075
      const sx = TILT + c.dragY, sy = c.dragX
      if (worldRef.current) worldRef.current.style.transform = `translateZ(${c.camZ.toFixed(2)}px) rotateY(${sy.toFixed(3)}deg) rotateX(${sx.toFixed(3)}deg)`
      const counter = `rotateX(${(-sx).toFixed(3)}deg) rotateY(${(-sy).toFixed(3)}deg)`
      if (headRef.current) {
        headRef.current.style.transform = `${counter} translateZ(${(R * 0.62).toFixed(2)}px)`
        headRef.current.style.opacity = String(Math.max(0, 1 - c.p * 0.55))
      }
      if (haloRef.current) haloRef.current.style.transform = counter
      const near = c.persp * 0.66
      const sh = 1 - Math.min(1, c.p * 1.6)
      cards.current.forEach((el, i) => {
        if (!el) return
        const zf = rot(PTS[i].v, sy, sx)[2]
        const base = 0.14 + 0.86 * Math.pow((zf + 1) / 2, 0.85)
        let dim = sh * (1 - base)
        let fade = 1
        const absZ = zf * R + c.camZ
        if (absZ > near) fade = Math.max(0, 1 - (absZ - near) / 190)
        if (c.lit >= 0) { dim = Math.min(1, dim + 0.78); if (i === c.lit) fade = 0 }
        const d = dim.toFixed(3), o = fade.toFixed(3), s = shade.current[i]
        if (s.d !== d) { el.style.setProperty('--d', d); s.d = d }
        if (s.o !== o) { el.style.opacity = o; s.o = o }
      })
      // the spotlight tour: turn a programme to the front, light it up with its note, let it go, move on
      const free = !reduced && !c.grid && !c.drag && c.lit < 0 && c.p < 0.08 && document.visibilityState === 'visible'
        && !!heroRef.current?.classList.contains('revealed') && now - c.lastInput > IDLE
      const setSpot = (k: number) => {
        if (c.spot >= 0) cards.current[c.spot]?.classList.remove('spot')
        c.spot = k
        if (k >= 0) cards.current[k]?.classList.add('spot')
      }
      if (c.spot >= 0) {
        if (!free || now >= c.spotUntil) { setSpot(-1); c.tourAt = now + BETWEEN }
      } else if (free && now >= c.tourAt) {
        // light up a card that is already facing us in the upper part of the globe, so it never sits on the headline;
        // prefer one that hasn't been shown lately, otherwise the one shown longest ago
        const sx = TILT + c.dragY, sy = c.dragX
        // room on screen: below the menu bar, and the card plus its note must end above the headline
        const top = (document.querySelector('.h2-head')?.getBoundingClientRect().bottom ?? 60) + 10
        const limit = (headRef.current?.querySelector('.inner') ?? headRef.current)?.getBoundingClientRect().top ?? innerHeight / 2
        let k = -1, best = -Infinity
        for (let j = 0; j < N; j++) {
          const [x, , z] = rot(PTS[j].v, sy, sx)
          if (z < 0.3 || Math.abs(x) > 0.72) continue
          const r = cards.current[j]?.getBoundingClientRect()
          if (!r || r.top < top || r.bottom + r.height * 0.9 + 30 > limit) continue
          const age = c.shown.indexOf(j)
          const score = z - (age < 0 ? 0 : 2 - age * 0.1)
          if (score > best) { best = score; k = j }
        }
        if (k < 0) c.tourAt = now + 700   // nothing in a good spot yet: the spin will bring one round
        else {
          c.shown = [...c.shown.filter(j => j !== k), k].slice(-10)
          setSpot(k)
          c.spotUntil = now + SHOW_FOR
        }
      }
      const isDeep = c.p > 0.35
      if (isDeep !== lastDeep) { lastDeep = isDeep; setDeep(isDeep) }
      if (visible) raf = requestAnimationFrame(frame)
    }
    frame()
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting || cam.current.lit >= 0
      if (visible) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame) }
    })
    if (heroRef.current) io.observe(heroRef.current)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [])

  /* ---------- the globe sits below the film hero: bring it to life the first time it scrolls into view ---------- */
  useEffect(() => {
    const el = heroRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      cam.current.tourAt = performance.now() + 2500
      setRevealed(true)
    }, { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  /* ---------- header search: bring the first match forward, dim the rest ---------- */
  const q = query.trim().toLowerCase()
  const hit = (s: Service) => !q || `${s.name} ${s.sub}`.toLowerCase().includes(q)
  useEffect(() => {
    if (!q) return
    const k = SERVICES.findIndex(hit)
    if (k >= 0) {
      faceCard(k); setGrid(false)
      // the globe is the second section: bring it into view if the visitor is elsewhere on the page
      const r = heroRef.current?.getBoundingClientRect()
      if (r && (r.top > innerHeight * 0.4 || r.bottom < innerHeight * 0.6)) heroRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, faceCard])

  /* ---------- drag to spin ---------- */
  const onDown = (e: React.PointerEvent) => {
    touch()
    if (cam.current.lit >= 0 || (e.pointerType === 'mouse' && e.button !== 0)) return
    const cardEl = (e.target as HTMLElement).closest<HTMLElement>('.gl-card')
    const c = cam.current
    c.target = null
    c.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: 0, card: cardEl ? Number(cardEl.dataset.idx) : -1, type: e.pointerType, live: e.pointerType !== 'touch' }
    if (e.pointerType !== 'touch') { stageRef.current?.setPointerCapture(e.pointerId); c.velX = c.velY = 0 }
  }
  const onMove = (e: React.PointerEvent) => {
    const c = cam.current, d = c.drag
    if (!d || d.id !== e.pointerId) return
    if (!d.live) {
      const tx = Math.abs(e.clientX - d.sx), ty = Math.abs(e.clientY - d.sy)
      if (tx < 10 && ty < 10) return
      if (ty > tx * 1.15) { c.drag = null; return }  // vertical swipe: let the page scroll
      d.live = true; c.velX = c.velY = 0
      stageRef.current?.setPointerCapture(e.pointerId)
    }
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    d.x = e.clientX; d.y = e.clientY
    c.lastInput = performance.now()
    d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.sx, e.clientY - d.sy))
    c.dragX += dx * DEG_PX; c.dragY -= dy * DEG_PX
    c.velX = dx * DEG_PX; c.velY = -dy * DEG_PX
  }
  const onUp = (e: React.PointerEvent) => {
    const c = cam.current, d = c.drag
    if (!d || d.id !== e.pointerId) return
    c.drag = null
    const slop = d.type === 'touch' ? 14 : 6
    if (d.moved < slop && d.card >= 0) { c.velX = c.velY = 0; openCard(d.card) }
  }
  const onCancel = () => { cam.current.drag = null }
  const onKey = (e: React.KeyboardEvent) => {
    const c = cam.current
    touch()
    if (e.key === 'ArrowLeft') { c.velX -= 1.6; e.preventDefault() }
    else if (e.key === 'ArrowRight') { c.velX += 1.6; e.preventDefault() }
    else if (e.key === 'ArrowUp') { c.velY += 1.2; e.preventDefault() }
    else if (e.key === 'ArrowDown') { c.velY -= 1.2; e.preventDefault() }
    else if (e.key === 'Home') { resetView(); e.preventDefault() }
  }

  /* ---------- lightbox ---------- */
  const dlg = useRef<HTMLDialogElement>(null)
  const plate = useRef<HTMLDivElement>(null)
  const from = useRef<'globe' | 'grid'>('globe')
  const token = useRef(0)
  const sourceRect = (k: number) => {
    const el = from.current === 'grid'
      ? document.querySelector<HTMLElement>(`.gl-grid [data-idx="${k}"]`)
      : cards.current[k]
    return el?.getBoundingClientRect() ?? null
  }
  const flipFrom = (r: DOMRect | null) => {
    const pl = plate.current
    if (!pl) return
    const p = pl.getBoundingClientRect()
    pl.style.transition = 'none'
    if (r && r.width > 0) {
      const s = Math.max(0.04, r.width / p.width)
      pl.style.transform = `translate(${r.left + r.width / 2 - (p.left + p.width / 2)}px,${r.top + r.height / 2 - (p.top + p.height / 2)}px) scale(${s})`
    } else pl.style.transform = 'scale(.92)'
    pl.style.opacity = '0'
    void pl.offsetWidth
    pl.style.transition = ''; pl.style.transform = ''; pl.style.opacity = ''
  }
  const openCard = useCallback((k: number, src: 'globe' | 'grid' = 'globe') => {
    token.current++
    const c = cam.current
    c.lastInput = performance.now(); c.tourAt = c.lastInput + IDLE + BETWEEN
    from.current = src
    const r = src === 'grid' ? document.querySelector<HTMLElement>(`.gl-grid [data-idx="${k}"]`)?.getBoundingClientRect() ?? null : cards.current[k]?.getBoundingClientRect() ?? null
    cam.current.lit = k
    setOpen(k)
    const d = dlg.current
    if (d && !d.open) d.showModal()
    requestAnimationFrame(() => flipFrom(r))
  }, [])
  const closeCard = useCallback(() => {
    const k = cam.current.lit
    if (k < 0) return
    const my = ++token.current
    cam.current.lit = -1
    const pl = plate.current
    const r = sourceRect(k)
    if (pl && r && r.width > 0) {
      const p = pl.getBoundingClientRect()
      pl.style.transform = `translate(${r.left + r.width / 2 - (p.left + p.width / 2)}px,${r.top + r.height / 2 - (p.top + p.height / 2)}px) scale(${Math.max(0.04, r.width / p.width)})`
    }
    if (pl) pl.style.opacity = '0'
    dlg.current?.classList.add('closing')
    window.setTimeout(() => {
      if (my !== token.current) return
      dlg.current?.classList.remove('closing')
      dlg.current?.close()
      if (pl) { pl.style.transition = 'none'; pl.style.transform = ''; pl.style.opacity = ''; void pl.offsetWidth; pl.style.transition = '' }
      setOpen(-1)
      const back = from.current === 'grid' ? document.querySelector<HTMLElement>(`.gl-grid [data-idx="${k}"]`) : cards.current[k]
      back?.focus({ preventScroll: true })
    }, 640)
  }, [])
  const step = (dir: number) => {
    const k = (cam.current.lit + dir + N) % N
    token.current++
    cam.current.lit = k
    setOpen(k)
    if (from.current === 'globe') faceCard(k)
  }
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    const cancel = (e: Event) => { e.preventDefault(); closeCard() }
    d.addEventListener('cancel', cancel)
    return () => d.removeEventListener('cancel', cancel)
  }, [closeCard])
  const onDlgKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
  }

  /* Escape also leaves the grid view; the hidden grid can't be tabbed into */
  const gridRef = useRef<HTMLDivElement>(null)
  useEffect(() => { if (gridRef.current) gridRef.current.inert = !grid; cam.current.grid = grid; if (grid) touch() }, [grid, touch])
  useEffect(() => {
    const any = () => touch()
    window.addEventListener('wheel', any, { passive: true })
    window.addEventListener('touchstart', any, { passive: true })
    window.addEventListener('keydown', any)
    return () => { window.removeEventListener('wheel', any); window.removeEventListener('touchstart', any); window.removeEventListener('keydown', any) }
  }, [touch])
  useEffect(() => {
    if (!grid) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && cam.current.lit < 0) setGrid(false) }
    window.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = '' }
  }, [grid])

  /* small custom cursor for mouse users */
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const dot = document.createElement('div')
    dot.className = 'gl-dot'
    document.body.appendChild(dot)
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY
      dot.classList.toggle('wide', !!(e.target as HTMLElement).closest?.('.gl-card, a, button, .gl-grid figure'))
    }
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; dot.style.transform = `translate3d(${cx}px,${cy}px,0)`; raf = requestAnimationFrame(loop) }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); dot.remove() }
  }, [])

  const cur = open >= 0 ? SERVICES[open] : null

  return (
    <>
      <section ref={heroRef} className={`gl-hero${revealed ? ' revealed' : ''}${deep ? ' deep' : ''}${grid ? ' gridview' : ''}`} aria-labelledby="gl-title">
        <span id="initiatives" className="gl-anchor" aria-hidden="true" />
        <div ref={stageRef} className="gl-stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel} onKeyDown={onKey}>
          <div ref={worldRef} className="gl-world">
            <div className="gl-orb">
              {MERIDIANS.map(a => <span key={`m${a}`} className="gl-mer" style={{ transform: `rotateY(${a}deg)` }} aria-hidden="true" />)}
              {PARALLELS.map(a => (
                <span key={`p${a}`} className={`gl-par${a === 0 ? ' eq' : ''}`} aria-hidden="true"
                  style={{ '--c': Math.cos(a * D).toFixed(4), '--s': Math.sin(a * D).toFixed(4) } as React.CSSProperties} />
              ))}
              {SERVICES.map((s, i) => (
                <button key={s.name} ref={el => { cards.current[i] = el }} type="button" data-idx={i}
                  className={`gl-card${q && !hit(s) ? ' dim' : ''}`} aria-label={`${s.name}: ${s.sub}. Open details`}
                  onClick={e => { if (e.detail === 0) openCard(i) }}
                  onFocus={e => { if (e.currentTarget.matches(':focus-visible')) faceCard(i) }}>
                  <figure>
                    {s.photo
                      ? <img src={img(s.photo)} alt="" draggable={false} style={s.pos ? { objectPosition: s.pos } : undefined}
                          onLoad={e => e.currentTarget.classList.add('in')} ref={el => { if (el?.complete) el.classList.add('in') }} />
                      : <span className="gl-ghost"><I n={s.icon} size={96} stroke={1} /></span>}
                    <figcaption>
                      <span className="gl-ic"><I n={s.icon} size={16} stroke={1.8} /></span>
                      <b>{s.name}</b>
                      <small>{s.sub}</small>
                    </figcaption>
                  </figure>
                  <span className="gl-back" aria-hidden="true"><I n={s.icon} size={28} stroke={1.4} /><i>{s.name}</i></span>
                  <span className="gl-spotnote" aria-hidden="true">{s.note}</span>
                </button>
              ))}
            </div>
            <div ref={haloRef} className="gl-halo" aria-hidden="true" />
            <h2 ref={headRef} id="gl-title" className="gl-headline">
              <span className="inner">
                {WORDS.map((w, i) => <span key={i} className={i === WORDS.length - 1 ? 'w gold' : 'w'} style={{ '--i': i } as React.CSSProperties}>{w}</span>).reduce<React.ReactNode[]>((a, el, i) => (i ? [...a, ' ', el] : [el]), [])}
              </span>
            </h2>
          </div>
        </div>
        <div className="gl-vig" aria-hidden="true" />

        <div className="gl-bio gl-chrome">
          <div className="gl-who">
            <img src={img('smiling-child')} alt="A child from one of our programmes" />
            <b>Our initiatives</b>
          </div>
          <p>Every card is a programme at work in Vijayawada and beyond. Turn the globe, or tap a card to meet the people behind it.</p>
        </div>
        <p className="gl-cue gl-chrome" aria-hidden="true"><s />Drag to rotate</p>
        <div className="gl-right gl-chrome">
          <p className="gl-colophon">19 programmes · Vijayawada &amp; beyond</p>
          <button type="button" className="gl-gridbtn" aria-label={grid ? 'Back to the globe' : 'See all programmes in a grid'} aria-pressed={grid} onClick={() => setGrid(g => !g)}>
            <span className="sq"><b /><b /><b /><b /></span>{grid ? 'Globe' : 'All programmes'}
          </button>
        </div>
      </section>

      {/* flat grid of every programme */}
      <div ref={gridRef} className={`gl-grid${grid ? ' on' : ''}`} aria-hidden={!grid}>
        <div className="gl-grid-head">
          <h2>Our Initiatives</h2>
          <p>Focused programmes for lasting social impact.</p>
          <button type="button" className="gl-grid-x" onClick={() => setGrid(false)}><I n="close" size={20} /> Back to the globe</button>
        </div>
        <ul className="gl-rows">
          {SERVICES.map((s, i) => (
            <li key={s.name}>
              <figure>
                <button type="button" data-idx={i} className={q && !hit(s) ? 'dim' : ''} onClick={() => openCard(i, 'grid')} aria-label={`${s.name}: ${s.sub}. Open details`}>
                  {s.photo ? <img src={img(s.photo)} alt="" loading="lazy" style={s.pos ? { objectPosition: s.pos } : undefined} /> : <span className="gl-ghost"><I n={s.icon} size={110} stroke={1} /></span>}
                  <figcaption><span className="gl-ic"><I n={s.icon} size={16} stroke={1.8} /></span><b>{s.name}</b><small>{s.sub}</small></figcaption>
                </button>
              </figure>
            </li>
          ))}
        </ul>
      </div>

      {/* details pop-up */}
      <dialog ref={dlg} className="gl-lit" aria-labelledby="gl-lit-title" onKeyDown={onDlgKey}
        onClick={e => { if (e.target === e.currentTarget) closeCard() }}>
        <div ref={plate} className="gl-plate">
          {cur && (
            <>
              <div className="gl-shot">
                {cur.photo ? <img src={img(cur.photo)} alt="" style={cur.pos ? { objectPosition: cur.pos } : undefined} /> : <span className="gl-ghost big"><I n={cur.icon} size={180} stroke={1} /></span>}
                <button type="button" className="gl-close" onClick={closeCard}>Close</button>
                <span className="gl-count">{String(open + 1).padStart(2, '0')} / {N}</span>
              </div>
              <div className="gl-meta">
                <div>
                  <h2 id="gl-lit-title">{cur.name}</h2>
                  <p className="gl-where">{cur.sub}</p>
                </div>
                <div>
                  <p className="gl-note">{cur.note}</p>
                  <div className="gl-acts">
                    <a className="cn-btn sm" href="#give-hope" onClick={() => { closeCard() }}>Support this programme <I n="arrow" size={16} /></a>
                    <a className="gl-vol" href={LINKS.volunteer}>Volunteer</a>
                    <span className="gl-nav">
                      <button type="button" aria-label="Previous programme" onClick={() => step(-1)}><I n="left" size={18} /></button>
                      <button type="button" aria-label="Next programme" onClick={() => step(1)}><I n="right" size={18} /></button>
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </dialog>

      {/* splash, then a short opening of three photos */}
    </>
  )
}
