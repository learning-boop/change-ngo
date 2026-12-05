import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { ABOUT_PAGE, Counter, LINKS, SOCIAL, STORY_VIDEO, img, inr, useReveal, useTouchColour } from '../shared'
import { I } from './icons'
import { useFilmLoop } from './FilmHero'
import { CAUSES, INITS } from './data'
import { Cursor, LitWords, Words, useDragScroll, useMotion } from './motion'

/* ============================================================
   Change NGO — home page, editorial style (client mockup 3).
   Cream paper, brand red and black, heavy capitals, an italic
   serif for "lives." and the founder's words, photos cut on a
   slant. Order: hero (our film in a slanted frame), red band,
   numbers, panorama, the 19 initiatives as slanted cards,
   founder, stories + gallery, certifications, Give Hope, footer.
   The earlier designs: HomeE.tsx (model E), FilmHero.tsx.
   ============================================================ */

/** The hero film (10 s, no sound) and its first frame / a still for reduced motion. */
const HERO_FILM = '/video/hero-community.mp4'

/** Give Hope crowdfunding link. Put the real address here when the client confirms it. */
const GIVEHOPE_URL = ''

const slug = (s: string) => 'i-' + s.toLowerCase().replace(/[^a-z]+/g, '-')
const ext = (h: string) => (h.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})

type Menu = { label: string; href?: string; items?: [string, string][] }
const MENU: Menu[] = [
  { label: 'Our Story', items: [['Who we are', `${ABOUT_PAGE}#who`], ['Our founders', `${ABOUT_PAGE}#founders`], ['Transparency', `${ABOUT_PAGE}#transparency`], ['FAQ', `${ABOUT_PAGE}#faq`]] },
  { label: 'Initiatives', items: [['All 19 initiatives', '#initiatives'], ...['Vidya', 'Ankur', 'Aarogya', 'Annapurna', 'Suraksha', 'Haritha'].map(n => [n, '#' + slug(n)] as [string, string])] },
  { label: 'Impact', href: '#impact' },
  { label: 'Stories', href: '#stories' },
  { label: 'Get Involved', items: [['Volunteer with us', LINKS.volunteer], ['Partner with us (CSR)', LINKS.partner], ['Donate on Give Hope', '#give-hope'], ['Certifications', '#certifications']] },
  { label: 'Contact', href: '#contact' },
]

