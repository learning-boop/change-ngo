import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { ABOUT_PAGE, Counter, HOME, LINKS, Logo, PAGE, SOCIAL, STORY_VIDEO, img, inr, mail, useReveal, useTouchColour } from '../shared'
import { I } from './icons'
import { useFilmLoop } from './FilmHero'
import LogoGlobe from './LogoGlobe'
import { COPIES, useDrift } from './useDrift'
import Inspiration from './Inspiration'
import DistrictTeam from './DistrictTeam'
import CityFilm, { FilmCredits } from './CityFilm'
import { PhotoBy } from './newsPhotos'
import { CATS, CAUSES, CONCEPTS, INIT_DESC, PROGRAMMES, PROJECTS, type Cat, type Init } from './data'
import { Cursor, LitWords, Words, canMove, useMotion } from './motion'
import { DonateForm, openDonate } from './Donate'
import { ShareCard, openShare, useSharedCause } from './Share'
import { JoinForm, openJoin } from './Join'

/* ============================================================
   Change NGO — home page, editorial style (client mockup 3).
   Cream paper, brand red and black, heavy capitals, an italic
   serif for "lives." and the founder's words, photos cut on a
   slant. Order: hero (our film in a slanted frame), red band,
   numbers, panorama, all the initiatives as slanted cards,
   founder, stories + gallery, Give Hope, footer.
   The earlier designs: HomeE.tsx (model E), FilmHero.tsx.
   ============================================================ */

/** The hero film (10 s, no sound) and its first frame / a still for reduced motion. */
const HERO_FILM = '/video/hero-community.mp4'

/** Give Hope crowdfunding link. Put the real address here when the client confirms it. */
const GIVEHOPE_URL = ''

/** WhatsApp number for the chat button, digits only with the country code.
    CHECK WITH THE CLIENT: taken from the client's mockup (+91 98859 33339). */
const WHATSAPP = '919885933339'
const WA_TEXT = 'Hello Change NGO, I would like to know more about your work.'

/** The tax line shown next to the Donate buttons (Change NGO holds 80G registration). */
const TAX_LINE = 'Donations to Change NGO are eligible for tax benefit under Section 80G of the Income Tax Act.'

const slug = (s: string) => 'i-' + s.toLowerCase().replace(/[^a-z]+/g, '-')
/** Home-page anchors (#…) work from other pages too when given the home page's address as `base`. */
export const at = (base: string, h: string) => (h.startsWith('#') ? base + h : h)
const ext = (h: string) => (h.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})

/** A menu line: its name, and an address or something to do (open the donate form or the join form). */
export type MenuItem = [string, string | (() => void)]
/** `groups`: the wide panel, with a heading over each list. `small`: shown in the phone menu only. */
type Menu = { label: string; href?: string; items?: MenuItem[]; groups?: [string, string, MenuItem[]][]; hot?: boolean; small?: boolean }
const toItem = (p: Init): [string, string] => [p.name, '#' + slug(p.name)]
const OUR_OWN: [string, string][] = [['Give Hope', '#give-hope'], ['NGO Navigator', '#our-initiatives'], ['IndiaNGOs', '#our-initiatives']]
/** The small links along the bottom of every page. */
const LEGAL: [string, string][] = [['Guidelines', PAGE.guidelines], ['Privacy policy', PAGE.privacy], ['Terms of use', PAGE.terms], ['Credits & copyright', PAGE.credits], ['Sitemap', PAGE.sitemap]]
/** The top menu, following Change NGO's site plan. */
export const MENU: Menu[] = [
  { label: 'About us', items: [['About Change NGO', `${ABOUT_PAGE}#who`], ['Our founders', `${ABOUT_PAGE}#founders`], ['Leadership & people', PAGE.people], ['Vision & mission', `${ABOUT_PAGE}#purpose`],
    ['Our impact', `${ABOUT_PAGE}#impact`], ['Recognition & awards', PAGE.awards], ['Our partners', PAGE.partners], ['Financials & transparency', PAGE.transparency], ['Certifications', LINKS.certificates], ['Questions', `${ABOUT_PAGE}#faq`], ['Contact us', PAGE.contact]] },
  { label: 'Our work', groups: [
    ['Projects', '#all-projects', PROJECTS.map(toItem)],
    ['Programmes', '#all-programmes', PROGRAMMES.map(toItem)],
    ['Concepts', '#programmes', CONCEPTS.map(toItem)],
    ['Initiatives', '#our-initiatives', OUR_OWN],
    ['Inspiration', '#inspiration', [['Stories that inspire us', '#inspiration'], ['Stories of change', '#stories']]],
  ] },
  { label: 'Change network', items: [['District teams', '#districts'], ['Join the network', () => openJoin()], ['NGO network', '#our-initiatives'], ['Partners & collaborations', PAGE.partners]] },
  { label: 'Give for change', hot: true, items: [['Ways to give', PAGE.give], ['Donate online', () => openDonate()], ['Active campaigns', '#donate'], ['Give Hope', '#give-hope'], ['Sponsor a child', `${PAGE.give}#child`], ['Sponsor a school', `${PAGE.give}#school`],
    ['Give on an occasion', `${PAGE.give}#occasion`], ['Donate in honour or memory', `${PAGE.give}#honour`], ['Fundraise with us', `${PAGE.give}#fundraise`]] },
  { label: 'Get involved', items: [['Become a Changer', `${PAGE.involved}#changer`], ['Individual support', `${PAGE.involved}#individual`], ['Volunteers & internships', LINKS.volunteer], ['Corporate partnerships', LINKS.partner], ['School partnerships', `${PAGE.involved}#schools`],
    ['Start a chapter', `${PAGE.involved}#chapter`], ['Nominate a hero', LINKS.nominate], ['Careers', `${PAGE.involved}#careers`]] },
  { label: 'Media & gallery', items: [['Photo gallery', PAGE.gallery], ['Video gallery', `${PAGE.gallery}#films`], ['Press & media', PAGE.press], ['News & updates', '#news'], ['Photo stories', '#stories'], ['Instagram reels', '#instagram'], ['Videos & Shorts', '#youtube']] },
  { label: 'Contact us', href: PAGE.contact, small: true },
]

/** Go to a programme card. The cards stick and stack, so once one has been passed the browser thinks it is
    already in view and doesn't move; measure where the card really sits in the page and scroll there. */
function goToCard(h: string, click = true) {
  const all = ({ '#all-projects': 'projects', '#all-programmes': 'programmes' } as Record<string, Kind>)[h]
  if (all) {   // the whole list: choose it above the cards, then go there
    window.dispatchEvent(new CustomEvent(SHOW_ALL, { detail: all }))
    setTimeout(() => document.getElementById('initiatives')?.scrollIntoView({ behavior: click ? 'smooth' : 'instant' }), 60)
    return true
  }
  const find = () => (h.startsWith('#') ? document.getElementById(h.slice(1)) : null)
  const el = find()
  if (!el && h.startsWith('#i-')) {   // hidden by a filter: show everything, then go
    window.dispatchEvent(new CustomEvent(SHOW_ALL, { detail: PROGRAMMES.some(p => '#' + slug(p.name) === h) ? 'programmes' : 'projects' }))
    setTimeout(() => { if (find() && !goToCard(h, click)) { if (click) history.pushState(null, '', h); find()!.scrollIntoView(click ? undefined : { behavior: 'instant' }) } }, 60)
    return true
  }
  if (!el?.classList.contains('fx-pg-card')) return false
  const stick = parseFloat(getComputedStyle(el).top) || 90
  el.style.position = 'static'
  const y = el.getBoundingClientRect().top + window.scrollY
  el.style.position = ''
  if (click) history.pushState(null, '', h)
  // after the phone menu has closed and the page can scroll again
  requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({ top: y - stick, behavior: click ? 'auto' : 'instant' })))
  return true
}

