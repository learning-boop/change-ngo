import { useCallback, useEffect, useRef, useState } from 'react'
import { ABOUT_PAGE, Counter, LINKS, SOCIAL, STORY_VIDEO, img, useReveal, useTouchColour } from '../shared'
import { I } from './icons'
import FilmHero from './FilmHero'
import { CATS, INITS, type Cat } from './data'

/* ============================================================
   Change NGO — home page, "warm community colour" (model E).
   Opens on the dark film hero (FilmHero.tsx), then a cream page:
   stats, the 19 initiatives with category filters, volunteers,
   the founder's message, impact + Give Hope, latest activities,
   gallery, certifications and a teal footer.
   (Globe.tsx, the earlier 3D ring of programmes, is kept but no
   longer used here.)
   ============================================================ */

/** Give Hope crowdfunding link. Put the real address here when the client confirms it. */
const GIVEHOPE_URL = ''

type Menu = { label: string; href?: string; items?: [string, string][] }
const MENU: Menu[] = [
  { label: 'Home', href: '#top' },
  { label: 'About', items: [['Who we are', `${ABOUT_PAGE}#who`], ['Our founders', `${ABOUT_PAGE}#founders`], ['Transparency', `${ABOUT_PAGE}#transparency`], ['FAQ', `${ABOUT_PAGE}#faq`]] },
  { label: 'Our Initiatives', href: '#initiatives' },
  { label: 'Impact', href: '#impact' },
  { label: 'Activities', href: '#activities' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Get Involved', items: [['Volunteer with us', '#volunteer'], ['Partner with us (CSR)', LINKS.partner], ['Donate on Give Hope', '#give-hope'], ['Certifications', '#certifications']] },
  { label: 'Media', items: [...(STORY_VIDEO ? [['Watch our story', STORY_VIDEO] as [string, string]] : []), ...SOCIAL.map(([n, h]) => [n, h] as [string, string])] },
  { label: 'Contact', href: '#contact' },
]

const ext = (h: string) => (h.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})

