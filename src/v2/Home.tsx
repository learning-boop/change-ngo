import { useEffect, useMemo, useRef, useState } from 'react'
import { ABOUT_PAGE, Counter, LINKS, SOCIAL, STORY_VIDEO, img, useReveal, useTouchColour } from '../shared'
import { I } from './icons'

/* ============================================================
   Change NGO — version 2 home page (black & white).
   Layout follows the client's mockup: hero slider with stats,
   the 18 initiatives, founder's message, impact, Give Hope, footer.
   ============================================================ */

/** Give Hope crowdfunding link. Put the real address here when the client confirms it. */
const GIVEHOPE_URL = ''

/** Hero slides: photo + which part of it to keep in view. */
const SLIDES: { src: string; pos: string; alt: string }[] = [
  { src: img('campaign-girl'), pos: '72% 30%', alt: 'A smiling girl peeking out from behind a wooden post' },
  { src: img('child-health'), pos: '70% 35%', alt: 'A doctor checking a smiling schoolgirl at a health camp' },
  { src: img('guiding-children'), pos: '40% 60%', alt: 'Children standing together, looking out over the hills at sunrise' },
]

const HERO_STATS: [string, number | string, string, string][] = [
  ['people', 50000, '+', 'Lives Touched'],
  ['layers', 19, '+', 'Initiatives'],
  ['pin', 'Vijayawada', '', '& Beyond'],
  ['handheart', 500, '+', 'Volunteers'],
  ['school', 100, '+', 'Schools Engaged'],
  ['people', 10, '+', 'Communities'],
]

/** The initiatives. `photo` is null where the client still needs to send a photo — those show an icon tile. */
type Initiative = { name: string; sub: string; icon: string; photo: string | null; pos?: string }
const INITIATIVES: Initiative[] = [
  { name: 'Vidya', sub: 'Support My School', icon: 'book', photo: 'news-aser', pos: '55% 50%' },
  { name: 'Ankur', sub: 'Child development · autism, Down syndrome, speech', icon: 'hand', photo: 'ananya', pos: '40% 30%' },
  { name: 'Aashraya', sub: 'Elder · women · child care village', icon: 'house', photo: 'swachh-band', pos: '50% 35%' },
  { name: 'The WTR', sub: 'Clean drinking water for all', icon: 'drop', photo: null },
  { name: 'Aarogya', sub: 'Health for all', icon: 'pulse', photo: 'child-health', pos: '75% 40%' },
  { name: 'Haritha', sub: 'Green India', icon: 'sprout', photo: 'news-green-andhra', pos: '50% 40%' },
  { name: 'Jeeva', sub: 'For animals', icon: 'paw', photo: null },
  { name: 'Annapurna', sub: 'Food for the needy', icon: 'bowl', photo: 'food-distribution' },
  { name: 'Suraksha', sub: 'Safe child & women', icon: 'shield', photo: 'suraksha', pos: '68% 40%' },
  { name: 'Sahaya', sub: 'Livelihood initiative', icon: 'people', photo: 'news-stem', pos: '50% 35%' },
  { name: 'Yuva', sub: 'Youth empowerment', icon: 'cap', photo: 'sewing-machine', pos: '40% 40%' },
  { name: 'Vikas', sub: 'Village development', icon: 'huts', photo: 'guiding-children', pos: '45% 60%' },
  { name: 'Life Changer', sub: 'Honouring change makers', icon: 'star', photo: 'events-4', pos: '35% 40%' },
  { name: 'Life Saver', sub: 'CPR & emergency action', icon: 'pulse', photo: 'hero-help', pos: '62% 50%' },
  { name: 'Swachh Maan', sub: 'Clean · caring · conscious citizens', icon: 'broom', photo: 'swachh-kids', pos: '50% 40%' },
  { name: 'Human Library', sub: 'Share time, share knowledge', icon: 'library', photo: 'master-sai', pos: '45% 40%' },
  { name: 'Social Passport', sub: 'Access to identity, rights & welfare', icon: 'passport', photo: 'smiling-child', pos: '62% 40%' },
  { name: 'Second Life', sub: 'Reuse · recycle · recreate', icon: 'recycle', photo: null },
  { name: 'Change Lab', sub: 'Social innovation laboratory', icon: 'flask', photo: 'digital-classroom', pos: '50% 40%' },
]

