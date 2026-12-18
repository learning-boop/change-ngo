/* Version 2 About page. Its order follows the client's example (an About page that opens on a full-screen film,
   then the founders one by one, the people behind the work, what we run, what guides us, our numbers and our
   stories), in Change NGO's own colours and type. Header, footer and phone tab bar are shared with the home page. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { CERTS, Counter, HOME, LINKS, img, useReveal, useTouchColour } from '../shared'
import { I } from './icons'
import { INIT_DESC, PROGRAMMES } from './data'
import { CHANGE_MAKERS, FOUNDERS, Footer, Header, TabBar, ToTop, WALL_STORIES, WhatsApp } from './Home'
import { DonateForm } from './Donate'
import { JoinForm } from './Join'
import { Cursor, LitWords, Words, canMove, settleOn, useMotion } from './motion'

const FILM = '/video/hero-community.mp4'

/* Each founder's words. Only M. Sri Hari Krishna's message comes from Change NGO; the other two founders
   have a short line about their part until the client sends their own messages. */
const FOUNDER_WORDS: Record<string, { label: string; text: string; quote?: boolean }> = {
  'M. Sri Hari Krishna': { label: 'Founder & Chairman', quote: true,
    text: 'Change is not a single act, but a collective journey. At Change NGO, we work with people, communities and systems to create a more inclusive, healthy and humane society.' },
  'M. Tirumala Rao': { label: 'Founder',
    text: 'One of the three founders who started Change NGO in 2023, bringing people, partners and support together so that small steps, taken together, change lots of lives.' },
  'M. Chandra Sekhar': { label: 'Founder',
    text: 'One of the three founders who started Change NGO in 2023, helping the work reach further, so that more families in need find care close to home.' },
}
/* A saying by a well-known person on each founder's card, always with that person's name so it is not read as
   the founder's own words. Sources: Gurajada's poem "Desamunu Preminchumanna" (our English); Vivekananda's letter
   to the Maharaja of Mysore, 23 June 1894; the moral of Aesop's "The Lion and the Mouse". */
const SAYINGS: Record<string, { q: string; by: string; who: string }> = {
  'M. Tirumala Rao': { q: 'A country is not its soil. A country is its people.', by: 'Gurajada Apparao', who: 'Telugu poet' },
  'M. Sri Hari Krishna': { q: 'They alone live who live for others.', by: 'Swami Vivekananda', who: 'Letter, 1894' },
  'M. Chandra Sekhar': { q: 'A kindness is never wasted.', by: 'Aesop', who: 'The Lion and the Mouse' },
}
const FOUNDER_ORDER = ['M. Tirumala Rao', 'M. Sri Hari Krishna', 'M. Chandra Sekhar']

const VALUES: [string, string, string][] = [
  ['Our vision', 'A better, safer and more equitable society, especially for those in need.', 'guiding-children'],
  ['Our mission', 'Social awareness, advocacy and direct aid that reach people where it matters.', 'hero-help'],
  ['Our belief', 'Every individual deserves the opportunity to thrive.', 'smiling-child'],
  ['Our way', 'Hand in hand with volunteers, donors and partners, building solutions that last.', 'hands-together'],
]

const STATS: { n: number | string; suffix?: string; label: string; text: string }[] = [
  { n: '2023', label: 'Year we began', text: 'Founded in Vijayawada, Andhra Pradesh, by three founders across three countries.' },
  { n: 13, label: 'Projects', text: 'Health, food, child welfare, education, women, justice, livelihoods and the environment.' },
  { n: 6472, suffix: '+', label: 'Changers', text: 'Volunteers, donors and partners who have joined the movement and give their time.' },
  { n: 4, label: 'Countries', text: 'Rooted in India, with founders and supporters in the United Kingdom, Canada and the UAE.' },
]

/** What each registration means for a donor or partner. */
const CERT_NOTES: Record<string, string> = {
  '80G': 'Donors can claim a tax deduction on their gift.',
  '12A': 'Registered as a charitable organisation for income-tax exemption.',
  'NITI Aayog': 'Listed on the government’s NGO Darpan portal.',
  'CSR': 'Eligible to receive companies’ CSR funds.',
  'ISO': 'Certified management standards.',
  'UDYAM': 'Registered on the government’s Udyam portal.',
  'e-Anudaan': 'Registered to apply for government grants.',
  'TAN': 'Tax deduction account number for compliant accounts.',
}