/** hand-drawn underline */
function Squig({ className = 'e-squig-line' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true">
      <path d="M3 10 Q 25 2, 50 9 T 100 9 T 150 8 T 197 7" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Head({ kick, title, id, sub, squig, link }: { kick: string; title: string; id: string; sub?: string; squig?: boolean; link?: [string, string] }) {
  return (
    <div className="e-shead reveal">
      <div>
        <span className="e-kick">{kick}</span>
        <h2 id={id}>{squig ? <span className="e-squig">{title}<Squig /></span> : title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {link && <a className="e-link" href={link[1]} {...ext(link[1])}>{link[0]} <I n="arrow" size={18} stroke={2.2} /></a>}
    </div>
  )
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
          <img src="/images/logo.png" alt="Change NGO" width={512} height={160} />
          <span className="h2-tag" aria-hidden="true">People · Programs · Impact</span>
        </a>

        <nav className="h2-nav" id="h2-nav" aria-label="Main">
          <ul>
            {MENU.map(m => (
              <li key={m.label} className={m.items ? 'has-dd' : ''}>
                {m.items ? (
                  <>
                    <button type="button" aria-haspopup="true">{m.label} <I n="down" size={14} stroke={2.2} /></button>
                    <ul className="h2-dd">
                      {m.items.map(([l, h]) => (
                        <li key={l}><a href={h} onClick={() => setOpen(false)} {...ext(h)}>{l}</a></li>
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
            <I n={searching ? 'close' : 'search'} size={20} stroke={2} />
          </button>
        </div>

        <a className="h2-btn h2-donate" href="#give-hope"><I n="heart" size={18} stroke={2} /> Donate Now</a>
        <button type="button" className="h2-icon-btn h2-menu" aria-expanded={open} aria-controls="h2-nav" aria-label="Menu" onClick={() => setOpen(!open)}>
          <I n={open ? 'close' : 'menu'} size={24} stroke={2} />
        </button>
      </div>
    </header>
  )
}

/* ---------------- stats ---------------- */
const STATS: [string, string, string, string][] = [
  ['heart', '50,000+', 'Lives Touched', 'red'],
  ['grid', '19+', 'Initiatives', 'saf'],
  ['pin', 'Vijayawada', '& Beyond', 'teal'],
  ['smile', '500+', 'Volunteers', 'pink'],
  ['cap', '100+', 'Schools Engaged', 'vio'],
  ['huts', '10+', 'Communities', 'peach'],
]
function Stats() {
  return (
    <section className="e-stats" aria-label="Change NGO in numbers">
      <ul className="e-wrap e-stats-grid">
        {STATS.map(([ic, b, s, c]) => (
          <li key={s} className={`e-stat t-${c} reveal`}>
            <i><I n={ic} size={26} stroke={2} /></i>
            <div><b>{b}</b><span>{s}</span></div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------------- initiatives ---------------- */
function Initiatives({ query, setQuery }: { query: string; setQuery: (v: string) => void }) {
  const [cat, setCat] = useState<Cat | 'all'>('all')
  const q = query.trim().toLowerCase()
  const shown = INITS.filter(it => (cat === 'all' || it.cat === cat) && (!q || `${it.name} ${it.sub}`.toLowerCase().includes(q)))
  const pick = (c: Cat | 'all') => { setCat(c); if (q) setQuery('') }
  return (
    <section className="e-sec" id="initiatives" aria-labelledby="in-title">
      <div className="e-wrap">
        <Head kick="what we do, together" title="Our Initiatives" id="in-title" squig sub="Focused programs for lasting social impact." />
        <div className="e-chips" role="group" aria-label="Show initiatives by area">
          <button type="button" className={`e-chip${cat === 'all' ? ' on' : ''}`} aria-pressed={cat === 'all'} onClick={() => pick('all')}>All <em>{INITS.length}</em></button>
          {CATS.map(([c, label]) => (
            <button key={c} type="button" className={`e-chip c-${c}${cat === c ? ' on' : ''}`} aria-pressed={cat === c} onClick={() => pick(c)}>
              <span className="dot" />{label} <em>{INITS.filter(it => it.cat === c).length}</em>
            </button>
          ))}
        </div>
        {q && <p className="e-found" role="status">{shown.length ? `${shown.length} initiative${shown.length > 1 ? 's' : ''} for “${query.trim()}”` : `Nothing found for “${query.trim()}”.`} <button type="button" onClick={() => setQuery('')}>Show all</button></p>}
        <ul className="e-grid4">
          {shown.map(it => (
            <li key={it.name} className={`e-card c-${it.cat}`}>
              <div className="top">
                <span className="icn"><I n={it.icon} size={26} stroke={2} /></span>
                {it.photo
                  ? <span className="thumb"><img className={it.crop ? 'crop' : undefined} src={img(it.photo)} alt="" loading="lazy" style={it.pos ? { objectPosition: it.pos } : undefined} /></span>
                  : <span className="tile" aria-hidden="true"><I n={it.icon} size={34} stroke={1.6} /></span>}
              </div>
              <h3>{it.name}</h3>
              <p>{it.sub}</p>
              <span className="cat">{CATS.find(([c]) => c === it.cat)![1]}</span>
            </li>
          ))}
          {cat === 'all' && !q && (
            <li className="e-card cta">
              <svg className="e-cta-sq" viewBox="0 0 120 40" aria-hidden="true"><path d="M4 30 Q 20 4, 40 24 T 80 20 T 116 8" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" /></svg>
              <div><span className="e-script">find your cause</span><h3>19 ways to make a difference</h3></div>
              <a className="e-btn white sm" href="#volunteer">Get involved <I n="arrow" size={18} stroke={2.2} /></a>
            </li>
          )}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- volunteers ---------------- */
const ROLES: [string, string][] = [['book', 'Teach with Vidya'], ['leaf', 'Plant with Haritha'], ['pulse', 'Learn CPR with Life Saver'], ['chat', 'Share time at Human Library']]
function Volunteer() {
  return (
    <section className="e-vband" id="volunteer" aria-labelledby="vo-title">
      <svg className="e-vband-sq" viewBox="0 0 160 60" aria-hidden="true"><path d="M4 40 Q 24 6, 44 34 T 84 30 T 124 22 T 156 14" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
      <div className="e-wrap e-vband-in">
        <div className="e-vphoto reveal">
          <div className="ring" />
          <div className="pic"><img src={img('master-sai')} alt="A Human Library volunteer and an elder sharing a laugh" loading="lazy" /></div>
          <div className="sticker"><div><b>500+</b>volunteers<br />&amp; counting</div></div>
        </div>
        <div className="reveal">
          <span className="e-kick">be the change</span>
          <h2 id="vo-title">Join 500+ volunteers</h2>
          <p className="lead">Give an hour, a skill or a weekend. Teach in a classroom, plant a tree, learn CPR or simply sit and share a story: every bit of time adds up to real change.</p>
          <ul className="e-roles">
            {ROLES.map(([ic, t]) => <li key={t}><i><I n={ic} size={16} stroke={2.2} /></i>{t}</li>)}
          </ul>
          <div className="e-btns">
            <a className="e-btn saffron" href={LINKS.volunteer}><I n="people" size={20} stroke={2} /> Volunteer With Us</a>
            <a className="e-btn ghost" href={LINKS.volunteer}><I n="idcard" size={20} stroke={2} /> Get your Social Passport</a>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- founder's message ---------------- */
function Founder() {
  return (
    <section className="e-sec e-founder-sec" id="founder" aria-labelledby="fd-title">
      <div className="e-wrap">
        <div className="e-founder reveal">
          <div className="e-blob" aria-hidden="true" />
          <svg className="e-founder-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinejoin="round" /></svg>
          <div className="fphoto"><img src={img('founder')} alt="M. Sri Hari Krishna, Founder of Change NGO" loading="lazy" /></div>
          <div className="ftext">
            <span className="e-kick" id="fd-title">Founder’s Message</span>
            <span className="qm" aria-hidden="true">“</span>
            <blockquote><p>Change is not a single act, but a collective journey. At Change NGO, we work with people, communities and systems to create a more inclusive, healthy and humane society.</p></blockquote>
            <div className="who">
              <span className="sig" aria-hidden="true">M.S. Hari</span>
              <p><b>M. Sri Hari Krishna</b><small>Founder, Change NGO</small></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- impact + give hope ---------------- */
const IMPACT: [number, string, string][] = [[50000, 'Lives Touched', 'red'], [25, 'Ongoing Projects', 'saf'], [100, 'Schools Engaged', 'teal'], [10, 'Communities', 'pink']]
function ImpactHope() {
  return (
    <section className="e-sec e-ih" aria-label="Our impact and Give Hope">
      <div className="e-wrap e-ih-in">
        <div id="impact" aria-labelledby="im-title">
          <div className="e-shead reveal"><div><span className="e-kick">numbers with names behind them</span><h2 id="im-title">Our Impact</h2></div></div>
          <ul className="e-impact">
            {IMPACT.map(([v, label, c], k) => (
              <li key={label} className={`n-${c} reveal`} style={{ transitionDelay: `${k * 0.1}s` }}>
                <b><Counter to={v} suffix="+" /></b>
                <Squig className="u" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="e-hope reveal" id="give-hope" aria-labelledby="gh-title">
          <div className="e-blob" aria-hidden="true" />
          <svg className="e-hope-sq" viewBox="0 0 120 44" aria-hidden="true"><path d="M4 30 Q 20 4, 40 24 T 80 20 T 116 8" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
          <div className="hp"><img src={img('smiling-child')} alt="" loading="lazy" /></div>
          <div className="hope-in">
            <div className="heart"><I n="heart" size={36} stroke={2} /></div>
            <h2 id="gh-title">Give Hope</h2>
            <span className="tagl">A Crowdfunding Platform by Change NGO</span>
            <p>Support real people.<br />Real needs. Real change.</p>
            <a className="e-btn white" href={GIVEHOPE_URL || '#contact'} {...ext(GIVEHOPE_URL)}><I n="heart" size={20} stroke={2} /> Donate on GiveHope</a>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- latest activities ---------------- */
const ACTS: { tag: string; color: string; photo: string; crop?: boolean; dt: string; title: string }[] = [
  { tag: 'The WTR', color: 'red', photo: 'news-aser', dt: 'Clean drinking water', title: 'Donated Water Plant to Vijay Mary School for the Blind' },
  { tag: 'Life Saver', color: 'teal', photo: 'digital-classroom', dt: 'Schools programme', title: 'Life Saver: CPR Training in Schools' },
  { tag: 'Annapurna', color: 'saf', photo: 'food-distribution', crop: true, dt: 'Food for the needy', title: 'Annapurna: Food Distribution Drive' },
]
function Activities() {
  return (
    <section className="e-sec" id="activities" aria-labelledby="ac-title">
      <div className="e-wrap">
        <Head kick="fresh from the field" title="Latest Activities" id="ac-title" />
        <ul className="e-grid3">
          {ACTS.map((a, k) => (
            <li key={a.title} className="e-act reveal" style={{ transitionDelay: `${k * 0.1}s` }}>
              <div className="im">
                <img className={a.crop ? 'crop' : undefined} src={img(a.photo)} alt="" loading="lazy" />
                <span className={`tg tg-${a.color}`}>{a.tag}</span>
              </div>
              <div className="bd">
                <span className="dt"><I n="cal" size={16} stroke={2} />{a.dt}</span>
                <h3>{a.title}</h3>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- gallery ---------------- */
const GAL: [string, string, string, string?][] = [
  ['guiding-children', 'w2', 'Children walking up a misty hill with volunteers'],
  ['campaign-girl', 'round', 'A girl smiling behind a tree', '58% 40%'],
  ['news-green-andhra', 'w2', 'Volunteers and officials at a Haritha planting drive'],
  ['suraksha', '', 'A woman, a girl, a grandmother and a policewoman embracing', '65% 40%'],
  ['child-health', 'w2', 'A doctor checking a schoolgirl at a health camp', '70% 40%'],
  ['ananya', 'arch', 'Children in class holding up their slates'],
  ['news-stem', 'round', 'A volunteer handing a saree to a woman'],
]
function Gallery() {
  return (
    <section className="e-sec e-gal-sec" id="gallery" aria-labelledby="ga-title">
      <div className="e-wrap">
        <Head kick="smiles, sweat & sunshine" title="Gallery" id="ga-title" />
        <ul className="e-gal">
          {GAL.map(([p, shape, alt, pos]) => (
            <li key={p} className={`${shape} reveal`}><img src={img(p)} alt={alt} loading="lazy" style={pos ? { objectPosition: pos } : undefined} /></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- certifications ---------------- */
const CERTS: [string, string, string, string][] = [
  ['file', '12A Registered', 'Income Tax', 'red'],
  ['badge', '80G Certified', 'Donation Tax Exemption', 'saf'],
  ['shield', 'NITI Aayog DARPAN', 'Registered', 'teal'],
  ['handheart', 'CSR Implementation', 'Partner', 'pink'],
  ['award', 'ISO 9001:2015', 'Organization Management', 'vio'],
]
function Certifications() {
  return (
    <section className="e-sec e-cert-sec" id="certifications" aria-labelledby="ce-title">
      <div className="e-wrap">
        <Head kick="trusted & transparent" title="Certifications" id="ce-title" link={['View details', LINKS.certificates]} />
        <ul className="e-certs">
          {CERTS.map(([ic, b, s, c], k) => (
            <li key={b} className={`e-cert t-${c} reveal`} style={{ transitionDelay: `${k * 0.08}s` }}>
              <i><I n={ic} size={34} stroke={1.8} /></i>
              <b>{b}</b><span>{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- footer ---------------- */
const QUICK: [string, string][] = [
  ['About Us', ABOUT_PAGE], ['Our Initiatives', '#initiatives'], ['Impact', '#impact'], ['Latest Activities', '#activities'], ['Gallery', '#gallery'],
  ['Certifications', '#certifications'], ['Get Involved', '#volunteer'], ['Give Hope', '#give-hope'], ['Contact Us', '#contact'],
]
function Footer() {
  return (
    <footer className="e-foot site-foot" id="contact">
      <svg className="wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 C 180 10, 360 10, 540 40 S 900 80, 1080 44 S 1320 6, 1440 30 L1440 80 L0 80 Z" fill="currentColor" /></svg>
      <div className="e-wrap">
        <div className="e-fgrid">
          <div>
            <img className="flogo" src="/images/logo.png" alt="Change NGO" width={512} height={160} loading="lazy" />
            <p className="fdesc">A people-first NGO working for a healthier, safer, more inclusive and compassionate society.</p>
            <ul className="soc">
              {SOCIAL.map(([n, href, icon]) => (
                <li key={n}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Change NGO on ${n}`}>
                  <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">{icon}</svg>
                </a></li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Quick Links</h3>
            <ul className="qlinks">{QUICK.map(([l, h]) => <li key={l}><a href={h}>{l}</a></li>)}</ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul className="contact">
              <li><i><I n="pin" size={17} stroke={2} /></i><address>30-20-31/A, Nehru Street, Sitaramapuram, Vijayawada – 520004, Andhra Pradesh</address></li>
              <li><i><I n="phone" size={17} stroke={2} /></i><a href="tel:08666666660">0866 666 6660</a></li>
              <li><i><I n="mail" size={17} stroke={2} /></i><a href="mailto:info@change.ngo">info@change.ngo</a></li>
            </ul>
          </div>
          <div className="fcta">
            <span className="e-script">come say hello!</span>
            <p>Volunteer, partner or donate: there’s a place for you here.</p>
            <a className="e-btn saffron sm" href="#give-hope"><I n="heart" size={18} stroke={2} /> Donate Now</a>
          </div>
        </div>
        <div className="fbot"><span>© 2026 Change NGO. All rights reserved.</span><span className="e-script">People. Programs. Real Change.</span></div>
      </div>
    </footer>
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

/** Model E home page (kept for reference; not loaded — see src/main.tsx). */
export default function HomeE() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [story, setStory] = useState(false)
  const closeStory = useCallback(() => setStory(false), [])
  useReveal()
  useTouchColour()   // phones: the section in view shows its photos in colour
  return (
    <>
      <a className="h2-skip" href="#main">Skip to content</a>
      <Header open={open} setOpen={setOpen} query={query} setQuery={setQuery} />
      <main id="main" className="e-main">
        <FilmHero watch={() => setStory(true)} />
        <Stats />
        <Initiatives query={query} setQuery={setQuery} />
        <Volunteer />
        <Founder />
        <ImpactHope />
        <Activities />
        <Gallery />
        <Certifications />
      </main>
      <Footer />
      <TabBar openMenu={() => setOpen(true)} />
      <StoryModal open={story} close={closeStory} />
    </>
  )
}