/* ---------------- header ---------------- */
function Header({ open, setOpen, query, setQuery }: { open: boolean; setOpen: (v: boolean) => void; query: string; setQuery: (v: string) => void }) {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [searching, setSearching] = useState(false)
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
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setSearching(false) } }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open, setOpen])

  return (
    <header className={`h2-head${scrolled ? ' scrolled' : ''}${open ? ' open' : ''}${hidden && !open && !searching ? ' hide' : ''}`}>
      <div className="h2-wrap h2-bar">
        <a className="h2-logo" href="#top" aria-label="Change NGO — home">
          <img src="/images/logo.png" alt="Change NGO" width={512} height={160} />
          <span className="h2-tag" aria-hidden="true">People<br />Programs<br />Impact</span>
        </a>

        <nav className="h2-nav" id="h2-nav" aria-label="Main">
          <ul>
            {MENU.map(m => (
              <li key={m.label} className={m.items ? 'has-dd' : ''}>
                {m.items ? (
                  <>
                    <button type="button" aria-haspopup="true">{m.label} <I n="down" size={14} stroke={2.4} /></button>
                    <ul className="h2-dd">
                      {m.items.map(([l, h]) => (
                        <li key={l}><a href={h} onClick={() => setOpen(false)} {...ext(h)}>{l}</a></li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <a href={m.href} onClick={() => setOpen(false)}>{m.label}</a>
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
            <I n={searching ? 'close' : 'search'} size={21} stroke={2} />
          </button>
        </div>

        <a className="h2-btn h2-donate" data-magnet="" href="#give-hope">Donate Now <I n="heart" size={18} stroke={2.2} /></a>
        <button type="button" className="h2-icon-btn h2-menu" aria-expanded={open} aria-controls="h2-nav" aria-label="Menu" onClick={() => setOpen(!open)}>
          <I n={open ? 'close' : 'menu'} size={24} stroke={2} />
        </button>
      </div>
    </header>
  )
}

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
        <p className="fx-label"><b>01</b><i aria-hidden="true" />People first</p>
        <h1 id="fx-title" className="fx-split"><Words t="A small step changes lots of" /><em><Words t="lives." start={6} /></em></h1>
        <span className="fx-rule" aria-hidden="true" />
        <p className="fx-lede">A people-first movement for a healthier, safer, more inclusive and compassionate society.</p>
        <div className="fx-hero-ctas">
          {STORY_VIDEO && (
            <button type="button" className="fx-watch" onClick={watch}>
              <span className="disc"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor" /></svg></span>
              Watch our story
            </button>
          )}
          <a className="fx-btn red" data-magnet="" href="#initiatives">Explore our work <I n="arrow" size={18} stroke={2.2} /></a>
        </div>
      </div>
      <a className="fx-cue" href="#impact"><i aria-hidden="true" />Scroll</a>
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

/* ---------------- red band + numbers + panorama ---------------- */
const SMALL: [number, string][] = [[500, 'Volunteers'], [100, 'Schools engaged'], [25, 'Ongoing projects'], [10, 'Communities']]
function Numbers() {
  return (
    <section className="fx-numbers" id="impact" aria-labelledby="nu-title">
      <p className="fx-band" aria-hidden="true"><span>People</span><i>/</i><span>Programmes</span><i>/</i><span>Impact</span></p>
      <h2 id="nu-title" className="fx-sr">Our impact</h2>
      <div className="h2-wrap fx-num-in">
        <div className="fx-big reveal">
          <b><Counter to={50000} suffix="+" /></b>
          <span><i aria-hidden="true" />Lives touched</span>
        </div>
        <ul className="fx-small">
          {SMALL.map(([v, l], k) => (
            <li key={l} className="reveal" style={{ transitionDelay: `${k * 0.08}s` }}><b><Counter to={v} suffix="+" /></b><span>{l}</span></li>
          ))}
        </ul>
      </div>
      <figure className="fx-pano" data-par=""><img src={img('vijayawada-barrage')} alt="The Prakasam Barrage across the Krishna river at Vijayawada" loading="lazy" /></figure>
    </section>
  )
}

/* ---------------- the 19 initiatives as slanted cards ---------------- */
function Initiatives({ query, setQuery }: { query: string; setQuery: (v: string) => void }) {
  const track = useRef<HTMLUListElement>(null)
  const q = query.trim().toLowerCase()
  const list = INITS.filter(it => !q || `${it.name} ${it.sub}`.toLowerCase().includes(q))
  const grid = !!q            // a search shows its matches together; otherwise one sliding row
  useDragScroll(track, !grid)
  // which card is first in view, and how far along the row we are
  const [pos, setPos] = useState({ cur: 1, prog: 0 })
  useEffect(() => {
    const t = track.current
    if (!t || grid) return
    let raf = 0
    const on = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const max = t.scrollWidth - t.clientWidth
        const left = t.getBoundingClientRect().left + 30
        const items = [...t.children] as HTMLElement[]
        const k = items.findIndex(li => li.getBoundingClientRect().right > left + li.offsetWidth * 0.5)
        setPos({ cur: Math.max(1, k + 1), prog: max > 0 ? t.scrollLeft / max : 0 })
      })
    }
    on()
    t.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { t.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [grid])
  const step = (d: number) => {
    const t = track.current
    if (!t) return
    const card = t.querySelector('li')
    t.scrollBy({ left: d * ((card?.getBoundingClientRect().width ?? 300) * 0.86) * 2, behavior: 'smooth' })
  }
  return (
    <section className="fx-init" id="initiatives" aria-labelledby="in-title">
      <div className="fx-init-in">
        <div className="fx-init-head reveal">
          <span className="fx-rule" aria-hidden="true" />
          <h2 id="in-title" className="fx-split fx-in"><Words t="19 ways to create" /><em><Words t="change" start={4} /></em></h2>
          <p>Focused programmes across education, health, safety, livelihoods, environment and community development.</p>
          <span className="fx-rule" aria-hidden="true" />
          {!grid && (
            <div className="fx-arrows">
              <button type="button" onClick={() => step(-1)} aria-label="Previous initiatives"><I n="left" size={20} stroke={2.2} /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next initiatives"><I n="right" size={20} stroke={2.2} /></button>
            </div>
          )}
        </div>
        <div className="fx-init-body">
          {q && <p className="fx-found" role="status">{list.length ? `${list.length} initiative${list.length > 1 ? 's' : ''} for “${query.trim()}”` : `Nothing found for “${query.trim()}”.`} <button type="button" onClick={() => setQuery('')}>Show all</button></p>}
          <ul ref={track} className={`fx-track fx-in${grid ? ' grid' : ''}`} data-cursor={grid ? undefined : 'Drag'}>
            {list.map((it, k) => {
              const n = String(INITS.indexOf(it) + 1).padStart(2, '0')
              return (
                <li key={it.name} id={slug(it.name)} className={`fx-slant${it.photo ? '' : ' plain'}`} style={{ '--i': Math.min(k, 7) } as CSSProperties}>
                  <div className="fx-slant-in">
                    {it.photo
                      ? <img className={it.crop ? 'crop' : undefined} src={img(it.photo)} alt="" loading="lazy" style={it.pos ? { objectPosition: it.pos } : undefined} />
                      : <span className="fx-slant-icon" aria-hidden="true"><I n={it.icon} size={64} stroke={1.3} /></span>}
                    <div className="fx-slant-txt">
                      <span className="no">{n}</span>
                      <h3>{it.name}</h3>
                      <p>{it.sub}</p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
          {!grid && (
            <div className="fx-count" aria-hidden="true">
              <span className="n"><b>{String(pos.cur).padStart(2, '0')}</b> / {String(INITS.length).padStart(2, '0')}</span>
              <span className="bar"><i style={{ transform: `scaleX(${Math.max(0.04, pos.prog)})` }} /></span>
              <span className="hint"><span className="m">Drag or use the arrows</span><span className="t">Swipe to explore</span></span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* ---------------- founder ---------------- */
function Founder() {
  return (
    <section className="fx-founder" id="founder" aria-labelledby="fd-title" data-par="">
      <span className="fx-founder-mark" aria-hidden="true">“</span>
      <div className="h2-wrap fx-founder-in">
        <figure className="fx-founder-ph fx-in">
          <span className="frame" aria-hidden="true" />
          <div className="pic"><img src={img('founder')} alt="M. Sri Hari Krishna, Founder of Change NGO" loading="lazy" /></div>
          <figcaption aria-hidden="true">Founder · Change NGO</figcaption>
        </figure>
        <div className="fx-founder-txt reveal">
          <p className="fx-label light"><b>02</b><i aria-hidden="true" />A word from our founder</p>
          <h2 id="fd-title" className="fx-sr">Founder’s message</h2>
          <blockquote>
            <p className="big fx-lit"><LitWords t="Change is not a single act," /><em><LitWords t="but a collective journey." /></em></p>
            <p className="rest">At Change NGO, we work with people, communities and systems to create a more inclusive, healthy and humane society.</p>
          </blockquote>
          <div className="fx-sign fx-in">
            <span className="sig" aria-hidden="true">Sri Hari Krishna</span>
            <p className="who"><b>M. Sri Hari Krishna</b><span>Founder, Change NGO</span></p>
          </div>
          <a className="fx-link light" href={`${ABOUT_PAGE}#founders`}>Read our story <I n="arrow" size={18} stroke={2.2} /></a>
        </div>
      </div>
    </section>
  )
}

/* ---------------- stories from the field + gallery ---------------- */
const STORIES = [
  { tag: 'The WTR', photo: 'news-aser', crop: false, title: 'Donated a water plant to Vijay Mary School for the Blind', dt: 'Clean drinking water' },
  { tag: 'Life Saver', photo: 'hero-help', crop: false, title: 'CPR training in schools', dt: 'Emergency action' },
  { tag: 'Annapurna', photo: 'master-sai', crop: false, title: 'Food distribution drive', dt: 'Food for the needy' },
]
const GAL: [string, string, string?][] = [
  ['campaign-girl', 'A girl smiling behind a tree', '58% 40%'],
  ['suraksha', 'A woman, a girl, a grandmother and a policewoman embracing', '65% 40%'],
  ['child-health', 'A doctor checking a schoolgirl at a health camp', '70% 40%'],
  ['news-green-andhra', 'Volunteers and officials at a Haritha planting drive'],
  ['swachh-kids', 'School children picking up litter'],
  ['news-stem', 'A volunteer handing a saree to a woman'],
]
function Stories() {
  return (
    <section className="fx-stories" id="stories" aria-labelledby="st-title">
      <div className="h2-wrap">
        <div className="fx-head reveal">
          <p className="fx-label"><b>03</b><i aria-hidden="true" />Fresh from the field</p>
          <h2 id="st-title" className="fx-split fx-in"><Words t="Stories of" /><em><Words t="change" start={2} /></em></h2>
        </div>
        <ul className="fx-story-grid">
          {STORIES.map((s, k) => (
            <li key={s.title} className="fx-story reveal" style={{ transitionDelay: `${k * 0.1}s` }}>
              <div className="im"><img className={s.crop ? 'crop' : undefined} src={img(s.photo)} alt="" loading="lazy" /></div>
              <div className="bd">
                <span className="tg">{s.tag}</span>
                <h3><span>{s.title}</span></h3>
                <p>{s.dt}</p>
              </div>
            </li>
          ))}
        </ul>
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

/* ---------------- certifications ---------------- */
const CERTS: [string, string][] = [['12A', 'Registered · Income Tax'], ['80G', 'Donation tax exemption'], ['NITI Aayog', 'DARPAN registered'], ['CSR', 'Implementation partner'], ['ISO 9001:2015', 'Organisation management']]
function Certifications() {
  return (
    <section className="fx-certs" id="certifications" aria-labelledby="ce-title">
      <div className="h2-wrap fx-certs-in">
        <div className="fx-certs-head">
          <p className="fx-label"><b>04</b><i aria-hidden="true" />Trusted &amp; transparent</p>
          <h2 id="ce-title" className="fx-split fx-in"><Words t="Certified to" /><em><Words t="serve" start={2} /></em></h2>
          <a className="fx-link" href={LINKS.certificates}>View details <I n="arrow" size={18} stroke={2.2} /></a>
        </div>
        <ul className="fx-in">
          {CERTS.map(([b, s], k) => <li key={b} className="reveal" style={{ transitionDelay: `${k * 0.06}s` }}><b>{b}</b><span>{s}</span></li>)}
        </ul>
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
          <p className="fx-label light"><b>05</b><i aria-hidden="true" />Give Hope · a crowdfunding platform by Change NGO</p>
          <h2 id="gh-title" className="fx-split fx-in"><Words t="The next chapter starts with us." /></h2>
          <p className="fx-cta-line">Support real people. Real needs. Real change.</p>
          <div className="fx-cta-btns">
            <a className="fx-btn white" data-magnet="" href={GIVEHOPE_URL || '#contact'} {...ext(GIVEHOPE_URL)}>Donate on Give Hope <I n="arrow" size={20} stroke={2.2} /></a>
            <a className="fx-btn ghost" data-magnet="" href={LINKS.volunteer}>Volunteer with us</a>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- donation cards: causes you can give to today ---------------- */
function Causes() {
  return (
    <section className="fx-causes" id="donate" aria-labelledby="ca-title">
      <div className="h2-wrap">
        <div className="fx-causes-head">
          <div>
            <p className="fx-label"><b>06</b><i aria-hidden="true" />Help &amp; donate</p>
            <h2 id="ca-title" className="fx-split fx-in"><Words t="Find a cause." /><em><Words t="Change a life." start={3} /></em></h2>
          </div>
          <p className="fx-causes-lede">Pick a need that speaks to you. Every gift goes straight to the people and programmes behind it.</p>
        </div>
        <ul className="fx-causes-grid fx-in">
          {CAUSES.map((c, k) => {
            const pct = Math.round((c.raised / c.goal) * 100)
            return (
              <li key={c.title} className="fx-dc" style={{ '--i': k, '--pct': `${pct}%` } as CSSProperties}>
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
                    <span><small>Raised</small><b>₹<Counter to={c.raised} /></b></span>
                    <span><small>Goal</small><b>{inr(c.goal)}</b></span>
                  </p>
                  <a className="fx-dc-btn" data-magnet="" href={GIVEHOPE_URL || '#contact'} {...ext(GIVEHOPE_URL)} aria-label={`Donate: ${c.title}`}>
                    <span>Donate now</span><I n="arrow" size={18} stroke={2.2} />
                  </a>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- footer ---------------- */
const QUICK: [string, string][] = [['Our story', ABOUT_PAGE], ['Initiatives', '#initiatives'], ['Impact', '#impact'], ['Stories', '#stories'], ['Certifications', '#certifications']]
const INVOLVED: [string, string][] = [['Donate to a cause', '#donate'], ['Give Hope', '#give-hope'], ['Volunteer with us', LINKS.volunteer], ['Partner with us (CSR)', LINKS.partner], ['Nominate a hero', LINKS.nominate]]
function Footer() {
  return (
    <footer className="fx-foot site-foot" id="contact">
      <div className="h2-wrap">
        <div className="fx-foot-cta">
          <p className="fx-foot-big fx-split fx-in"><Words t="A small step" /><em><Words t="changes lots of lives." start={3} /></em></p>
          <div className="fx-foot-btns">
            <a className="fx-dc-btn" data-magnet="" href="#donate"><span>Donate now</span><I n="heart" size={18} stroke={2.2} /></a>
            <a className="fx-dc-btn ghost" data-magnet="" href={LINKS.volunteer}><span>Volunteer</span><I n="arrow" size={18} stroke={2.2} /></a>
          </div>
        </div>
        <div className="fx-foot-grid">
          <div className="fx-foot-brand">
            <img className="logo" src="/images/logo.png" alt="Change NGO" width={512} height={160} loading="lazy" />
            <p>A people-first movement in Vijayawada for a healthier, safer, more inclusive and compassionate society.</p>
            <ul className="soc">
              {SOCIAL.map(([n, href, icon]) => (
                <li key={n}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Change NGO on ${n}`}>
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">{icon}</svg>
                </a></li>
              ))}
            </ul>
          </div>
          <nav aria-label="Explore">
            <h2>Explore</h2>
            <ul>{QUICK.map(([l, h]) => <li key={l}><a href={h}>{l}</a></li>)}</ul>
          </nav>
          <nav aria-label="Get involved">
            <h2>Get involved</h2>
            <ul>{INVOLVED.map(([l, h]) => <li key={l}><a href={h}>{l}</a></li>)}</ul>
          </nav>
          <div className="fx-foot-contact">
            <h2>Contact</h2>
            <address><I n="pin" size={20} stroke={1.8} /><span>30-20-31/A, Nehru Street, Sitaramapuram,<br />Vijayawada – 520004, Andhra Pradesh</span></address>
            <a href="mailto:info@change.ngo"><I n="mail" size={20} stroke={1.8} /><span>info@change.ngo</span></a>
            <a href="tel:08666666660"><I n="phone" size={20} stroke={1.8} /><span>0866 666 6660</span></a>
          </div>
        </div>
        <div className="fx-foot-base">
          <p>© {new Date().getFullYear()} Change NGO. All rights reserved.</p>
          <p className="certs">80G · 12A · NITI Aayog · CSR · ISO 9001:2015</p>
          <p className="tag">People · Programs · Impact</p>
        </div>
      </div>
    </footer>
  )
}

/* ---------------- back to top, with a ring that fills as you scroll ---------------- */
function ToTop() {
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
        <a key={id} href={`#${id}`} className="h2-tab donate"><span className="disc"><I n={ic} size={26} stroke={2} /></span>{label}</a>
      ) : (
        <a key={id} href={`#${id}`} className={`h2-tab${active === id ? ' on' : ''}`} aria-current={active === id ? 'true' : undefined}><I n={ic} size={22} stroke={2} />{label}</a>
      ))}
      <button type="button" className="h2-tab" onClick={openMenu}><I n="dots" size={22} stroke={3} />More</button>
    </div>
  )
}

export default function Home() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [story, setStory] = useState(false)
  const closeStory = useCallback(() => setStory(false), [])
  useReveal()
  useTouchColour()   // phones: the section in the middle of the screen shows in colour
  useMotion()
  return (
    <>
      <div className="fx-progress" aria-hidden="true" />
      <Cursor />
      <a className="h2-skip" href="#main">Skip to content</a>
      <Header open={open} setOpen={setOpen} query={query} setQuery={setQuery} />
      <main id="main" className="fx-main">
        <Hero watch={() => setStory(true)} />
        <Numbers />
        <Initiatives query={query} setQuery={setQuery} />
        <Founder />
        <Stories />
        <Certifications />
        <GiveHope />
        <Causes />
      </main>
      <Footer />
      <ToTop />
      <TabBar openMenu={() => setOpen(true)} />
      <StoryModal open={story} close={closeStory} />
    </>
  )
}