const IMPACT: [string, number, string][] = [
  ['people', 50000, 'Lives Touched'],
  ['target', 25, 'Ongoing Projects'],
  ['school', 100, 'Schools Engaged'],
  ['pin', 10, 'Communities'],
]

type Menu = { label: string; href?: string; items?: [string, string][] }
const MENU: Menu[] = [
  { label: 'Home', href: '#top' },
  { label: 'About', items: [['Who we are', `${ABOUT_PAGE}#who`], ['Our founders', `${ABOUT_PAGE}#founders`], ['Transparency', `${ABOUT_PAGE}#transparency`], ['FAQ', `${ABOUT_PAGE}#faq`]] },
  { label: 'Our Initiatives', items: [['All 19 initiatives', '#initiatives'], ['Vidya · education', '#initiatives'], ['Aarogya · health', '#initiatives'], ['Annapurna · food', '#initiatives'], ['Suraksha · safety', '#initiatives']] },
  { label: 'Impact', href: '#impact' },
  { label: 'Get Involved', items: [['Volunteer with us', LINKS.volunteer], ['Partner with us (CSR)', LINKS.partner], ['Donate', '#give-hope']] },
  { label: 'Media', items: [...(STORY_VIDEO ? [['Watch our story', STORY_VIDEO] as [string, string]] : []), ...SOCIAL.map(([n, h]) => [n, h] as [string, string])] },
  { label: 'Contact', href: '#contact' },
]

/** A rough, torn-paper edge (fixed shape, so it never changes between visits). */
function tornPath() {
  let seed = 7
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }
  let d = 'M0 40 '
  for (let x = 0; x <= 1440; x += 12 + rnd() * 18) d += `L${x.toFixed(0)} ${(14 + rnd() * 22 + (rnd() < 0.12 ? 10 : 0)).toFixed(1)} `
  return d + 'L1440 30 L1440 60 L0 60 Z'
}