const FAQ: [string, ReactNode][] = [
  ['Is Change NGO a registered non-profit?',
    <>Yes. Change NGO is a non-profit founded in 2023 and based in Vijayawada, Andhra Pradesh. It holds 80G and 12A registrations, is listed with NITI Aayog and is registered to receive CSR funds. <a href="#transparency">See our registrations</a>.</>],
  ['Are my donations tax-deductible?',
    <>Donations to Change NGO are eligible for tax benefits under Section 80G of the Income Tax Act. <a href={LINKS.donate}>Make a donation</a>.</>],
  ['Where does Change NGO work?',
    <>Our headquarters and most of our work are in Andhra Pradesh, India. Founders and supporters in the United Kingdom, Canada and the UAE help us reach further.</>],
  ['How can I volunteer?',
    <>See <a href={LINKS.volunteer}>how to volunteer</a>, or call <a href="tel:08666666660">0866 666 6660</a> and tell us where you’d like to help.</>],
  ['Can my company partner with you on CSR?',
    <>Yes. Change NGO is registered to receive CSR funds and works with companies on CSR, grants and employee volunteering. <a href={LINKS.partner}>See how we partner with companies</a>.</>],
  ['How do I nominate someone for an award?',
    <>Every year we present the Life Changer, Life Saver and Swachh Maan awards. <a href={LINKS.nominate}>Email us your nomination</a>.</>],
]