/* ---------------- header ---------------- */
export function Header({ open, setOpen, query, setQuery, base = '' }: { open: boolean; setOpen: (v: boolean) => void; query: string; setQuery: (v: string) => void; base?: string }) {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [searching, setSearching] = useState(false)
  const [sub, setSub] = useState('')   // phone menu: the heading that is open
  const searchRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    let last = window.scrollY
    const on = () => {
      const y = window.scrollY
      setScrolled(y > 10)
      if (Math.abs(y - last) > 6) { setHidden(y > last && y > 520); last = y }
    }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => { if (searching) searchRef.current?.focus() }, [searching])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (!open) setSub('')
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setSearching(false) } }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open, setOpen])

  // a menu line goes to its place, or opens a form; on phones the menu closes first
  const link = (l: string, h: string | (() => void)) => typeof h === 'string'
    ? <a href={at(base, h)} onClick={e => { setOpen(false); e.currentTarget.blur(); if (!base && goToCard(h)) e.preventDefault() }} {...ext(h)}>{l}</a>
    : <button type="button" aria-haspopup="dialog" onClick={e => { setOpen(false); e.currentTarget.blur(); h() }}>{l}</button>
  const line = ([l, h]: MenuItem) => <li key={l}>{link(l, h)}</li>

  return (
    <header className={`h2-head${scrolled ? ' scrolled' : ''}${open ? ' open' : ''}${hidden && !open && !searching ? ' hide' : ''}`}>
      <div className="h2-wrap h2-bar">
        <a className="h2-logo" href={base ? HOME : '#top'} aria-label="Change NGO — home">
          <Logo />
        </a>

        <nav className="h2-nav" id="h2-nav" aria-label="Main">
          <ul>
            {MENU.map(m => (
              <li key={m.label} className={`${m.items || m.groups ? 'has-dd' : ''}${m.groups ? ' mega' : ''}${m.hot ? ' hot' : ''}${m.small ? ' small' : ''}${sub === m.label ? ' on' : ''}`}>
                {m.items || m.groups ? (
                  <>
                    <button type="button" aria-haspopup="true" aria-expanded={sub === m.label} onClick={() => setSub(sub === m.label ? '' : m.label)}>{m.label} <I n="down" size={14} stroke={2.4} /></button>
                    {m.items && <ul className="h2-dd">{m.items.map(line)}</ul>}
                    {m.groups && (
                      <div className="h2-dd h2-mega">
                        {m.groups.map(([name, h, list]) => (
                          <div key={name} className={name.toLowerCase()}>
                            <p>{link(name, h)}</p>
                            <ul>{list.map(line)}</ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <a href={at(base, m.href!)} onClick={() => setOpen(false)}>{m.label}</a>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {!base && <div className={`h2-search${searching ? ' on' : ''}`}>
          <input ref={searchRef} type="search" placeholder="Find an initiative…" aria-label="Find an initiative"
            value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { document.getElementById('initiatives')?.scrollIntoView({ behavior: 'smooth' }) } }} />
          <button type="button" className="h2-icon-btn" aria-label={searching ? 'Close search' : 'Search initiatives'}
            onClick={() => { if (searching) setQuery(''); setSearching(!searching) }}>
            <I n={searching ? 'close' : 'search'} size={21} stroke={2} />
          </button>
        </div>}

        <a className="h2-btn h2-donate" data-magnet="" href={at(base, '#give-hope')} aria-label="Donate now" title="Donate now" onClick={e => { e.preventDefault(); openDonate() }}><I n="donate" size={28} stroke={1.8} /></a>
        <button type="button" className="h2-icon-btn h2-menu" aria-expanded={open} aria-controls="h2-nav" aria-label="Menu" onClick={() => setOpen(!open)}>
          <I n={open ? 'close' : 'menu'} size={24} stroke={2} />
        </button>
      </div>
    </header>
  )
}

/** The registrations under the hero buttons, in short (the full list is on the About page). */
const HERO_TRUST = [['Reg. No.', '54/2023 BK4'], ['CSR', 'CSR00059755'], ['80G', 'Tax benefit'], ['NITI Aayog', 'AP/2023/0379920'], ['ISO', '9001:2015'], ['12A', 'Registered']] as const

/* ---------------- hero: words on paper, our film in a slanted frame ---------------- */
function Hero({ watch }: { watch: () => void }) {
  const { vid, reduced, dark, paused, togglePause } = useFilmLoop()
  // the words and the film come in once the page has painted. The class is added directly (not through
  // React state) so React never rewrites the className and drops the phone colour class `in-focus`.
  const hero = useRef<HTMLElement>(null)
  useEffect(() => {
    let r = requestAnimationFrame(() => { r = requestAnimationFrame(() => hero.current?.classList.add('in')) })
    return () => cancelAnimationFrame(r)
  }, [])
  return (
    <section ref={hero} className="fx-hero" id="top" aria-labelledby="fx-title">
      <div className="fx-hero-copy">
        <p className="fx-label"><i aria-hidden="true" />People first</p>
        <h1 id="fx-title" className="fx-split"><Words t="A small step changes lots of" /><em><Words t="lives." start={6} /></em></h1>
        <span className="fx-rule" aria-hidden="true" />
        <p className="fx-lede">A people-first movement for a healthier, safer, more inclusive and compassionate society, working with communities across Andhra Pradesh.</p>
        <div className="fx-hero-ctas">
          <button type="button" className="fx-btn red" data-magnet="" onClick={() => openDonate()}>Donate now <I n="donate" size={22} stroke={1.9} /></button>
          {STORY_VIDEO
            ? (
              <button type="button" className="fx-watch" onClick={watch}>
                <span className="disc"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor" /></svg></span>
                Watch our story
              </button>
            )
            : <a className="fx-watch" href="#initiatives">Explore our work</a>}
        </div>
        <div className="fx-hero-trust">
          <ul aria-label="Registrations">
            {HERO_TRUST.map(([k, v]) => <li key={k}><b>{k}</b><span>{v}</span></li>)}
          </ul>
        </div>
      </div>
      <a className="fx-hero-proof" href="#stories" aria-label="50,000+ lives touched across Andhra Pradesh. See our impact">
        <span className="av" aria-hidden="true">{['campaign-girl', 'ankur', 'vikas-grandmother'].map(n => <img key={n} src={img(n)} alt="" />)}</span>
        <span className="tx"><b><Counter to={50000} suffix="+" /></b><small>lives touched across Andhra Pradesh</small></span>
      </a>
      <a className="fx-cue" href="#founder"><i aria-hidden="true" />Scroll</a>
      <div className={`fx-hero-film${dark ? ' dark' : ''}`}>
        {reduced
          ? <img src={img('hero-community-still')} alt="" />
          : <video ref={vid} src={HERO_FILM} poster={img('hero-community-first')} autoPlay muted playsInline preload="auto" aria-hidden="true" />}
        {!reduced && (
          <button type="button" className="fx-pause" onClick={togglePause} aria-pressed={paused} aria-label={paused ? 'Play the background film' : 'Pause the background film'}>
            {paused
              ? <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor" /></svg>
              : <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /></svg>}
          </button>
        )}
      </div>
    </section>
  )
}

/* ---------------- the news line that runs across the black band ----------------
   From Change NGO's own news and stories. Newest first; add a line at the top of HEADLINES. */
const HEADLINES: [string, string][] = [
  ['Education', 'Over 800 girls join robotics and coding bootcamps across 15 government schools'],
  ['Health', 'Mobile medical vans screen over 3,200 senior citizens and pregnant women in 40+ remote hamlets'],
  ['Environment', 'Green Andhra campaign: over 10,000 trees planted along canals and around schools'],
  ['Water', 'A water plant for Vijay Mary School for the Blind'],
]
function NewsLine() {
  const [paused, setPaused] = useState(false)
  const line = (copy: boolean) => (
    <ul aria-hidden={copy || undefined}>
      {HEADLINES.map(([tag, t]) => <li key={t}><b>{tag}</b>{t}</li>)}
    </ul>
  )
  return (
    <div className={`fx-newsline${paused ? ' paused' : ''}`} role="region" aria-label="Latest news">
      <p className="lb"><i aria-hidden="true" />News</p>
      <div className="vw"><div className="run">{line(false)}{line(true)}</div></div>
      <button type="button" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play the news line' : 'Pause the news line'}>
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d={paused ? 'M8 5.5v13l11-6.5Z' : 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'} fill="currentColor" /></svg>
      </button>
    </div>
  )
}

/* ---------------- news line + numbers + panorama ---------------- */
function Numbers() {
  return (
    <section className="fx-numbers" id="vijayawada" aria-labelledby="nu-title">
      <NewsLine />
      <h2 id="nu-title" className="fx-sr">News from Vijayawada</h2>
      <CityFilm />
    </section>
  )
}

/* ---------------- the topic buttons above the programmes and the projects ---------------- */
type Topic = Cat | 'all'
function TopicFilter({ items, value, set, label }: { items: Init[]; value: Topic; set: (t: Topic) => void; label: string }) {
  const topics: [Topic, string][] = [['all', 'All'], ...CATS.filter(([c]) => items.some(it => it.cat === c))]
  return (
    <div className="fx-topics" role="group" aria-label={label}>
      {topics.map(([c, name]) => (
        <button key={c} type="button" className={value === c ? 'on' : ''} aria-pressed={value === c} onClick={() => set(c)}>
          {name}<small>{c === 'all' ? items.length : items.filter(it => it.cat === c).length}</small>
        </button>
      ))}
    </div>
  )
}
/** A menu link may point at a card the filter is hiding: it sends SHOW_ALL first, which clears the filters. */
const SHOW_ALL = 'cn-show-all'
function useTopic(clear?: (kind?: Kind) => void) {
  const [topic, setTopic] = useState<Topic>('all')
  const c = useRef(clear)
  c.current = clear
  useEffect(() => {
    const on = (e: Event) => { setTopic('all'); c.current?.((e as CustomEvent<Kind>).detail) }
    window.addEventListener(SHOW_ALL, on)
    return () => window.removeEventListener(SHOW_ALL, on)
  }, [])
  return [topic, setTopic] as const
}

/* ---------------- the projects and the programmes, as slanted cards: Projects | Programmes on the left, topics on the right ---------------- */
type Kind = 'programmes' | 'projects'
const KINDS: Record<Kind, { name: string; items: Init[]; text: string }> = {
  projects: { name: 'Projects', items: PROJECTS, text: 'Our projects across health, food, child welfare, education, women, justice, livelihoods and the environment.' },
  programmes: { name: 'Programmes', items: PROGRAMMES, text: 'Our programmes care for children, elders, families and schools. Join as a volunteer or support as a donor.' },
}
/** Everything that has a card, by group: the pop-up's Previous and Next stay inside the group. */
const GROUPS = [{ kind: 'Project', items: PROJECTS }, { kind: 'Programme', items: PROGRAMMES }, { kind: 'Concept', items: CONCEPTS }]
const groupOf = (it: Init) => GROUPS.find(g => g.items.includes(it))!
function Initiatives({ query, setQuery, open }: { query: string; setQuery: (v: string) => void; open: (it: Init) => void }) {
  const q = query.trim().toLowerCase()
  const [kind, setKind] = useState<Kind>('projects')
  const [topic, setTopic] = useTopic(k => { setQuery(''); setKind(k ?? 'projects') })
  const { items, text } = KINDS[kind]
  // a search looks through every project, programme and concept, whatever was chosen
  const list = q ? GROUPS.flatMap(g => g.items).filter(it => `${it.name} ${it.sub}`.toLowerCase().includes(q))
    : items.filter(it => topic === 'all' || it.cat === topic)
  return (
    <section className="fx-init all" id="initiatives" aria-labelledby="in-title">
      <div className="fx-init-in">
        <div className="fx-init-head reveal">
          <h2 id="in-title" className="fx-split fx-in"><Words t="Ways to create" /><em><Words t="change" start={3} /></em></h2>
          <p>{text}</p>
        </div>
        <div className="fx-init-body">
          <div className="fx-init-bar">
            <div className="fx-kinds" role="group" aria-label="Show projects or programmes">
              {(Object.keys(KINDS) as Kind[]).map(x => (
                <button key={x} type="button" className={!q && kind === x ? 'on' : ''} aria-pressed={!q && kind === x}
                  onClick={() => { setQuery(''); setKind(x); setTopic('all') }}>{KINDS[x].name}<small>{KINDS[x].items.length}</small></button>
              ))}
            </div>
            <TopicFilter items={items} value={q ? 'all' : topic} set={t => { setQuery(''); setTopic(t) }} label={`Filter ${kind} by topic`} />
          </div>
          {q && <p className="fx-found" role="status">{list.length ? `${list.length} result${list.length > 1 ? 's' : ''} for “${query.trim()}”` : `Nothing found for “${query.trim()}”.`} <button type="button" onClick={() => setQuery('')}>Show all</button></p>}
          <ul className="fx-track fx-in grid" data-kind={q ? 'search' : kind}>
            {list.map((it, k) => {
              const g = groupOf(it).items, n = String(g.indexOf(it) + 1).padStart(2, '0')
              return (
                <li key={it.name} id={g === CONCEPTS ? undefined : slug(it.name)} className={`fx-slant${it.photo ? '' : ' plain'}`} style={{ '--i': k % 5 } as CSSProperties}>
                  <div className="fx-slant-in">
                    {it.photo
                      ? <img className={it.crop ? 'crop' : undefined} src={img(it.photo)} alt="" loading="lazy" style={it.pos ? { objectPosition: it.pos } : undefined} />
                      : <span className="fx-slant-icon" aria-hidden="true"><I n={it.icon} size={64} stroke={1.3} /></span>}
                    <div className="fx-slant-txt">
                      <span className="no">{n}</span>
                      <h3>{it.name}</h3>
                      <p>{it.sub}</p>
                    </div>
                    <span className="fx-slant-more" aria-hidden="true"><I n="plus" size={20} stroke={2.2} /></span>
                    <button type="button" className="fx-slant-open" aria-haspopup="dialog" aria-label={`${it.name}: ${it.sub}. Read more`}
                      onClick={() => open(it)} />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* ---------------- the concepts: cards that stack up like folders as you scroll ----------------
   Each card sticks a little lower than the one before, so the name tab of every
   card already passed stays in view. The card underneath dims and sinks back a
   touch as the next one slides over it (--cover, 0 to 1). */
const PG_TONES = ['yellow', 'cream', 'dark', 'white', 'yellow', 'cream']
function Concepts({ open }: { open: (it: Init) => void }) {
  const ref = useRef<HTMLOListElement>(null)
  const [topic, setTopic] = useTopic()
  const list = CONCEPTS.filter(p => topic === 'all' || p.cat === topic)
  useEffect(() => {
    const ol = ref.current
    if (!ol || !canMove()) return
    const cards = [...ol.querySelectorAll<HTMLElement>('.fx-pg-card')]
    cards.forEach(c => c.style.removeProperty('--cover'))
    let raf = 0
    const tick = () => {
      raf = 0
      cards.forEach((c, i) => {
        const nx = cards[i + 1]
        if (!nx) return
        const a = c.getBoundingClientRect(), b = nx.getBoundingClientRect()
        const p = Math.max(0, Math.min(1, (a.bottom - b.top) / a.height))
        c.style.setProperty('--cover', p.toFixed(3))
      })
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [topic])
  return (
    <section className="fx-pg" id="programmes" aria-labelledby="pg-title" style={{ '--n': CONCEPTS.length } as CSSProperties}>
      <div className="fx-pg-head">
        <p className="fx-label light"><i aria-hidden="true" />Our concepts</p>
        <h2 id="pg-title" className="fx-split fx-in"><Words t="Concepts" /><em><Words t="anyone can join" start={1} /></em></h2>
        <p>Concepts that run all year round. Join one as a volunteer, support it as a donor, or bring it to your school, office or street.</p>
      </div>
      <TopicFilter items={CONCEPTS} value={topic} set={setTopic} label="Filter concepts by topic" />
      <ol className="fx-pg-list" ref={ref}>
        {list.map((p, k) => (
          <li key={p.name} id={slug(p.name)} className={`fx-pg-card ${PG_TONES[CONCEPTS.indexOf(p) % PG_TONES.length]}`} style={{ '--k': k } as CSSProperties}>
            <article className="fx-pg-in" aria-labelledby={`pg-${k}`}>
              <header className="fx-pg-tab">
                <span className="ic" aria-hidden="true"><I n={p.icon} size={20} stroke={1.8} /></span>
                <h3 id={`pg-${k}`}>{p.name}</h3>
                <span className="sub">{p.sub}</span>
              </header>
              <div className="fx-pg-body">
                <div className="fx-pg-txt">
                  <p className="big" aria-hidden="true">{p.name}</p>
                  <p className="desc">{INIT_DESC[p.name]}</p>
                  <div className="btns">
                    <button type="button" className="fx-dc-btn" aria-haspopup="dialog" onClick={() => open(p)}>
                      <span>Read more</span><I n="arrow" size={18} stroke={2.2} />
                    </button>
                    <a className="fx-dc-btn ghost" href={LINKS.volunteer}><span>Join in</span></a>
                  </div>
                </div>
                <figure className="fx-pg-ph">
                  {p.photo && <img className={p.crop ? 'crop' : undefined} src={img(p.photo)} alt="" loading="lazy" style={p.pos ? { objectPosition: p.pos } : undefined} />}
                </figure>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ---------------- founder ---------------- */
/* The founders, each with their signature written across the bottom of their photo.
   Which photo is which person was matched by eye against the old site's photos: check with the client. */
export const FOUNDERS = [
  { photo: 'founder-m-tirumala', name: 'M. Tirumala Rao', role: 'Founder', country: 'UK', pos: '50% 22%' },
  { photo: 'founder', name: 'M. Sri Hari Krishna', role: 'Founder & Chairman', country: 'India', pos: '50% 28%' },
  { photo: 'founder-m-chandrasekhar', name: 'M. Chandra Sekhar', role: 'Founder', country: 'Canada', pos: '50% 22%' },
]
const FD_EVERY = 4500
/* Change Makers: the people who carry the work forward. Their row keeps moving left and slides in behind the
   founders' photo. These three are stand-in photos from our own library until the client sends the real
   photos and names. */
export const CHANGE_MAKERS = [
  { photo: 'passport-volunteer', pos: '22% 35%', name: 'Volunteer', role: 'Vidya' },
  { photo: 'ankur', pos: '62% 30%', name: 'Volunteer', role: 'Ankur' },
  { photo: 'aashraya', pos: '70% 30%', name: 'Volunteer', role: 'Naari' },
]
const CM_COPIES = 4
function ChangeMakers() {
  const view = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const v = view.current, t = track.current
    if (!v || !t || !canMove()) return
    let x = 0, last = 0, lastY = 0, raf = 0, running = false, hover = false
    const tick = (now: number) => {
      const dt = Math.min(64, now - last); last = now
      const dy = Math.abs(window.scrollY - lastY); lastY = window.scrollY
      if (!hover) x += dt * 0.045 + Math.min(dy, 120) * 0.6 // a steady drift, faster while the page scrolls
      const w = (t.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0
      if (w > 0) x %= w
      t.style.transform = `translate3d(${-x}px,0,0)`
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; last = performance.now(); lastY = window.scrollY; raf = requestAnimationFrame(tick) }
      else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf) }
    })
    io.observe(v)
    const on = () => { hover = true }, off = () => { hover = false }
    v.addEventListener('pointerenter', on); v.addEventListener('pointerleave', off)
    return () => { io.disconnect(); cancelAnimationFrame(raf); v.removeEventListener('pointerenter', on); v.removeEventListener('pointerleave', off) }
  }, [])
  return (
    <div className="fx-cm">
      <p className="fx-label light" id="cm-title"><i aria-hidden="true" />Change Makers</p>
      <div className="fx-cm-view" ref={view}>
        <div className="fx-cm-track" ref={track}>
          {Array.from({ length: CM_COPIES }, (_, c) => (
            <ul key={c} className="fx-cm-grp" aria-labelledby={c === 0 ? 'cm-title' : undefined} aria-hidden={c > 0 || undefined}>
              {CHANGE_MAKERS.map((m) => (
                <li key={m.photo} className="fx-cm-card">
                  <div className="ph"><img src={img(m.photo)} alt={c === 0 ? `${m.name}, ${m.role}` : ''} loading="lazy" style={{ objectPosition: m.pos }} /></div>
                  <p><b>{m.name}</b><span>{m.role}</span></p>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  )
}
/** Change NGO's own initiatives, under the founders: name, logo file in public/images, width, height. */
const OWN: [string, string, number, number][] = [
  ['Give Hope', 'logo-givehope', 203, 134],
  ['NGO Navigator', 'logo-ngo-navigator', 640, 99],
  ['IndiaNGOs, NGO Directory', 'logo-india-ngos', 640, 134],
]
function Founder() {
  const [k, setK] = useState(0)
  const [hold, setHold] = useState(false)
  const [seen, setSeen] = useState(false)   // wait until the section is on screen, so the first founder is the one people meet first
  const show = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!show.current) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
    io.observe(show.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (hold || !seen || !canMove()) return
    const t = window.setTimeout(() => setK((v) => (v + 1) % FOUNDERS.length), FD_EVERY)
    return () => window.clearTimeout(t)
  }, [k, hold, seen])
  const f = FOUNDERS[k]
  return (
    <section className="fx-founder" id="founder" aria-labelledby="fd-title" data-par="">
      <div className="h2-wrap">
        <h2 id="fd-title" className="fx-sr">Our founders and Change Makers</h2>
        <div className="fx-fd-top">
          <LogoGlobe />
          <blockquote className="reveal">
            <p className="big fx-lit"><LitWords t="Change is not a single act," /> <em><LitWords t="but a collective journey." /></em></p>
          </blockquote>
        </div>
        <div className="fx-fd-stage">
          <div ref={show} className={`fx-fd-show${seen ? ' go' : ''}`} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
            onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
            <figure className="fx-founder-ph fx-in">
              <span className="frame" aria-hidden="true" />
              <div className="pic">
                {FOUNDERS.map((x, n) => (
                  <div key={x.name} className={`fx-fd-slide${n === k ? ' on' : ''}`} aria-hidden={n !== k}>
                    <img src={img(x.photo)} alt={`${x.name}, ${x.role} of Change NGO`} loading="lazy" style={{ objectPosition: x.pos }} />
                    <span className="fx-fd-sig" aria-hidden="true">{x.name}</span>
                  </div>
                ))}
              </div>
              <a className="fx-fd-meet" href={`${ABOUT_PAGE}#founders`}><span>Meet our founders</span></a>
              <div className="fx-fd-dots" role="group" aria-label="Choose a founder">
                {FOUNDERS.map((x, n) => (
                  <button key={x.name} type="button" className={n === k ? 'on' : ''} aria-pressed={n === k} aria-label={x.name}
                    onClick={() => setK(n)} style={{ '--t': `${FD_EVERY}ms` } as CSSProperties}><i /></button>
                ))}
              </div>
            </figure>
            <p className="who fx-fd-who" aria-live="polite"><b key={f.name}>{f.name}</b><span>{f.role} <em>{f.country}</em></span></p>
          </div>
          <ChangeMakers />
        </div>
        <div className="fx-own" id="our-initiatives">
          <h3>Our initiatives</h3>
          <ul>
            {OWN.map(([name, logo, w, h]) => (
              <li key={name}><img src={img(logo)} alt={name} width={w} height={h} /></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* ---------------- impact stories: a curved wall of photos that joins into one full-screen story ----------------
   The idea comes from the client's demo (a 3 × 9 curved wall with a person watching). Scrolling first joins
   the 27 photos into one full-screen picture, then steps through the stories one by one. Our own scroll
   code, no extra library. Below it, the gallery strip keeps moving. */
export const WALL_STORIES = [
  { tag: 'The WTR', photo: 'wtr-water', pos: '40% 45%', title: 'A water plant for Vijay Mary School for the Blind', line: 'Clean, safe drinking water for every student, every day.' },
  { tag: 'Life Saver', photo: 'hero-help', pos: '42% 50%', title: 'CPR training in schools', line: 'Students and teachers learning what to do when every second counts.' },
  { tag: 'Annapurna', photo: 'master-sai', pos: '38% 35%', title: 'Food distribution drive', line: 'Meals and groceries for the families who need them most.' },
  { tag: 'Haritha', photo: 'news-green-andhra', pos: '50% 50%', title: 'Green Andhra planting drive', line: 'Volunteers and officials planting native trees side by side.' },
  { tag: 'Arogya', photo: 'child-health', pos: '70% 40%', title: 'Health camps for children', line: 'Free check-ups for schoolchildren at village camps.' },
]
const GAL: [string, string, string?][] = [
  ['campaign-girl', 'A girl smiling behind a tree', '58% 40%'],
  ['suraksha', 'A woman, a girl, a grandmother and a policewoman embracing', '65% 40%'],
  ['child-health', 'A doctor checking a schoolgirl at a health camp', '70% 40%'],
  ['news-green-andhra', 'Volunteers and officials at a Haritha planting drive'],
  ['swachh-kids', 'School children picking up litter'],
  ['news-stem', 'A volunteer handing a saree to a woman'],
]
const W_COLS = 9, W_ROWS = 3, W_STEP = 23
/* Films from Change NGO's own YouTube channel (@changengo). Each wall tile shows a
   still from one of them; click it and the film plays. `short` films are upright. */
export type Film = { id: string; title: string; short?: boolean }
export const FILMS: Film[] = [
  { id: 'Ia77hx2fh2M', title: 'Reaching families on the street' },
  { id: '4TuijrXfZxk', title: 'Medical camp and fruit distribution in the district jail, Vijayawada' },
  { id: 'MSV8nWd_4pM', title: 'Help for mothers and children' },
  { id: 'e9PklvOQtDg', title: 'Medical camp in the district jail, with Apple International Dental' },
  { id: 'zTH8zkndvik', title: 'Food and essentials for families in need' },
  { id: 'iDD4IessTcg', title: '“Everyone thinks of changing the world, but no one thinks of changing himself.”' },
  { id: 'K6-sGI6IJmc', title: 'Meeting people where they live' },
  { id: 'w1rQ8IBIM8U', title: 'Health check-ups in the district jail' },
  { id: 'SQW9IdHO1r0', title: 'Care for elders on the roadside' },
  { id: 'RAQbkAHBZJw', title: 'Food distribution in Ongole', short: true },
  { id: 'KKkdvpxSnYw', title: 'Medical camp in the district jail, Vijayawada' },
  { id: 'DmAoedioGTc', title: 'Change NGO in the field', short: true },
]
const FRAMES = ['mqdefault', 'mq2', 'mq1']   // YouTube's cover still, then frames from the middle and the start
const ytStill = (id: string, f = 'mqdefault') => `https://i.ytimg.com/vi/${id}/${f}.jpg`
const TILES = Array.from({ length: W_COLS * W_ROWS }, (_, k) => {
  const r = Math.floor(k / W_COLS) - 1, c = (k % W_COLS) - 4
  // neighbours (left/right and above/below) always show different films
  return { r, c, film: FILMS[(k * 7) % FILMS.length], frame: FRAMES[Math.floor(k / FILMS.length) % FRAMES.length] }
})
const MERGE_END = 0.16
const WALL_PACE = 0.13   // how fast the wall turns on its own, in tiles per second
/** Keeps a column on the wall: one that leaves on the left comes back on the right, out of view. */
const wrapCol = (c: number) => ((((c + W_COLS / 2) % W_COLS) + W_COLS) % W_COLS) - W_COLS / 2
function ImpactWall({ watch, play }: { watch: () => void; play: (f: Film) => void }) {
  const sec = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(-1)       // -1: the wall; 0…: the story on screen
  const [flip, setFlip] = useState(-1)     // the frame turned over to show its film's name, if any
  const still = useRef(false)              // a frame is turned over: hold the wall so it can be read
  still.current = flip >= 0
  useEffect(() => { if (idx >= 0) setFlip(-1) }, [idx])
  useEffect(() => {
    const el = sec.current, tr = track.current
    if (!el || !tr) return
    let raf = 0, last = -2
    // the wall turns slowly by itself; as the scroll joins the tiles, it settles on a whole number of columns
    const tiles = [...el.querySelectorAll<HTMLElement>('.fx-wall-cyl .t')]
    let turn = 0, flat = 0, spin = 0, pace = 0, then = 0, seen = false, hover = false
    let held = false, slid = false, x0 = 0, xt = 0, per = 1   // sliding the wall by hand
    const place = () => {
      const whole = Math.round(turn), at = turn + (whole - turn) * flat
      tiles.forEach((t, k) => {
        const c = wrapCol(TILES[k].c - at)
        t.style.setProperty('--a', `${(c * W_STEP).toFixed(3)}deg`)
        if (!flat) return   // only the angle matters while the wall is turning
        t.style.setProperty('--c', c.toFixed(4))
        t.style.setProperty('--cs', String(wrapCol(TILES[k].c - whole) + 4))   // its piece of the joined picture
      })
    }
    const step = (now: number) => {
      spin = 0
      if (!seen || flat > 0) { then = 0; pace = 0; return }
      const dt = then ? Math.min(0.05, (now - then) / 1000) : 0
      then = now
      const want = still.current || el.querySelector('.fx-wall-cyl :focus-visible') ? 0 : hover ? WALL_PACE * 0.3 : WALL_PACE
      if (!held) {
        pace += (want - pace) * Math.min(1, dt * (Math.abs(pace) > 0.3 ? 2.2 : 4))   // a flick runs on a little, then slows
        turn = (turn + pace * dt) % W_COLS
        if (Math.abs(pace) > 0.0005) place()
      }
      spin = requestAnimationFrame(step)
    }
    const go = () => { if (!spin && seen && flat === 0 && canMove()) spin = requestAnimationFrame(step) }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go() })
    io.observe(tr)
    const cyl = el.querySelector('.fx-wall-cyl')!
    const view = el.querySelector('.fx-wall-view')!   // the whole wall, with the gaps between the pictures
    const over = (e: Event) => { hover = (e as PointerEvent).pointerType === 'mouse' }, out = () => { hover = false }
    cyl.addEventListener('pointerover', over)
    cyl.addEventListener('pointerout', out)
    // swipe or drag the pictures sideways and the wall follows; up and down still scrolls the page
    const down = (ev: Event) => {
      const e = ev as PointerEvent
      slid = false
      if (flat > 0 || !e.isPrimary || e.button) return
      const mid = tiles.filter((_, k) => TILES[k].r === 0).map(t => t.getBoundingClientRect()).map(b => b.left + b.width / 2)
        .sort((a, b) => Math.abs(a - window.innerWidth / 2) - Math.abs(b - window.innerWidth / 2))
      per = Math.max(60, Math.abs(mid[0] - mid[1]))   // how many pixels make one card
      held = true; x0 = e.clientX; xt = e.timeStamp
    }
    const move = (ev: Event) => {
      if (!held) return
      const e = ev as PointerEvent, dx = e.clientX - x0
      if (!slid) {
        if (Math.abs(dx) < 7) return
        slid = true
        view.setPointerCapture(e.pointerId)
      }
      const by = -dx / per, dt = Math.max(1, e.timeStamp - xt) / 1000
      turn = (turn + by) % W_COLS
      pace = pace * 0.6 + Math.max(-5, Math.min(5, by / dt)) * 0.4
      x0 = e.clientX; xt = e.timeStamp
      place()
    }
    const up = (ev: Event) => {
      if (held && slid && ev.timeStamp - xt > 90) pace = 0   // stopped before letting go: no flick
      held = false
    }
    const noClick = (e: Event) => { if (slid && (e as MouseEvent).detail) { e.stopPropagation(); e.preventDefault(); slid = false } }
    const noDrag = (e: Event) => e.preventDefault()
    view.addEventListener('pointerdown', down)
    view.addEventListener('pointermove', move)
    view.addEventListener('pointerup', up)
    view.addEventListener('pointercancel', up)
    window.addEventListener('pointerup', up)
    view.addEventListener('click', noClick, true)
    view.addEventListener('dragstart', noDrag)
    const on = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const room = tr.offsetHeight - window.innerHeight
        const p = Math.min(1, Math.max(0, -tr.getBoundingClientRect().top / Math.max(1, room)))
        const m0 = Math.min(1, p / MERGE_END)
        const m = m0 < 0.5 ? 2 * m0 * m0 : 1 - Math.pow(-2 * m0 + 2, 2) / 2      // ease in and out
        el.style.setProperty('--merge', m.toFixed(4))
        el.style.setProperty('--inv', (1 - m).toFixed(4))
        el.style.setProperty('--zi', Math.pow(1 - m, 2.4).toFixed(4))   // the depth flattens faster, so the wall keeps its width
        el.style.setProperty('--p', p.toFixed(4))
        const f = 1 - Math.pow(1 - m, 2.4)
        if (f !== flat) { flat = f; el.toggleAttribute('data-join', f > 0); place(); go() }
        const k = p < MERGE_END + 0.01 ? -1 : Math.min(WALL_STORIES.length - 1, Math.floor(((p - MERGE_END) / (1 - MERGE_END)) * WALL_STORIES.length))
        if (k !== last) { last = k; setIdx(k) }
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf)
      io.disconnect(); cancelAnimationFrame(spin)
      cyl.removeEventListener('pointerover', over); cyl.removeEventListener('pointerout', out)
      view.removeEventListener('pointerdown', down); view.removeEventListener('pointermove', move)
      view.removeEventListener('pointerup', up); view.removeEventListener('pointercancel', up); window.removeEventListener('pointerup', up)
      view.removeEventListener('click', noClick, true); view.removeEventListener('dragstart', noDrag)
    }
  }, [])
  const st = idx >= 0 ? WALL_STORIES[idx] : null
  const first = WALL_STORIES[0]
  return (
    <section ref={sec} className={`fx-wall${idx >= 0 ? ' merged' : ''}`} id="stories" aria-labelledby="wl-title"
      style={{ '--first': `url(${img(first.photo)})`, '--first-pos': first.pos, '--len': 1.9 + WALL_STORIES.length * 0.7 } as CSSProperties}>
      <div ref={track} className="fx-wall-track">
        <div className="fx-wall-pin">
          <div className="fx-wall-floor" aria-hidden="true" />
          <div className="fx-wall-view">
            <div className="fx-wall-cyl">
              {TILES.map((t, k) => {
                const on = flip === k
                return (
                  <div key={`${t.r}${t.c}`} className={`t${on ? ' flip' : ''}`}
                    style={{ '--r': t.r, '--c': t.c, '--a': `${t.c * W_STEP}deg`, '--cs': t.c + 4, '--rs': t.r + 1 } as CSSProperties}>
                    {/* click a frame and it turns over: the back names the film and plays it */}
                    <div className="fc">
                      <button type="button" className="fr" data-cursor="Flip" tabIndex={idx >= 0 || on ? -1 : undefined}
                        aria-label={`Turn over: ${t.film.title}`} aria-expanded={on} onClick={() => setFlip(k)}>
                        <img src={ytStill(t.film.id, t.frame)} alt="" loading="lazy" />
                        <span className="pl" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5.5v13l11-6.5Z" fill="currentColor" /></svg></span>
                      </button>
                      <div className="bk" aria-hidden={!on} onClick={() => setFlip(-1)}>
                        <span className="bk-l">Film {String((FILMS.indexOf(t.film) + 1)).padStart(2, '0')}</span>
                        <b>{t.film.title}</b>
                        <span className="bk-row">
                          <button type="button" className="bk-play" data-cursor="Play" tabIndex={on ? 0 : -1}
                            onClick={e => { e.stopPropagation(); play(t.film) }}>
                            <span className="disc"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor" /></svg></span>Play film
                          </button>
                          <button type="button" className="bk-x" tabIndex={on ? 0 : -1} aria-label="Turn the frame back"
                            onClick={e => { e.stopPropagation(); setFlip(-1) }}>
                            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                          </button>
                        </span>
                      </div>
                    </div>
                    <span className="sl" />
                  </div>
                )
              })}
            </div>
          </div>
          <div className={`fx-wall-full${idx >= 0 ? ' on' : ''}`} aria-hidden="true">
            {WALL_STORIES.map((w, k) => <img key={w.photo} className={k === idx ? 'on' : undefined} src={img(w.photo)} alt="" loading="lazy" style={{ objectPosition: w.pos }} />)}
          </div>
          <div className="fx-wall-shade" aria-hidden="true" />
          <div className="fx-wall-viewer" aria-hidden="true"><img src={img('wall-viewer')} alt="" /></div>
          <div className="h2-wrap fx-wall-ui">
            <div className="fx-wall-cap" key={idx} aria-hidden="true">
              <p className="fx-label light"><i />{st ? `${st.tag} · ${String(idx + 1).padStart(2, '0')} / ${String(WALL_STORIES.length).padStart(2, '0')}` : 'Impact stories'}</p>
              <h3>{st ? st.title : 'Stories from the field'}</h3>
              <p>{st ? st.line : 'Slide the pictures sideways, tap one to see its film, or scroll for the stories.'}</p>
            </div>
            <h2 id="wl-title" className="fx-sr">Impact stories</h2>
            <ul className="fx-sr">{WALL_STORIES.map(w => <li key={w.title}>{w.tag}: {w.title}. {w.line}</li>)}</ul>
            <div className="fx-wall-side">
              <ol className="fx-wall-dots" aria-hidden="true">{WALL_STORIES.map((w, k) => <li key={w.title} className={k === idx ? 'on' : undefined} />)}</ol>
              <div className="fx-wall-btns">
                {STORY_VIDEO && <button type="button" className="fx-wall-btn" onClick={watch}><span className="disc"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor" /></svg></span>Watch our story</button>}
                <a className="fx-dc-btn" href="#donate"><span>Support a cause</span><I n="arrow" size={18} stroke={2.2} /></a>
              </div>
            </div>
            <span className="fx-wall-cue" aria-hidden="true">Scroll<i /></span>
          </div>
        </div>
      </div>
      <div className="fx-gal" id="gallery" aria-label="Gallery">
        <ul>
          {[0, 1].map(copy => GAL.map(([p, alt, pos]) => (
            <li key={`${copy}-${p}`} className={`fx-gal-item${copy ? ' dup' : ''}`} aria-hidden={copy ? true : undefined}>
              <img src={img(p)} alt={copy ? '' : alt} loading="lazy" style={pos ? { objectPosition: pos } : undefined} />
            </li>
          )))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- Instagram: reel cards that play our own films ---------------- */
const INSTA = SOCIAL.find(s => s[0] === 'Instagram')!
const REELS = [
  { v: STORY_VIDEO, poster: img('reel-our-story'), cap: 'Our story' },
  { v: '/video/hero-community.mp4', poster: img('hero-community-first'), cap: 'Learning together' },
  { v: '/video/hero-faces.mp4', poster: img('hero-faces-first'), cap: 'Faces of change' },
  { v: '/video/hero-handshake.mp4', poster: img('reel-handshake'), cap: 'Hand in hand' },
]
function Reels() {
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const ul = list.current
    if (!ul || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target as HTMLVideoElement
      if (e.isIntersecting) v.play().catch(() => { /* the browser may block it; the poster stays */ }); else v.pause()
    }), { threshold: 0.55 })
    ul.querySelectorAll('video').forEach(v => io.observe(v))
    return () => io.disconnect()
  }, [])
  return (
    <section className="fx-reels" id="instagram" aria-labelledby="rl-title">
      <div className="h2-wrap fx-reels-in">
        <div className="fx-reels-head">
          <p className="fx-label"><i aria-hidden="true" />Follow along</p>
          <h2 id="rl-title" className="fx-split fx-in"><Words t="Follow the change" /><em><Words t="on Instagram" start={3} /></em></h2>
          <p className="handle"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">{INSTA[2]}</svg>@indiachangengo</p>
          <a className="fx-dc-btn" data-magnet="" href={INSTA[1]} target="_blank" rel="noopener noreferrer"><span>Follow us</span><I n="arrow" size={18} stroke={2.2} /></a>
        </div>
        <ul ref={list} className="fx-reels-list fx-in">
          {REELS.map((r, k) => (
            <li key={r.cap} style={{ '--i': k } as CSSProperties}>
              <a className="fx-reel" href={INSTA[1]} target="_blank" rel="noopener noreferrer" aria-label={`${r.cap}: watch on Instagram`}>
                <video src={r.v} poster={r.poster} muted loop playsInline preload="none" aria-hidden="true" />
                <span className="top" aria-hidden="true"><span className="av"><img src="/images/logo.webp" alt="" /></span>indiachangengo</span>
                <span className="side" aria-hidden="true"><I n="heart" size={24} stroke={2} /><I n="chat" size={24} stroke={2} /><I n="arrow" size={24} stroke={2} /></span>
                <span className="cap" aria-hidden="true"><b>{r.cap}</b>#changengo #vijayawada</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- YouTube: our films and Shorts, with a big player and the list beside it ----------------
   Uses FILMS (the same list as the impact wall): add a video's id (from youtube.com/watch?v=… or
   youtube.com/shorts/…) and its title there, with `short: true` for a Short. Nothing loads from
   YouTube until a film is played. */
const YT = SOCIAL.find(s => s[0] === 'YouTube')!
const YT_TABS = ['All', 'Videos', 'Shorts'] as const
const ytThumb = (f: Film) => `https://i.ytimg.com/vi/${f.id}/${f.short ? 'oardefault' : 'mqdefault'}.jpg`
function YouTube() {
  const [tab, setTab] = useState<(typeof YT_TABS)[number]>('All')
  const [cur, setCur] = useState<Film>(FILMS[0])
  const [play, setPlay] = useState(false)
  const list = FILMS.filter(f => tab === 'All' || (tab === 'Shorts' ? f.short : !f.short))
  const pick = (f: Film) => { setCur(f); setPlay(true) }
  return (
    <section className="fx-yt" id="youtube" aria-labelledby="yt-title">
      <div className="h2-wrap">
        <div className="fx-yt-head">
          <div>
            <p className="fx-label light"><i aria-hidden="true" />On YouTube</p>
            <h2 id="yt-title" className="fx-split fx-in"><Words t="Watch the" /><em><Words t="change" start={2} /></em></h2>
          </div>
          <div className="fx-yt-side">
            <div className="fx-yt-tabs" role="group" aria-label="Show">
              {YT_TABS.map(t => <button key={t} type="button" className={tab === t ? 'on' : ''} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
            </div>
            <a className="fx-yt-sub" href={YT[1]} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">{YT[2]}</svg>Subscribe · @changengo
            </a>
          </div>
        </div>
        <div className="fx-yt-in">
          <div className={`fx-yt-stage${cur.short ? ' short' : ''}`}>
            {play ? (
              <iframe key={cur.id} src={`https://www.youtube-nocookie.com/embed/${cur.id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
                title={cur.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            ) : (
              <button type="button" className="fx-yt-poster" data-cursor="Play" onClick={() => setPlay(true)} aria-label={`Play: ${cur.title}`}>
                <img src={`https://i.ytimg.com/vi/${cur.id}/hqdefault.jpg`} alt="" loading="lazy" />
                <span className="disc" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M8 5.5v13l11-6.5Z" fill="currentColor" /></svg></span>
                <span className="cap" aria-hidden="true"><small>{cur.short ? 'Short' : 'Film'}</small>{cur.title}</span>
              </button>
            )}
          </div>
          <ol className="fx-yt-list">
            {list.map(f => (
              <li key={f.id}>
                <button type="button" className={`fx-yt-item${f.id === cur.id ? ' on' : ''}`} aria-current={f.id === cur.id ? 'true' : undefined} onClick={() => pick(f)}>
                  <span className="th"><img src={ytThumb(f)} alt="" loading="lazy" />{f.short && <em>Short</em>}</span>
                  <span className="tt">{f.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ---------------- give hope ---------------- */
function GiveHope() {
  return (
    <section className="fx-cta fx-in" id="give-hope" aria-labelledby="gh-title">
      <figure className="fx-cta-ph" data-par=""><img src={img('campaign-girl')} alt="A girl smiling behind a tree" loading="lazy" /></figure>
      <div className="fx-cta-panel">
        <div className="fx-cta-in reveal">
          <p className="fx-label light"><i aria-hidden="true" />Give Hope · a crowdfunding platform by Change NGO</p>
          <h2 id="gh-title" className="fx-split fx-in"><Words t="The next chapter starts with us." /></h2>
          <p className="fx-cta-line">Support real people. Real needs. Real change.</p>
          <div className="fx-cta-btns">
            <a className="fx-btn white" data-magnet="" href={GIVEHOPE_URL || '#donate'} {...ext(GIVEHOPE_URL)} onClick={e => { if (!GIVEHOPE_URL) { e.preventDefault(); openDonate() } }}>Donate on Give Hope <I n="arrow" size={20} stroke={2.2} /></a>
            <a className="fx-btn ghost" data-magnet="" href={LINKS.volunteer}>Volunteer with us</a>
          </div>
          <p className="fx-80g light"><I n="badge" size={18} stroke={2} />{TAX_LINE}</p>
        </div>
      </div>
    </section>
  )
}

/* ---------------- news: a newspaper's front page, the latest story in the middle; each opens to read in full ----------------
   The articles from Change NGO's own news page. Newest first; add a story at the top of NEWS. */
export type News = { date: string; tag: string; title: string; photo: string; pos?: string; text: string[] }
export const NEWS: News[] = [
  { date: '2026-10-23', tag: 'Education', title: 'Empowering rural girls through STEM education in 2026', photo: 'news-photo-education', pos: '50% 42%', text: [
    'Bridging the digital divide in rural schools requires more than just hardware. It requires inspiring young girls to embrace STEM subjects with curiosity and confidence. In our recent initiative across 15 government schools, over 800 girl students participated in hands-on robotics and coding bootcamps.'] },
  { date: '2026-10-23', tag: 'Health', title: 'Grassroots healthcare: bringing diagnostic care to doorsteps', photo: 'news-photo-health', pos: '45% 30%', text: [
    'Preventative health checkups save lives. Our mobile medical vans equipped with digital ECG, blood analysis, and telemedicine support visited over 40 remote hamlets this quarter, screening over 3,200 senior citizens and pregnant women.'] },
  { date: '2026-10-23', tag: 'Environment', title: 'Green Andhra campaign: planting 10,000 native trees', photo: 'news-photo-trees', pos: '60% 60%', text: [
    'Environmental sustainability is deeply tied to community well-being. Our Haritha project volunteers joined hands with local village panchayats to plant over 10,000 fruit-bearing and shade trees along canals and school perimeters.'] },
  { date: '2026-08-20', tag: 'Report', title: 'Annual Status of Education Report', photo: 'news-photo-classroom', pos: '60% 60%', text: [
    'ASER is an annual source of data on children’s learning outcomes for India, and is often credited with changing the focus of discussions on education from inputs to outcomes. The ASER model has been adapted for use by organisations in 14 other countries across three continents. These organisations came together organically to form the People’s Action for Learning (PAL) Network, with a secretariat housed in Nairobi.',
    'In addition, ASER Centre implements large- and small-scale research studies addressing a variety of domains. Conducted in collaboration with institutions such as UNICEF, the World Bank, the MacArthur Foundation, the University of Cambridge, Ambedkar University Delhi, and others, these studies seek to generate evidence that is actionable by both policy makers and practitioners.'] },
]
export const newsDate = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
function NewsSection() {
  const [k, setK] = useState<number | null>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (k !== null && !d.open) { document.querySelector('.fx-cursor')?.classList.remove('on'); d.showModal() }
    if (k === null && d.open) d.close()
  }, [k])
  const n = k !== null ? NEWS[k] : null
  return (
    <section className="fx-news" id="news" aria-labelledby="nw-title">
      <div className="h2-wrap">
        <div className="fx-paper">
          <header className="fx-mast">
            <h2 id="nw-title">Latest news</h2>
            <p><span>Vijayawada, Andhra Pradesh</span><span>Stories and updates from our work</span><time dateTime={NEWS[0].date}>{newsDate(NEWS[0].date)}</time></p>
          </header>
          <ol className="fx-news-cols">
            {NEWS.map((it, i) => (
              <li key={it.title}>
                <button type="button" className="fx-news-item" onClick={() => setK(i)} aria-haspopup="dialog" data-cursor="Read">
                  <span className="meta"><b>{it.tag}</b><time dateTime={it.date}>{newsDate(it.date)}</time></span>
                  <strong>{it.title}</strong>
                  <span className="ph" aria-hidden="true"><img src={img(it.photo)} alt="" loading="lazy" style={it.pos ? { objectPosition: it.pos } : undefined} /></span>
                  <span className="ex">{it.text[0]}</span>
                  <span className="more">Read and share <I n="arrow" size={16} stroke={2.4} /></span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <dialog ref={dlg} className="fx-news-read" aria-labelledby="nw-read-title" onClose={() => setK(null)}
        onClick={e => { if (e.target === dlg.current) setK(null) }}>
        {n && (
          <article className="in">
            <button type="button" className="x" aria-label="Close" onClick={() => setK(null)}><I n="close" size={22} stroke={2} /></button>
            <figure><img src={img(n.photo)} alt="" style={n.pos ? { objectPosition: n.pos } : undefined} /></figure>
            <div className="tx">
              <p className="meta"><span>{n.tag}</span><time dateTime={n.date}>{newsDate(n.date)}</time></p>
              <h3 id="nw-read-title">{n.title}</h3>
              {n.text.map(t => <p key={t.slice(0, 24)}>{t}</p>)}
              <PhotoBy name={n.photo} />
              <div className="act">
                <a className="fx-dc-btn" href={`https://wa.me/?text=${encodeURIComponent(`${n.title} – Change NGO`)}`} target="_blank" rel="noopener noreferrer"><span>Share on WhatsApp</span><I n="arrow" size={18} stroke={2.2} /></a>
                <nav aria-label="More stories">
                  <button type="button" aria-label="Previous story" onClick={() => setK((k! + NEWS.length - 1) % NEWS.length)}><I n="left" size={20} stroke={2.2} /></button>
                  <span>{k! + 1} / {NEWS.length}</span>
                  <button type="button" aria-label="Next story" onClick={() => setK((k! + 1) % NEWS.length)}><I n="right" size={20} stroke={2.2} /></button>
                </nav>
              </div>
            </div>
          </article>
        )}
      </dialog>
    </section>
  )
}

/* ---------------- donation cards: causes you can give to today, in a row that moves slowly by itself ---------------- */
const CAUSE_TAGS = ['All', ...new Set(CAUSES.map(c => c.tag))]
function Causes() {
  const [tag, setTag] = useState('All')
  const all = tag === 'All'
  const list = all ? CAUSES : CAUSES.filter(c => c.tag === tag)
  const row = useDrift<HTMLUListElement>(CAUSES.length, all)
  return (
    <section className="fx-causes" id="donate" aria-labelledby="ca-title">
      <div className="h2-wrap">
        <div className="fx-causes-head">
          <div>
            <p className="fx-label"><i aria-hidden="true" />Help &amp; donate</p>
            <h2 id="ca-title" className="fx-split fx-in"><Words t="Find a cause." /><em><Words t="Change a life." start={3} /></em></h2>
          </div>
          <div className="fx-causes-side">
            <p className="fx-causes-lede">Pick a need that speaks to you. Every gift goes straight to the people and programmes behind it.</p>
            <div className={`fx-causes-nav${all ? '' : ' off'}`}>
              <button type="button" aria-label="Previous cause" disabled={!all} onClick={() => row.go(-1)}><I n="left" size={20} stroke={2.2} /></button>
              <button type="button" aria-label={row.paused ? 'Start the moving cards' : 'Stop the moving cards'} disabled={!all} onClick={row.toggle}>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d={row.paused ? 'M8 5.5v13l11-6.5Z' : 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'} fill="currentColor" /></svg>
              </button>
              <button type="button" aria-label="Next cause" disabled={!all} onClick={() => row.go(1)}><I n="right" size={20} stroke={2.2} /></button>
            </div>
          </div>
        </div>
        <div className="fx-topics" role="group" aria-label="Filter the causes by topic">
          {CAUSE_TAGS.map(t => (
            <button key={t} type="button" className={tag === t ? 'on' : ''} aria-pressed={tag === t} onClick={() => setTag(t)}>
              {t}<small>{t === 'All' ? CAUSES.length : CAUSES.filter(c => c.tag === t).length}</small>
            </button>
          ))}
        </div>
      </div>
      <ul ref={row.ref} className="fx-causes-grid fx-in" data-still={all ? undefined : ''}>
        {Array.from({ length: all ? COPIES : 1 }, () => list).flat().map((c, n) => {
          // the second set is the real one (the row starts there); the others only look the same
          const k = n % list.length, set = Math.floor(n / list.length), copy = all && set !== 1
          const pct = Math.round((c.raised / c.goal) * 100)
          return (
            <li key={`${tag}-${set}-${c.id}`} className="fx-dc" aria-hidden={copy || undefined} style={{ '--i': k, '--pct': `${pct}%` } as CSSProperties}>
              <div className="im">
                <img src={img(c.photo)} alt="" loading="lazy" style={c.pos ? { objectPosition: c.pos } : undefined} />
                <span className="tag"><I n={c.icon} size={15} stroke={2.2} />{c.tag}</span>
              </div>
              <div className="bd">
                <h3><span>{c.title}</span></h3>
                <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${pct}% funded`}>
                  <i /><b>{pct}%</b>
                </div>
                <p className="nums">
                  <span><small>Raised</small><b>{copy ? inr(c.raised) : <>₹<Counter to={c.raised} /></>}</b></span>
                  <span><small>Goal</small><b>{inr(c.goal)}</b></span>
                </p>
                <div className="act">
                  <a className="fx-dc-btn" data-magnet="" href={GIVEHOPE_URL || '#donate'} {...ext(GIVEHOPE_URL)} aria-label={`Donate: ${c.title}`} tabIndex={copy ? -1 : undefined}
                    onClick={e => { if (!GIVEHOPE_URL) { e.preventDefault(); openDonate(c.title) } }}>
                    <span>Donate now</span><I n="arrow" size={18} stroke={2.2} />
                  </a>
                  <button type="button" className="fx-dc-share" aria-haspopup="dialog" aria-label={`Share: ${c.title}`} title="Share" tabIndex={copy ? -1 : undefined} onClick={() => openShare(c)}><I n="share" size={19} stroke={2} /></button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <div className="h2-wrap">
        <p className="fx-80g"><I n="badge" size={18} stroke={2} />{TAX_LINE}</p>
      </div>
    </section>
  )
}

/* ---------------- one initiative, opened from its card ---------------- */
function InitModal({ it, setIt }: { it: Init | null; setIt: (it: Init | null) => void }) {
  const { items, kind } = it ? groupOf(it) : GROUPS[0]
  const k = it ? items.indexOf(it) : null
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (k !== null && !d.open) d.showModal()
    if (k === null && d.open) d.close()
  }, [k])
  const go = (d: number) => { if (k !== null) setIt(items[(k + d + items.length) % items.length]) }
  const shut = () => dlg.current?.close()
  const n = k === null ? '' : String(k + 1).padStart(2, '0')
  const cat = it ? CATS.find(c => c[0] === it.cat)?.[1] : ''
  const prev = k === null ? null : items[(k - 1 + items.length) % items.length]
  const next = k === null ? null : items[(k + 1) % items.length]
  return (
    <dialog ref={dlg} className="fx-im" aria-labelledby="im-title" onClose={() => setIt(null)}
      onClick={e => { if (e.target === e.currentTarget) shut() }}
      onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}>
      {it && (
        <div className="fx-im-in" key={it.name}>
          <button type="button" className="fx-im-x" onClick={shut} aria-label="Close"><I n="close" size={24} stroke={2} /></button>
          <figure className={`fx-im-ph${it.photo ? '' : ' plain'}`}>
            {it.photo
              ? <img className={it.crop ? 'crop' : undefined} src={img(it.photo)} alt="" style={it.pos ? { objectPosition: it.pos } : undefined} />
              : <span className="fx-slant-icon" aria-hidden="true"><I n={it.icon} size={96} stroke={1.2} /></span>}
            <span className="no" aria-hidden="true">{n}</span>
          </figure>
          <div className="fx-im-bd">
            <p className="fx-label"><i aria-hidden="true" />{kind} · {cat} · {n} / {items.length}</p>
            <h2 id="im-title">{it.name}</h2>
            <p className="sub">{it.sub}</p>
            <p className="desc">{INIT_DESC[it.name]}</p>
            <div className="btns">
              {it.soon
                ? <a className="fx-dc-btn" href={mail(`Please tell me about ${it.name}`)}><span>Ask us about {it.name}</span><I n="arrow" size={18} stroke={2.2} /></a>
                : <a className="fx-dc-btn" href={GIVEHOPE_URL || '#donate'} {...ext(GIVEHOPE_URL)}
                  onClick={GIVEHOPE_URL ? undefined : e => { e.preventDefault(); shut(); openDonate(it.name) }}>
                  <span>Donate to {it.name}</span><I n="arrow" size={18} stroke={2.2} />
                </a>}
              <a className="fx-dc-btn ghost" href={LINKS.volunteer}><span>Volunteer</span></a>
            </div>
            {!it.soon && <p className="fx-80g"><I n="badge" size={18} stroke={2} />{TAX_LINE}</p>}
            <div className="fx-im-nav">
              <button type="button" onClick={() => go(-1)}><I n="left" size={18} stroke={2.2} /><span><small>Previous</small>{prev?.name}</span></button>
              <button type="button" onClick={() => go(1)}><span><small>Next</small>{next?.name}</span><I n="right" size={18} stroke={2.2} /></button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}

/* ---------------- WhatsApp: chat with the team ---------------- */
export function WhatsApp() {
  return (
    <a className="fx-wa" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(WA_TEXT)}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
      <I n="whatsapp" size={28} stroke={1.8} /><span>Chat with us</span>
    </a>
  )
}

/* ---------------- footer ---------------- */
const QUICK: [string, string][] = [['About us', ABOUT_PAGE], ['Leadership & people', PAGE.people], ['Partners', PAGE.partners], ['Transparency', PAGE.transparency], ['Stories', '#stories'], ['Photo gallery', PAGE.gallery], ['Press & media', PAGE.press], ['Inspiration', '#inspiration'], ['District teams', '#districts']]
const INVOLVED: [string, string][] = [['Ways to give', PAGE.give], ['Ways to help', PAGE.involved], ['Volunteer with us', LINKS.volunteer], ['Partner with us (CSR)', LINKS.partner], ['Nominate a hero', LINKS.nominate]]
/** The footer's lists, the same groups as "Our work" in the menu: the heading, its class, where the heading goes,
    and every name with its link (a click goes to its card). */
export const FOOT_WORK: [string, string, string, [string, string][]][] = [
  ['Projects', 'projects', '#all-projects', PROJECTS.map(toItem)],
  ['Programmes', 'progs', '#all-programmes', PROGRAMMES.map(toItem)],
  ['Concepts', 'concepts', '#programmes', CONCEPTS.map(toItem)],
  ['Our initiatives', 'ours', '#our-initiatives', OUR_OWN],
]
export function Footer({ base = '' }: { base?: string }) {
  return (
    <footer className="fx-foot site-foot" id="contact">
      <div className="h2-wrap">
        <div className="fx-foot-cta">
          <p className="fx-foot-big fx-split fx-in"><Words t="A small step" /><em><Words t="changes lots of lives." start={3} /></em></p>
          <div className="fx-foot-marks">
            <figure className="map">
              <img src={img('world-map')} alt="Map of the world" width={994} height={534} loading="lazy" />
              <figcaption>Charity is Everywhere</figcaption>
            </figure>
            <img className="shield" src={img('ngo-navigator-diamond-shield')} alt="NGO Navigator shield: Diamond verified NGO" width={470} height={480} loading="lazy" />
            <figure className="cert">
              <img src={img('ngn-diamond-certificate')} alt="A sample of the NGO Navigator Diamond certificate" width={400} height={565} loading="lazy" />
              <figcaption>Sample certificate</figcaption>
            </figure>
          </div>
          <div className="fx-foot-btns">
            <a className="fx-dc-btn" data-magnet="" href={at(base, '#donate')} onClick={e => { e.preventDefault(); openDonate() }}><span>Donate now</span><I n="donate" size={22} stroke={1.9} /></a>
            <a className="fx-dc-btn ghost" data-magnet="" href={LINKS.volunteer}><span>Volunteer</span><I n="arrow" size={18} stroke={2.2} /></a>
          </div>
        </div>
        <div className="fx-foot-grid">
          <figure className="fx-foot-own">
            <LogoGlobe foot />
            <figcaption>Reg. No. 54/2023 BK4</figcaption>
          </figure>
          {FOOT_WORK.map(([title, cls, all, items]) => (
            <nav key={title} className={`fx-foot-work ${cls}`} aria-label={title}>
              <h2><a href={at(base, all)} onClick={e => { if (!base && goToCard(all)) e.preventDefault() }}>{title}</a></h2>
              <ul>{items.map(([name, h]) => (
                <li key={name}><a href={at(base, h)} onClick={e => { if (!base && goToCard(h)) e.preventDefault() }}>{name}</a></li>
              ))}</ul>
            </nav>
          ))}
          <nav className="fx-foot-more" aria-label="Explore">
            <h2>Explore</h2>
            <ul>{QUICK.map(([l, h]) => <li key={l}><a href={at(base, h)}>{l}</a></li>)}</ul>
          </nav>
          <nav className="fx-foot-more" aria-label="Get involved">
            <h2>Get involved</h2>
            <ul>{INVOLVED.map(([l, h]) => <li key={l}><a href={at(base, h)}>{l}</a></li>)}</ul>
          </nav>
          <div className="fx-foot-contact fx-foot-more">
            <h2><a href={PAGE.contact}>Contact</a></h2>
            <address><I n="pin" size={20} stroke={1.8} /><span>30-20-31/A, Nehru Street, Sitaramapuram,<br />Vijayawada – 520004, Andhra Pradesh</span></address>
            <a href="mailto:info@change.ngo"><I n="mail" size={20} stroke={1.8} /><span>info@change.ngo</span></a>
            <a href="tel:08666666660"><I n="phone" size={20} stroke={1.8} /><span>0866 666 6660</span></a>
            <ul className="soc">
              {SOCIAL.map(([n, href, icon]) => (
                <li key={n}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Change NGO on ${n}`}>
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">{icon}</svg>
                </a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="fx-foot-base">
          <p>© {new Date().getFullYear()} Change NGO. All rights reserved.</p>
          <nav aria-label="About this site"><ul>{LEGAL.map(([l, h]) => <li key={l}><a href={h}>{l}</a></li>)}</ul></nav>
          <p className="certs">80G · 12A · NITI Aayog · CSR · ISO 9001:2015</p>
          <p className="tag">People · Programmes · Impact</p>
        </div>
        {!base && <FilmCredits />}
      </div>
    </footer>
  )
}

/* ---------------- back to top, with a ring that fills as you scroll ---------------- */
export function ToTop() {
  return (
    <a className="fx-top" href="#top" aria-label="Back to top">
      <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" /><circle className="p" cx="24" cy="24" r="22" pathLength={1} /></svg>
      <I n="arrow" size={18} stroke={2.4} />
    </a>
  )
}

/* ---------------- story video in a pop-up ---------------- */
function StoryModal({ open, close }: { open: boolean; close: () => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    btn.current?.focus()
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', esc)
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = '' }
  }, [open, close])
  if (!open) return null
  return (
    <div className="cn-modal" role="dialog" aria-modal="true" aria-label="Our story" onClick={close}>
      <button ref={btn} type="button" className="cn-modal-x" aria-label="Close video" onClick={close}><I n="close" size={26} /></button>
      <video src={STORY_VIDEO} controls autoPlay playsInline onClick={e => e.stopPropagation()} />
    </div>
  )
}

/* ---------------- a film from our YouTube channel, opened from the wall ---------------- */
export function FilmModal({ film, close }: { film: Film | null; close: () => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!film) return
    const back = document.activeElement as HTMLElement | null
    document.querySelector('.fx-cursor')?.classList.remove('on')   // the mouse ring would stay stuck over the player
    btn.current?.focus()
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', esc)
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = ''; back?.focus({ preventScroll: true }) }
  }, [film, close])
  if (!film) return null
  return (
    <div className="cn-modal fx-fm" role="dialog" aria-modal="true" aria-label={film.title} onClick={close}>
      <button ref={btn} type="button" className="cn-modal-x" aria-label="Close film" onClick={close}><I n="close" size={26} /></button>
      <figure className={`fx-fm-in${film.short ? ' short' : ''}`} onClick={e => e.stopPropagation()}>
        <div className="fx-fm-frame">
          <iframe src={`https://www.youtube-nocookie.com/embed/${film.id}?autoplay=1&rel=0&playsinline=1`} title={film.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        </div>
        <figcaption><span>{film.title}</span>
          <a href={`https://www.youtube.com/watch?v=${film.id}`} target="_blank" rel="noopener noreferrer">Watch on YouTube <I n="arrow" size={16} stroke={2.2} /></a>
        </figcaption>
      </figure>
    </div>
  )
}

/* ---------------- phone tab bar ---------------- */
const TABS: [string, string, string][] = [['top', 'Home', 'home'], ['initiatives', 'Our work', 'grid'], ['give-hope', 'Donate', 'donate'], ['stories', 'Impact', 'chart']]
export function TabBar({ openMenu, base = '' }: { openMenu: () => void; base?: string }) {
  const [active, setActive] = useState(base ? '' : 'top')   // on other pages no home section is marked
  useEffect(() => {
    if (base) return
    const els = TABS.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id === 'give-hope' ? 'stories' : e.target.id) }), { rootMargin: '-45% 0px -50% 0px' })
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <div className="h2-tabbar" role="navigation" aria-label="Quick links">
      {TABS.map(([id, label, ic]) => id === 'give-hope' ? (
        <a key={id} href={at(base, `#${id}`)} className="h2-tab donate" onClick={e => { e.preventDefault(); openDonate() }}><span className="disc"><I n={ic} size={32} stroke={1.8} /></span>{label}</a>
      ) : (
        <a key={id} href={id === 'top' && base ? HOME : at(base, `#${id}`)} className={`h2-tab${active === id ? ' on' : ''}`} aria-current={active === id ? 'true' : undefined}><I n={ic} size={22} stroke={2} />{label}</a>
      ))}
      <button type="button" className="h2-tab" onClick={openMenu}><I n="dots" size={22} stroke={3} />More</button>
    </div>
  )
}

export default function Home() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [story, setStory] = useState(false)
  const [item, setItem] = useState<Init | null>(null)   // the project, programme or concept open in the pop-up
  const [film, setFilm] = useState<Film | null>(null)
  const closeFilm = useCallback(() => setFilm(null), [])
  const closeStory = useCallback(() => setStory(false), [])
  useReveal()
  useTouchColour()   // phones: the section in the middle of the screen shows in colour
  useMotion()
  useSharedCause()
  // arriving from another page with an address like /#i-wish: the page is drawn after the browser has looked
  // for that spot, so go there once everything is in place
  useEffect(() => {
    const h = window.location.hash
    if (h.length < 2) return
    const go = () => { if (!goToCard(h, false)) document.getElementById(h.slice(1))?.scrollIntoView({ behavior: 'instant' }) }
    if (document.readyState === 'complete') { const t = setTimeout(go, 60); return () => clearTimeout(t) }
    window.addEventListener('load', go, { once: true })
    return () => window.removeEventListener('load', go)
  }, [])
  return (
    <>
      <div className="fx-progress" aria-hidden="true" />
      <Cursor />
      <a className="h2-skip" href="#main">Skip to content</a>
      <Header open={open} setOpen={setOpen} query={query} setQuery={setQuery} />
      <main id="main" className="fx-main">
        <Hero watch={() => setStory(true)} />
        <Founder />
        <Numbers />
        <Initiatives query={query} setQuery={setQuery} open={setItem} />
        <Concepts open={setItem} />
        <Causes />
        <GiveHope />
        <NewsSection />
        <DistrictTeam />
        <ImpactWall watch={() => setStory(true)} play={setFilm} />
        <Reels />
        <YouTube />
        <Inspiration openProject={k => setItem(PROJECTS[k])} />
      </main>
      <Footer />
      <ToTop />
      <WhatsApp />
      <TabBar openMenu={() => setOpen(true)} />
      <DonateForm />
      <ShareCard />
      <JoinForm />
      <StoryModal open={story} close={closeStory} />
      <InitModal it={item} setIt={setItem} />
      <FilmModal film={film} close={closeFilm} />
    </>
  )
}