/* ---------------- header ---------------- */
function Header({ open, setOpen, query, setQuery }: { open: boolean; setOpen: (v: boolean) => void; query: string; setQuery: (v: string) => void }) {
  const [scrolled, setScrolled] = useState(false)
  const [searching, setSearching] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => { if (searching) searchRef.current?.focus() }, [searching])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setSearching(false) } }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open, setOpen])

  return (
    <header className={`h2-head${scrolled ? ' scrolled' : ''}${open ? ' open' : ''}`}>
      <div className="h2-wrap h2-bar">
        <a className="h2-logo" href="#top" aria-label="Change NGO — home">
          <img src={img('logo')} alt="Change NGO" width={512} height={160} />
          <span className="h2-tag" aria-hidden="true">People<br />Programs<br />Impact</span>
        </a>

        <nav className="h2-nav" id="h2-nav" aria-label="Main">
          <ul>
            {MENU.map(m => (
              <li key={m.label} className={m.items ? 'has-dd' : ''}>
                {m.items ? (
                  <>
                    <button type="button" aria-haspopup="true">{m.label} <I n="down" size={14} stroke={2} /></button>
                    <ul className="h2-dd">
                      {m.items.map(([l, h]) => (
                        <li key={l}><a href={h} onClick={() => setOpen(false)} {...(h.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{l}</a></li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <a href={m.href} className={m.label === 'Home' ? 'active' : ''} onClick={() => setOpen(false)}>{m.label}</a>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className={`h2-search${searching ? ' on' : ''}`}>
          <input ref={searchRef} type="search" placeholder="Find an initiative…" aria-label="Find an initiative"
            value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { document.getElementById('initiatives')?.scrollIntoView({ behavior: 'smooth' }) } }} />
          <button type="button" className="h2-icon-btn" aria-label={searching ? 'Close search' : 'Search initiatives'}
            onClick={() => { if (searching) setQuery(''); setSearching(!searching) }}>
            <I n={searching ? 'close' : 'search'} size={22} />
          </button>
        </div>

        <a className="h2-btn h2-donate" href="#give-hope">Donate Now <I n="heart" size={18} /></a>
        <button type="button" className="h2-icon-btn h2-menu" aria-expanded={open} aria-controls="h2-nav" aria-label="Menu" onClick={() => setOpen(!open)}>
          <I n={open ? 'close' : 'menu'} size={24} />
        </button>
      </div>
    </header>
  )
}

/* ---------------- hero ---------------- */
function Hero() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = SLIDES.length
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setTimeout(() => setI(v => (v + 1) % n), 6500)
    return () => window.clearTimeout(t)
  }, [i, paused, n])
  const torn = useMemo(tornPath, [])

  return (
    <section className="h2-hero" id="top" aria-roledescription="carousel" aria-label="Welcome to Change NGO"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="h2-slides">
        {SLIDES.map((s, k) => (
          <img key={s.src} src={s.src} alt={k === i ? s.alt : ''} aria-hidden={k !== i}
            className={k === i ? 'on' : ''} style={{ objectPosition: s.pos }} loading={k === 0 ? 'eager' : 'lazy'} />
        ))}
      </div>
      <div className="h2-shade" aria-hidden="true" />

      <div className="h2-wrap h2-hero-in">
        <div className="h2-copy">
          <h1>
            <span className="l1">We don’t just</span>
            <span className="l2"><mark>Change lives.</mark></span>
            <span className="l3">We change the systems</span>
            <span className="l4">that shape them.</span>
          </h1>
          <p className="h2-lede">A people-first movement for a healthier, safer, more inclusive and compassionate society.</p>
          <div className="h2-ctas">
            <a className="h2-btn light" href="#give-hope">Support a Cause <I n="arrow" size={18} /></a>
            <a className="h2-btn ghost" href={LINKS.volunteer}>Volunteer With Us <I n="userplus" size={18} /></a>
          </div>
        </div>
        <p className="h2-script" aria-hidden="true">
          People<br />Programs<br /><span>Real Change.</span>
          <svg viewBox="0 0 300 30" preserveAspectRatio="none"><path d="M6 22 C 90 8, 200 4, 294 12" /></svg>
        </p>
      </div>

      <div className="h2-wrap h2-statrow">
        <ul className="h2-stats">
          {HERO_STATS.map(([ic, v, suf, label]) => (
            <li key={label}>
              <I n={ic} size={30} stroke={1.5} />
              <span><b>{typeof v === 'number' ? <Counter to={v} suffix={suf} /> : v}</b>{label}</span>
            </li>
          ))}
        </ul>
        <div className="h2-slider-ctl">
          <button type="button" className="h2-arrow" aria-label="Previous photo" onClick={() => setI((i - 1 + n) % n)}><I n="left" size={20} /></button>
          <div className="h2-dots" role="tablist" aria-label="Choose photo">
            {SLIDES.map((s, k) => (
              <button key={s.src} type="button" role="tab" aria-selected={k === i} aria-label={`Photo ${k + 1} of ${n}`} onClick={() => setI(k)} />
            ))}
          </div>
          <button type="button" className="h2-arrow" aria-label="Next photo" onClick={() => setI((i + 1) % n)}><I n="right" size={20} /></button>
        </div>
      </div>

      <svg className="h2-torn" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d={torn} /></svg>
    </section>
  )
}

/* ---------------- initiatives: a slowly turning 3D ring ---------------- */
const N_INIT = INITIATIVES.length
const STEP = 360 / N_INIT
const SPIN = 360 / 70000        // degrees per millisecond: one full turn every 70 seconds
const wrap = (a: number) => ((a % 360) + 540) % 360 - 180   // any angle → -180…180

function Initiatives({ query, clear }: { query: string; clear: () => void }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLUListElement>(null)
  const tiles = useRef<(HTMLLIElement | null)[]>([])
  const st = useRef({ angle: 0, target: null as number | null, hover: false, focus: false, drag: false, moved: 0, lastX: 0, vel: 0, radius: 600 })
  const [front, setFront] = useState(0)

  const q = query.trim().toLowerCase()
  const hit = (x: Initiative) => !q || (x.name + ' ' + x.sub).toLowerCase().includes(q)
  const matches = INITIATIVES.filter(hit)

  /** turn the ring so tile k comes to the front, the short way round */
  const bringToFront = (k: number) => {
    const s = st.current
    s.target = s.angle + wrap(-k * STEP - s.angle)
  }

  // size: tile width follows the stage width; radius fits all tiles around the ring
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const size = () => {
      const w = stage.clientWidth
      const tw = Math.round(Math.max(150, Math.min(230, w * 0.16)))
      const th = Math.round(tw * 1.3)
      const r = Math.round((N_INIT * (tw + (w < 760 ? 14 : 22))) / (2 * Math.PI))
      st.current.radius = r
      stage.style.setProperty('--tw', `${tw}px`)
      stage.style.setProperty('--th', `${th}px`)
      stage.style.setProperty('--r', `${r}px`)
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [])

  // animation loop: spin, ease to a target, drag inertia, and shade each tile by how far round it is
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = st.current
    let raf = 0, last = performance.now(), visible = true, shownFront = -1
    const frame = (now: number) => {
      const dt = Math.min(64, now - last); last = now
      if (s.target !== null) {
        const d = s.target - s.angle
        s.angle += reduced ? d : d * Math.min(1, dt * 0.006)
        if (Math.abs(d) < 0.05) { s.angle = s.target; s.target = null }
      } else if (!s.drag) {
        if (Math.abs(s.vel) > 0.002) { s.angle += s.vel * dt; s.vel *= Math.pow(0.94, dt / 16) }
        else if (!reduced && !s.hover && !s.focus) s.angle -= SPIN * dt
      }
      const ring = ringRef.current
      if (ring) {
        ring.style.transform = `translateZ(calc(var(--r) * -1)) rotateX(-7deg) rotateY(${s.angle.toFixed(3)}deg)`
        tiles.current.forEach((el, k) => {
          if (!el) return
          const rel = wrap(k * STEP + s.angle)
          el.style.setProperty('--f', ((Math.cos((rel * Math.PI) / 180) + 1) / 2).toFixed(3))
        })
        const f = ((Math.round(-s.angle / STEP) % N_INIT) + N_INIT) % N_INIT
        if (f !== shownFront) { shownFront = f; setFront(f) }
      }
      if (visible) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    // pause while the section is off screen
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
      if (visible) { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame) }
    })
    if (stageRef.current) io.observe(stageRef.current)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [])

  // searching from the header brings the first match to the front
  useEffect(() => {
    if (!q) return
    const k = INITIATIVES.findIndex(hit)
    if (k >= 0) bringToFront(k)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  // drag / swipe to spin
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const s = st.current
    s.drag = true; s.moved = 0; s.lastX = e.clientX; s.vel = 0; s.target = null
  }
  const onMove = (e: React.PointerEvent) => {
    const s = st.current
    if (!s.drag) return
    const dx = e.clientX - s.lastX
    if (Math.abs(dx) > 2 && !stageRef.current?.hasPointerCapture(e.pointerId)) stageRef.current?.setPointerCapture(e.pointerId)
    s.lastX = e.clientX
    s.moved += Math.abs(dx)
    const da = (dx / s.radius) * (180 / Math.PI) * 0.9
    s.angle += da
    s.vel = da / 16
  }
  const onUp = () => { st.current.drag = false }

  // tilt the tile under the mouse toward the pointer
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const el = e.currentTarget, r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--ry', `${(x * 18).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${(-y * 14).toFixed(2)}deg`)
    el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`)
  }
  const untilt = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg')
  }

  return (
    <section className="h2-init" id="initiatives" aria-labelledby="init-title">
      <div className="h2-wrap">
        <div className="h2-title reveal">
          <h2 id="init-title">Our Initiatives</h2>
          <p>Focused programmes for lasting social impact.</p>
        </div>
        {q && (
          <p className="h2-filter" role="status">
            {matches.length ? `${matches.length} initiative${matches.length > 1 ? 's' : ''} match “${query}”` : `No initiative matches “${query}”`}
            <button type="button" onClick={clear}>Show all</button>
          </p>
        )}
      </div>

      <div ref={stageRef} className="ring-stage reveal"
        onMouseEnter={() => { st.current.hover = true }} onMouseLeave={() => { st.current.hover = false; st.current.drag = false }}
        onFocus={() => { st.current.focus = true }} onBlur={() => { st.current.focus = false }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <span className="ring-floor" aria-hidden="true" />
        <ul ref={ringRef} className="ring" aria-label={`${N_INIT} initiatives`}>
          {INITIATIVES.map((x, k) => (
            <li key={x.name} ref={el => { tiles.current[k] = el }}
              className={`ring-tile${k === front ? ' front' : ''}${q && !hit(x) ? ' dim' : ''}${x.photo ? '' : ' no-photo'}`}
              style={{ transform: `rotateY(${(k * STEP).toFixed(3)}deg) translateZ(var(--r))` }}>
              <div className="ring-card" tabIndex={0} role="button" aria-label={`${x.name}: ${x.sub}`}
                onFocus={() => { if (!st.current.drag) bringToFront(k) }} onClick={() => { if (st.current.moved < 6) bringToFront(k) }}
                onKeyDown={e => { if (e.key === 'ArrowRight') { e.preventDefault(); bringToFront((k + 1) % N_INIT); (e.currentTarget.closest('ul')?.children[(k + 1) % N_INIT]?.firstElementChild as HTMLElement | null)?.focus() } if (e.key === 'ArrowLeft') { e.preventDefault(); const j = (k - 1 + N_INIT) % N_INIT; bringToFront(j); (e.currentTarget.closest('ul')?.children[j]?.firstElementChild as HTMLElement | null)?.focus() } }}
                onPointerMove={tilt} onPointerLeave={untilt}>
                {x.photo
                  ? <img src={img(x.photo)} alt="" loading="lazy" draggable={false} style={x.pos ? { objectPosition: x.pos } : undefined} />
                  : <span className="h2-ghost" aria-hidden="true"><I n={x.icon} size={150} stroke={1} /></span>}
                <span className="ring-shine" aria-hidden="true" />
                <div className="h2-tile-txt">
                  <span className="h2-tile-ic"><I n={x.icon} size={22} /></span>
                  <div><h3>{x.name}</h3><p>{x.sub}</p></div>
                </div>
                <span className="ring-fog" aria-hidden="true" />
              </div>
              <div className="ring-back" aria-hidden="true"><I n={x.icon} size={40} stroke={1.3} /><b>{x.name}</b></div>
            </li>
          ))}
        </ul>
      </div>

      <div className="h2-wrap ring-ctl">
        <button type="button" className="ring-btn" aria-label="Previous initiative" onClick={() => bringToFront((front - 1 + N_INIT) % N_INIT)}><I n="left" size={20} /></button>
        <p aria-live="polite"><b>{INITIATIVES[front].name}</b><span>{String(front + 1).padStart(2, '0')} / {N_INIT}</span></p>
        <button type="button" className="ring-btn" aria-label="Next initiative" onClick={() => bringToFront((front + 1) % N_INIT)}><I n="right" size={20} /></button>
      </div>
      <p className="ring-hint" aria-hidden="true">Drag to spin · click a programme to bring it forward</p>
    </section>
  )
}

/* ---------------- founder · impact · give hope ---------------- */
function Band() {
  return (
    <section className="h2-band" id="impact" aria-label="Founder’s message, our impact and Give Hope">
      <div className="h2-wrap h2-band-grid">
        <article className="h2-founder reveal" id="founder">
          <img className="h2-founder-ph" src={img('founder')} alt="M. Sri Hari Krishna, Founder of Change NGO" loading="lazy" />
          <div className="h2-founder-txt">
            <p className="h2-label">Founder’s Message</p>
            <blockquote>
              <p>Change is not a single act, but a collective journey. At Change NGO, we work with people,
                communities and systems to create a more inclusive, healthy and humane society.</p>
            </blockquote>
            <p className="h2-sign"><b>M. Sri Hari Krishna</b><span>Founder, Change NGO</span></p>
            <p className="h2-sig" aria-hidden="true">M.S. Hari</p>
          </div>
        </article>

        <div className="h2-impact reveal">
          <h2>Our Impact</h2>
          <ul>
            {IMPACT.map(([ic, v, label]) => (
              <li key={label}><I n={ic} size={34} stroke={1.5} /><b><Counter to={v} suffix="+" /></b><span>{label}</span></li>
            ))}
          </ul>
        </div>

        <div className="h2-give reveal" id="give-hope">
          <div className="h2-give-txt">
            <h2><I n="handheart" size={40} stroke={1.5} /> <span>Give Hope<small>A crowdfunding platform by Change NGO</small></span></h2>
            <p>Support real people. Real needs. Real change.</p>
            <a className="h2-btn" href={GIVEHOPE_URL || '#contact'} {...(GIVEHOPE_URL ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              Donate on GiveHope.in <I n="arrow" size={18} />
            </a>
            <p className="h2-note">Donations are eligible for 80G tax benefits.</p>
          </div>
          <img className="h2-give-ph" src={img('news-green-andhra')} alt="The Change NGO team with volunteers and local officials" loading="lazy" />
        </div>
      </div>
    </section>
  )
}

/* ---------------- footer ---------------- */
function Footer() {
  return (
    <footer className="h2-foot site-foot" id="contact">
      <div className="h2-wrap h2-foot-row">
        <div className="h2-foot-brand">
          <img src={img('logo')} alt="Change NGO" width={512} height={160} loading="lazy" />
          <p>A people-first NGO working for a healthier, safer, more inclusive and compassionate society.</p>
        </div>
        <ul className="h2-foot-contact">
          <li><I n="pin" size={22} /><span>30-20-31/A, Nehru Street, Sitaramapuram,<br />Vijayawada – 520004, Andhra Pradesh</span></li>
          <li><I n="phone" size={22} /><a href="tel:08666666660">0866 666 6660</a></li>
          <li><I n="mail" size={22} /><a href="mailto:info@change.ngo">info@change.ngo</a></li>
        </ul>
        <ul className="h2-social">
          {SOCIAL.map(([n, href, icon]) => (
            <li key={n}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Change NGO on ${n}`}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">{icon}</svg>
            </a></li>
          ))}
        </ul>
      </div>
      <div className="h2-wrap h2-foot-base">
        <p>© 2026 Change NGO · All rights reserved.</p>
        <p>80G · 12A · NITI Aayog · CSR · ISO</p>
      </div>
    </footer>
  )
}