/* ---------------- a row of cards you can move with arrows, swipe or scroll ---------------- */
function useRail() {
  const ref = useRef<HTMLUListElement>(null)
  const [at, setAt] = useState(0)
  const [n, setN] = useState(0)
  const [fits, setFits] = useState(false)
  useEffect(() => {
    const ul = ref.current
    if (!ul) return
    const on = () => {
      const items = Array.from(ul.children) as HTMLElement[]
      setN(items.length)
      const x = ul.scrollLeft + 4
      let k = 0
      items.forEach((li, i) => { if (li.offsetLeft - ul.offsetLeft <= x) k = i })
      const all = ul.scrollWidth <= ul.clientWidth + 4   // every card already in view
      if (!all && ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 4) k = items.length - 1
      setFits(all)
      setAt(all ? 0 : k)
    }
    on()
    ul.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { ul.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])
  const go = (d: number) => {
    const ul = ref.current
    if (!ul) return
    const li = ul.children[Math.max(0, Math.min(ul.children.length - 1, at + d))] as HTMLElement | undefined
    if (li) ul.scrollTo({ left: li.offsetLeft - ul.offsetLeft, behavior: canMove() ? 'smooth' : 'auto' })
  }
  return { ref, at, n, go, fits }
}
function RailNav({ at, n, go, fits, label }: { at: number; n: number; go: (d: number) => void; fits: boolean; label: string }) {
  return (
    <div className="ab2-nav" role="group" aria-label={label}>
      <button type="button" onClick={() => go(-1)} disabled={at <= 0} aria-label="Previous"><I n="arrow" size={20} stroke={2.2} /></button>
      <span aria-hidden="true"><b>{n ? at + 1 : 0}</b> / {n}</span>
      <button type="button" onClick={() => go(1)} disabled={fits || at >= n - 1} aria-label="Next"><I n="arrow" size={20} stroke={2.2} /></button>
    </div>
  )
}

/* ---------------- 1. full-screen film ---------------- */
function Hero() {
  const film = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(true)
  useEffect(() => {
    if (!canMove()) { film.current?.pause(); setPlaying(false) }
  }, [])
  const toggle = () => {
    const v = film.current
    if (!v) return
    if (v.paused) { v.play(); setPlaying(true) } else { v.pause(); setPlaying(false) }
  }
  return (
    <section className="ab2-hero" id="top" aria-labelledby="ab2-title">
      <video ref={film} className="ab2-hero-film" src={FILM} poster={img('hero-community-first')} autoPlay muted loop playsInline aria-hidden="true" />
      <div className="ab2-hero-shade" aria-hidden="true" />
      <div className="h2-wrap ab2-hero-in">
        <nav className="ab2-crumbs" aria-label="Breadcrumb"><a href={HOME}>Home</a><span aria-hidden="true">/</span><span aria-current="page">About us</span></nav>
        <h1 id="ab2-title" className="fx-split fx-in"><Words t="Helping each other" /><em><Words t="can change the world." start={3} /></em></h1>
        <p className="ab2-hero-sub">A non-profit for a better, safer and more equitable society, especially for those in need.</p>
        <a className="ab2-pill" href="#who">Learn more <I n="down" size={18} stroke={2.4} /></a>
      </div>
      <button type="button" className="ab2-film-btn" onClick={toggle} aria-label={playing ? 'Pause the film' : 'Play the film'}>
        {playing ? <span className="ab2-pause" aria-hidden="true"><i /><i /></span> : <span className="ab2-play" aria-hidden="true" />}
      </button>
    </section>
  )
}

/* ---------------- 2. who we are ---------------- */
function Who() {
  return (
    <section className="ab2-who" id="who" aria-labelledby="who-title">
      <div className="h2-wrap">
        <p className="fx-label"><i aria-hidden="true" />Who we are</p>
        <h2 id="who-title" className="fx-sr">Who we are</h2>
        <p className="ab2-who-big fx-lit"><LitWords t="Change NGO is a non-profit building a better, safer and more equitable society," /><em><LitWords t="especially for those in need." /></em></p>
        <div className="ab2-who-cols reveal">
          <p>Since 2023 we have worked on social awareness, advocacy and direct aid: food, health camps, education and emergency help, delivered through thirteen projects, six programmes and six concepts that anyone can join.</p>
          <p>At the heart of our work is a simple belief: every individual deserves the opportunity to thrive. Working hand in hand with volunteers, donors and partners, we build solutions that last.</p>
        </div>
      </div>
    </section>
  )
}

/* ---------------- 3. the founders: the section holds still while you scroll, and each scroll step brings the
   next founder in, the photo fading across and their words appearing word by word (the client's example) ---------------- */
function Founders() {
  const list = FOUNDER_ORDER.map(name => ({ ...FOUNDERS.find(f => f.name === name)!, ...FOUNDER_WORDS[name] }))
  const N = list.length
  const sec = useRef<HTMLElement>(null)
  const [k, setK] = useState(0)
  useEffect(() => {
    const el = sec.current
    if (!el) return
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const run = el.offsetHeight - window.innerHeight
        const p = run > 0 ? Math.min(0.9999, Math.max(0, -el.getBoundingClientRect().top / run)) : 0
        el.style.setProperty('--p', p.toFixed(4))
        setK(Math.floor(p * N))
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [N])
  const jump = (n: number) => {
    const el = sec.current
    if (!el) return
    const run = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: el.offsetTop + run * (n + 0.5) / N, behavior: canMove() ? 'smooth' : 'auto' })
  }
  return (
    <section ref={sec} className="ab2-fs" id="founders" aria-labelledby="fo-title" style={{ '--n': N } as CSSProperties}>
      <h2 id="fo-title" className="fx-sr">Our founders</h2>
      <div className="ab2-fs-stage">
        {list.map((f, n) => (
          <div key={f.name} className={`ab2-fs-ph${n === k ? ' on' : ''}`} aria-hidden={n !== k}>
            <img src={img(f.photo)} alt={`${f.name}, ${f.label} of Change NGO`} loading={n ? 'lazy' : undefined} style={{ objectPosition: f.pos }} />
            <span className="ab2-fs-sig" aria-hidden="true">{f.name}</span>
          </div>
        ))}
        <div className="ab2-fs-card">
          {list.map((f, n) => (
            <article key={f.name} className={`ab2-fs-say${n === k ? ' on' : ''}`} aria-hidden={n !== k}>
              <p className="ab2-fs-label">{f.label} · {f.country}</p>
              <h3>{f.name}</h3>
              <figure className="ab2-fs-saying">
                <blockquote>“{SAYINGS[f.name].q}”</blockquote>
                <figcaption><b>{SAYINGS[f.name].by}</b><span>{SAYINGS[f.name].who}</span></figcaption>
              </figure>
              {f.quote ? <span className="ab2-fs-mark" aria-hidden="true">”</span> : <span className="ab2-fs-gap" aria-hidden="true" />}
              <p className="ab2-fs-text">
                {f.text.split(' ').map((w, i) => <span key={i} style={{ '--i': i } as CSSProperties}>{w} </span>)}
              </p>
            </article>
          ))}
        </div>
        <div className="ab2-fs-steps" role="group" aria-label="Choose a founder">
          {list.map((f, n) => (
            <button key={f.name} type="button" className={n === k ? 'on' : ''} aria-pressed={n === k} aria-label={f.name}
              onClick={() => jump(n)} style={{ '--i': n } as CSSProperties}><i /></button>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- 4. the faces behind our work, with filters ---------------- */
type Face = { name: string; role: string; photo: string; pos?: string; group: 'Founders' | 'Change Makers' }
const FACES: Face[] = [
  ...FOUNDER_ORDER.map(name => { const f = FOUNDERS.find(x => x.name === name)!; return { name, role: f.role, photo: f.photo, pos: f.pos, group: 'Founders' as const } }),
  ...CHANGE_MAKERS.map(m => ({ name: m.name, role: m.role, photo: m.photo, pos: m.pos, group: 'Change Makers' as const })),
]
const FACE_TABS = ['All', 'Founders', 'Change Makers'] as const
/* The section holds still while you scroll down, and the row of people slides sideways instead. */
function Faces() {
  const [tab, setTab] = useState<(typeof FACE_TABS)[number]>('All')
  const shown = FACES.filter(f => tab === 'All' || f.group === tab)
  const sec = useRef<HTMLElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const over = useRef(0)
  const refilter = useRef(false)   // a filter was just chosen: keep the reader at the start of the row
  const [at, setAt] = useState(0)
  useEffect(() => {
    const s = sec.current, v = view.current, t = track.current
    if (!s || !v || !t) return
    let raf = 0
    const measure = () => {
      over.current = Math.max(0, t.offsetWidth - v.clientWidth)
      s.style.setProperty('--over', `${over.current}px`)
      s.classList.toggle('pin', over.current > 0)
    }
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const o = over.current
        const p = o > 0 ? Math.min(1, Math.max(0, -s.getBoundingClientRect().top / o)) : 0
        const x = p * o
        t.style.transform = `translate3d(${-x}px,0,0)`
        const items = Array.from(t.children) as HTMLElement[]
        const left = items[0]?.offsetLeft ?? 0
        let k = 0
        items.forEach((li, n) => { if (li.offsetLeft - left <= x + 4) k = n })
        setAt(p > 0.995 ? items.length - 1 : k)
      })
    }
    const all = () => { measure(); on() }
    all()
    if (refilter.current) {
      refilter.current = false
      const top = s.getBoundingClientRect().top + window.scrollY
      if (window.scrollY > top) window.scrollTo({ top, behavior: 'auto' })
    }
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', all)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', all) }
  }, [tab])
  const go = (d: number) => {
    const s = sec.current, t = track.current
    if (!s || !t) return
    const items = Array.from(t.children) as HTMLElement[]
    const li = items[Math.max(0, Math.min(items.length - 1, at + d))]
    if (!li) return
    const x = Math.min(over.current, li.offsetLeft - items[0].offsetLeft)
    window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY + x + 1, behavior: canMove() ? 'smooth' : 'auto' })
  }
  return (
    <section ref={sec} className="ab2-faces" id="people" aria-labelledby="fa-title">
      <div className="ab2-faces-pin">
        <div className="h2-wrap">
          <div className="ab2-head row">
            <h2 id="fa-title" className="fx-split fx-in"><Words t="The faces behind" /><em><Words t="our work" start={3} /></em></h2>
            <RailNav at={at} n={shown.length} go={go} fits={over.current <= 0} label="Move through the people" />
          </div>
          <div className="ab2-faces-in">
            <div className="ab2-tabs" role="group" aria-label="Show">
              {FACE_TABS.map(t => (
                <button key={t} type="button" className={tab === t ? 'on' : ''} aria-pressed={tab === t} onClick={() => { refilter.current = t !== tab; setTab(t) }}>{t}</button>
              ))}
            </div>
            <div ref={view} className="ab2-face-view">
              <ul ref={track} className="ab2-face-rail">
                {shown.map(f => (
                  <li key={f.name + f.role} className="ab2-face">
                    <div className="ph"><img src={img(f.photo)} alt={`${f.name}, ${f.role}`} loading="lazy" style={{ objectPosition: f.pos }} /></div>
                    <b>{f.name}</b><span>{f.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="ab2-face-bar" aria-hidden="true"><i style={{ width: `${shown.length ? ((at + 1) / shown.length) * 100 : 0}%` }} /></div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- 5. what we run ---------------- */
function Programmes() {
  const rail = useRail()
  return (
    <section className="ab2-progs" aria-labelledby="pr-title">
      <div className="h2-wrap">
        <div className="ab2-head row">
          <div>
            <p className="fx-label"><i aria-hidden="true" />What we run</p>
            <h2 id="pr-title" className="fx-split fx-in"><Words t="Programmes that" /><em><Words t="reach people" start={2} /></em></h2>
          </div>
          <RailNav at={rail.at} n={rail.n} go={rail.go} fits={rail.fits} label="Move through the programmes" />
        </div>
        <ul ref={rail.ref} className="ab2-rail ab2-prog-rail">
          {PROGRAMMES.filter(p => !p.soon).map(p => (
            <li key={p.name} className="ab2-prog">
              <div className="ph">{p.photo && <img src={img(p.photo)} alt="" loading="lazy" style={{ objectPosition: p.pos }} />}</div>
              <div className="tx">
                <span className="tag"><I n={p.icon} size={18} stroke={2} />{p.sub}</span>
                <h3>{p.name}</h3>
                <p>{INIT_DESC[p.name]}</p>
              </div>
            </li>
          ))}
        </ul>
        <a className="fx-link" href={`${HOME}#initiatives`}>See every project and programme <I n="arrow" size={18} stroke={2.2} /></a>
      </div>
    </section>
  )
}

/* ---------------- 6. what guides us ---------------- */
function Guide() {
  const [k, setK] = useState(0)
  return (
    <section className="ab2-guide" id="purpose" aria-labelledby="gu-title">
      <div className="h2-wrap ab2-guide-in">
        <div className="ab2-guide-ph">
          {VALUES.map(([t, , p], n) => <img key={t} className={n === k ? 'on' : ''} src={img(p)} alt="" loading="lazy" />)}
        </div>
        <div className="ab2-guide-tx">
          <p className="fx-label light"><i aria-hidden="true" />Our purpose</p>
          <h2 id="gu-title" className="fx-split fx-in"><Words t="What guides" /><em><Words t="every step" start={2} /></em></h2>
          <div className="ab2-tabs dark" role="tablist" aria-label="Our purpose">
            {VALUES.map(([t], n) => (
              <button key={t} type="button" role="tab" id={`gu-tab-${n}`} aria-selected={n === k} aria-controls="gu-panel" className={n === k ? 'on' : ''} onClick={() => setK(n)}>{t.replace('Our ', '')}</button>
            ))}
          </div>
          <div className="ab2-guide-panel" id="gu-panel" role="tabpanel" aria-labelledby={`gu-tab-${k}`}>
            <h3 key={k}>{VALUES[k][0]}</h3>
            <p key={`p${k}`}>{VALUES[k][1]}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- 7. a commitment to care: our numbers ---------------- */
function Stats() {
  return (
    <section className="ab2-stats" id="impact" aria-labelledby="st-title">
      <div className="h2-wrap">
        <div className="ab2-head">
          <h2 id="st-title" className="fx-split fx-in"><Words t="A commitment" /><em><Words t="to care" start={2} /></em></h2>
          <p className="ab2-intro">The people we reach, and the people who make it possible.</p>
        </div>
        <ul className="ab2-stat-list">
          {STATS.map((s, k) => (
            <li key={s.label} className="reveal" style={{ transitionDelay: `${k * 0.08}s` }}>
              <strong>{typeof s.n === 'number' ? <Counter to={s.n} suffix={s.suffix} /> : s.n}</strong>
              <b>{s.label}</b>
              <p>{s.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- 8. stories of change ---------------- */
function Stories() {
  const rail = useRail()
  return (
    <section className="ab2-stories" aria-labelledby="so-title">
      <div className="h2-wrap">
        <div className="ab2-head row">
          <div>
            <p className="fx-label"><i aria-hidden="true" />Stories of change</p>
            <h2 id="so-title" className="fx-split fx-in"><Words t="From need" /><em><Words t="to hope" start={2} /></em></h2>
          </div>
          <RailNav at={rail.at} n={rail.n} go={rail.go} fits={rail.fits} label="Move through the stories" />
        </div>
        <ul ref={rail.ref} className="ab2-rail ab2-story-rail">
          {WALL_STORIES.map(s => (
            <li key={s.title} className="ab2-story">
              <div className="ph"><img src={img(s.photo)} alt="" loading="lazy" style={{ objectPosition: s.pos }} /></div>
              <div className="tx">
                <span className="tag">{s.tag}</span>
                <h3>{s.title}</h3>
                <p>{s.line}</p>
                <a className="fx-link" href={`${HOME}#stories`}>See it on the wall <I n="arrow" size={18} stroke={2.2} /></a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- 9. registrations ---------------- */
function Transparency() {
  return (
    <section className="ab2-trust" id="transparency" aria-labelledby="tr-title">
      <div className="h2-wrap">
        <div className="ab2-head">
          <p className="fx-label"><i aria-hidden="true" />Transparency</p>
          <h2 id="tr-title" className="fx-split fx-in"><Words t="Registered, verified" /><em><Words t="and accountable" start={2} /></em></h2>
        </div>
        <ul className="ab2-certs">
          {CERTS.map((c, k) => (
            <li key={c} className="reveal" style={{ transitionDelay: `${(k % 4) * 0.06}s` }}><b>{c}</b><span>{CERT_NOTES[c]}</span></li>
          ))}
        </ul>
        <a className="fx-link" href={LINKS.certificates}>View our certificates <I n="arrow" size={18} stroke={2.2} /></a>
      </div>
    </section>
  )
}

/* ---------------- 10. questions ---------------- */
function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="ab2-faq" id="faq" aria-labelledby="fq-title">
      <div className="h2-wrap ab2-faq-in">
        <div>
          <p className="fx-label"><i aria-hidden="true" />Questions</p>
          <h2 id="fq-title" className="fx-split fx-in"><Words t="Things people" /><em><Words t="often ask" start={2} /></em></h2>
          <p className="ab2-intro">Can’t find what you’re looking for? Call <a href="tel:08666666660">0866 666 6660</a> or email <a href="mailto:info@change.ngo">info@change.ngo</a>.</p>
        </div>
        <div className="ab2-qs">
          {FAQ.map(([q, a], i) => (
            <div key={q} className={`ab2-q${open === i ? ' open' : ''}`}>
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(o => (o === i ? -1 : i))}>
                  {q}<I n="plus" size={20} stroke={2.2} />
                </button>
              </h3>
              <div className="ab2-a" id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={open !== i}><p>{a}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function About() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  useReveal()
  useTouchColour()
  useMotion()
  // arriving with an address like /about#transparency: go there once the page is drawn
  useEffect(() => {
    const h = window.location.hash
    if (h.length < 2) return
    let stop = () => {}
    const go = () => { stop = settleOn(h.slice(1)) }
    const t = document.readyState === 'complete' ? window.setTimeout(go, 60) : 0
    if (!t) window.addEventListener('load', go, { once: true })
    return () => { clearTimeout(t); window.removeEventListener('load', go); stop() }
  }, [])
  return (
    <>
      <div className="fx-progress" aria-hidden="true" />
      <Cursor />
      <a className="h2-skip" href="#main">Skip to content</a>
      <Header open={open} setOpen={setOpen} query={query} setQuery={setQuery} base={HOME} />
      <main id="main" className="fx-main ab2">
        <Hero />
        <Who />
        <Founders />
        <Faces />
        <Programmes />
        <Guide />
        <Stats />
        <Stories />
        <Transparency />
        <Faq />
      </main>
      <Footer base={HOME} />
      <ToTop />
      <WhatsApp />
      <TabBar openMenu={() => setOpen(true)} base={HOME} />
      <DonateForm />
      <JoinForm />
    </>
  )
}