/* ---------------- phone tab bar ---------------- */
const TABS: [string, string, string][] = [['top', 'Home', 'home'], ['initiatives', 'Initiatives', 'grid'], ['give-hope', 'Donate', 'heart'], ['impact', 'Impact', 'chart']]
function TabBar({ openMenu }: { openMenu: () => void }) {
  const [active, setActive] = useState('top')
  useEffect(() => {
    const els = TABS.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id === 'give-hope' ? 'impact' : e.target.id) }), { rootMargin: '-45% 0px -50% 0px' })
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <div className="h2-tabbar" role="navigation" aria-label="Quick links">
      {TABS.map(([id, label, ic]) => id === 'give-hope' ? (
        <a key={id} href={`#${id}`} className="h2-tab donate"><span className="disc"><I n={ic} size={26} /></span>{label}</a>
      ) : (
        <a key={id} href={`#${id}`} className={`h2-tab${active === id ? ' on' : ''}`} aria-current={active === id ? 'true' : undefined}><I n={ic} size={22} />{label}</a>
      ))}
      <button type="button" className="h2-tab" onClick={openMenu}><I n="dots" size={22} stroke={3} />More</button>
    </div>
  )
}

export default function Home() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  useReveal()
  useTouchColour()
  return (
    <>
      <a className="h2-skip" href="#initiatives">Skip to content</a>
      <Header open={open} setOpen={setOpen} query={query} setQuery={setQuery} />
      <main>
        <Hero />
        <Initiatives query={query} clear={() => setQuery('')} />
        <Band />
      </main>
      <Footer />
      <TabBar openMenu={() => setOpen(true)} />
    </>
  )
}
