import { useEffect, useRef, useState } from 'react'
import DotHands from './DotHands'
import { ABOUT_PAGE, Arrow, CERTS, Counter, Eyebrow, Footer, Header, LINKS, STORY_VIDEO, Icon, MobileTabBar, Progress, VideoModal, img, inr, usePageEffects } from './shared'

/* ---------- home page content ---------- */

const WHAT_WE_DO = [
  ['Annapurna', 'Food for every family — meals and ration support for those who go without.', 'food-distribution', 'food'],
  ['Aarogya', 'Health camps, check-ups and medical support brought to people’s doorsteps.', 'child-health', 'health'],
  ['Vidya', 'Digital classrooms and learning support for children in government schools.', 'digital-classroom', 'book'],
  ['Suraksha', 'Safety and protection for children, women and people at risk.', 'suraksha', 'shield'],
] as const

const ALL_PROGRAMS = ['Annapurna', 'Aarogya', 'Smile', 'Suraksha', 'Vikas', 'Sahaya', 'Yuva', 'Haritha', 'Vidya', 'Rupa', 'Jeeva', 'Naina']

const VALUES = [
  ['Vision', 'A better, safer and more equitable society — especially for those in need.', 'summit'],
  ['Mission', 'Social awareness, advocacy and direct aid that reach people where it matters.', 'people'],
  ['Belief', 'Every individual deserves the opportunity to thrive.', 'handheart'],
]

const STORIES = [
  ['Healthcare', 'Emergency heart surgery for 6-year-old Master Sai', 185000, 350000, 'master-sai'],
  ['Women Empowerment', 'Livelihood sewing machine support for single mothers', 32000, 80000, 'sewing-machine'],
  ['Education', 'Support Ananya’s higher education and civil services dream', 45000, 120000, 'ananya'],
] as const


const AWARDS = [
  ['Life-Changer Awards', 'For people whose work has changed the course of others’ lives.', 'Visit The Life Changer', 'https://thelifechanger.org/'],
  ['Life-Saver Awards', 'Be the first response. Be the reason someone lives better.', 'Nominate someone', LINKS.nominate],
  ['Swachh-Mann Awards', 'For champions of clean minds, clean hearts and clean actions.', 'Nominate someone', LINKS.nominate],
]

const TESTIMONIALS = [
  ['Karthik Varma', 'Active Youth Volunteer', 'Volunteering with Change NGO on weekends transformed my perspective. Distributing meals and teaching children in government schools brought immense purpose to my life.'],
  ['Sunitha Reddy', 'Corporate CSR Partner', 'Change NGO has been our trusted CSR implementation partner for educational infrastructure. Their accountability and real-time impact reporting set the standard.'],
  ['Dr. Lakshmi Narayana', 'Senior Pediatrician & Donor', 'Seeing the transparency and dedication of Change NGO inspired me to sponsor health camps regularly. Their grassroots touch and integrity are unmatched.'],
  ['Ravi Kumar', 'Volunteer Coordinator', 'Being part of this organization has been an incredible experience. Every donation directly impacts families in need, and I’m proud to contribute to this mission.'],
]

const NEWS = [
  ['23', 'Oct', 'Empowering rural girls through STEM education in 2026', 'news-stem', 4],
  ['23', 'Oct', 'Grassroots healthcare: bringing diagnostic care to doorsteps', 'news-healthcare', 5],
  ['23', 'Oct', 'Green Andhra campaign: planting 10,000 native trees', 'news-green-andhra', 6],
  ['20', 'Aug', 'Annual Status of Education Report', 'news-aser', 3],
] as const


const HEADLINE = 'A Small Step Changes'
/** Which hero background to show: 'video' plays /video/hero-handshake.mp4 once and stops on the handshake;
 *  'dots' draws the golden dot-hands animation (DotHands). Change this one word to switch. */
const HERO_STYLE: 'video' | 'dots' = 'video'
const HERO_VIDEO = '/video/hero-handshake.mp4'

/** The handshake video: muted autoplay, plays once and holds its last frame; a still of that frame with reduced motion. */
function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true            // browsers only autoplay muted video; set it on the element itself
    const go = () => { if (!v.ended && v.paused && document.visibilityState === 'visible') v.play().catch(() => { /* autoplay blocked: the poster stays */ }) }
    go()
    // browsers pause video in background tabs; carry on (from where it stopped) when the page is visible again
    document.addEventListener('visibilitychange', go)
    return () => document.removeEventListener('visibilitychange', go)
  }, [])
  return (
    <div className="aeth-bg vid">
      {reduced
        ? <img src={img('hero-video-last')} alt="" />
        : <video ref={ref} src={HERO_VIDEO} poster={img('hero-video-first')} autoPlay muted playsInline preload="auto" aria-hidden="true" />}
    </div>
  )
}

/** Hero: a handshake between an adult's hand and a child's hand (video, or golden dots — see HERO_STYLE), under a centred mono headline.
 *  Dot style: 
 *  Opening sequence: the dots gather into two reaching hands while the headline types itself, light glows in the
 *  gap between the fingertips, then the adult's hand slowly comes in and holds the child's hand; the glow follows
 *  the hands and blooms when they clasp. Hovering Donate makes the dots and the glow brighten.
 *  Reduced motion: the handshake, drawn once, still. */
function Hero() {
  const [chars, setChars] = useState(0)
  const [hover, setHover] = useState(false)
  const [flash, setFlash] = useState(false)
  const [joined, setJoined] = useState(false)
  const typed = chars >= HEADLINE.length

  // type the first headline line
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setChars(HEADLINE.length); setJoined(true); return }
    let n = 0
    let tick: number | undefined
    const start = window.setTimeout(() => {
      tick = window.setInterval(() => {
        n += 1
        setChars(n)
        if (n >= HEADLINE.length) window.clearInterval(tick)
      }, 62)
    }, 450)
    return () => { window.clearTimeout(start); window.clearInterval(tick) }
  }, [])
  // then (dot style only): glow in the gap, the adult's hand comes in and holds the child's, the glow blooms on the clasp
  useEffect(() => {
    if (HERO_STYLE !== 'dots' || !typed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timers = [
      window.setTimeout(() => setFlash(true), 600),
      window.setTimeout(() => setFlash(false), 1500),
      window.setTimeout(() => setJoined(true), 1300),
      window.setTimeout(() => setFlash(true), 5200),
      window.setTimeout(() => setFlash(false), 7200),
    ]
    return () => timers.forEach(window.clearTimeout)
  }, [typed])

  const connect = hover || flash
  return (
    <section className={`hero aeth ${HERO_STYLE === 'dots' ? 'dots' : 'video'}${typed ? ' typed' : ''}${connect ? ' connect' : ''}${joined ? ' joined' : ''}`} id="top" aria-label="Welcome to Change NGO">
      {HERO_STYLE === 'dots' ? <>
        <span className="dot-beam" aria-hidden="true" />
        <DotHands joined={joined} bright={connect} />
        <p className="sr-only">Illustration: an adult’s hand, drawn in golden dots, reaches for a child’s hand and holds it.</p>
      </> : <>
        <HeroVideo />
        <p className="sr-only">Video: a child’s hand reaches out and an adult’s hand takes it in a warm handshake.</p>
      </>}
      <div className="aeth-shade" aria-hidden="true" />
      {HERO_STYLE === 'dots' && <div className="spark" aria-hidden="true"><i className="ring" /><i className="core" /></div>}
      <div className="sky" aria-hidden="true">
        <span className="dust">{Array.from({ length: 14 }, (_, k) => <i key={k} />)}</span>
      </div>

      <div className="wrap aeth-copy">
        <h1>
          <span className="sr-only">{HEADLINE} – Lots of Lives</span>
          <span className="type-line" aria-hidden="true">
            <span className="type-ghost">{HEADLINE}</span>
            <span className="type-text">{HEADLINE.slice(0, chars)}<i className="caret" /></span>
          </span>
          <br aria-hidden="true" />
          <span className="line2" aria-hidden="true">– Lots of Lives</span>
        </h1>
        <p className="hero-sub">
          Change NGO brings food, health care, education and safety to people in need across
          Andhra Pradesh — through volunteers, donors and partners. The next step is in your hands.
        </p>
        <div className="aeth-cta">
          <a className="pill gold" href={LINKS.donate}
            onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
            onFocus={() => setHover(true)} onBlur={() => setHover(false)}>Donate now</a>
          <a className="aeth-link" href="#programs">See how we help <Arrow /></a>
        </div>
      </div>

      <div className="wrap aeth-proof">
        <p><span>Changers</span> <b><Counter to={6472} suffix="+" /></b></p>
        <ul aria-label="Registrations">{['80G', '12A', 'NITI', 'CSR', 'ISO'].map(c => <li key={c}>{c}</li>)}</ul>
        <p><span>Registered &amp; verified</span></p>
      </div>
    </section>
  )
}

function About({ onWatch }: { onWatch: () => void }) {
  return (
    <section className="about">
      <div className="wrap">
        <div className="frame reveal">
          <Eyebrow>A non-profit for a fairer, kinder society</Eyebrow>
          <div className="about-grid">
            <div className="about-photo">
              <img src={img('food-distribution')} alt="Change NGO volunteers at work" />
            </div>
            <div className="about-text">
              <h2>Change NGO</h2>
              <p className="subhead">Helping each other can <em>change the world</em> better</p>
              <div className="rule" aria-hidden="true">✦</div>
              <p className="bordered">
                Founded in <b>2023</b>, Change NGO is a non-profit organisation dedicated to building a
                <b> better, safer and more equitable society</b>, especially for those in need. We work
                tirelessly on <b>social awareness, advocacy and direct aid</b>.
              </p>
              <p>
                At the heart of our mission is a firm belief that every individual deserves the
                opportunity to thrive.
              </p>
              <div className="cta">
                <a className="pill" href={ABOUT_PAGE}>More about us <Arrow /></a>
                {STORY_VIDEO && <button className="pill ghost" onClick={onWatch}><span aria-hidden="true">▶</span> Watch our story</button>}
              </div>
            </div>
            <div className="diamonds" aria-hidden="true">
              {['suraksha', 'child-health', 'digital-classroom', 'events-4', 'master-sai'].map((p, i) => (
                <div key={p} className={`dia d${i}`}><img src={img(p)} alt="" loading="lazy" /></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function WhatWeDo() {
  return (
    <section className="what" id="programs">
      <div className="wrap">
        <div className="center reveal">
          <Eyebrow>What we do</Eyebrow>
          <h2>Real help. <em>Lasting change.</em></h2>
          <p className="intro">Thirteen programs, one promise: reach every person in need with dignity, and stay until things get better.</p>
        </div>
        <div className="cards4">
          {WHAT_WE_DO.map(([t, d, p, ic], i) => (
            <article key={t} className="card reveal" style={{ transitionDelay: `${i * 80}ms` }}>
              <div className="ph"><img src={img(p)} alt="" loading="lazy" /></div>
              <span className="badge"><Icon name={ic} /></span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <div className="chips reveal">
          {ALL_PROGRAMS.map(p => <span key={p}>{p}</span>)}
        </div>
      </div>
    </section>
  )
}

function Founder() {
  return (
    <section className="guiding" id="founder" aria-labelledby="gl-title">
      <div className="gl-bg" aria-hidden="true"><img src={img('guiding-children')} alt="" loading="lazy" /></div>
      <svg className="gl-swoosh" viewBox="0 0 1440 180" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="gl-gold" x1="0" x2="1"><stop offset="0" stopColor="#c99a3c" stopOpacity="0" /><stop offset=".35" stopColor="#d6a645" /><stop offset=".7" stopColor="#e9bf62" /><stop offset="1" stopColor="#c99a3c" stopOpacity=".2" /></linearGradient></defs>
        <path d="M0 176 C 260 150, 470 70, 720 64 S 1150 118, 1440 96" />
      </svg>

      <div className="wrap gl-grid reveal">
        <div className="gl-text">
          <p className="gl-eyebrow"><i aria-hidden="true">✦</i> Our guiding light <i aria-hidden="true">✦</i><span aria-hidden="true" /></p>
          <h2 id="gl-title">M. Sri Hari<br />Krishna</h2>
          <p className="gl-role">Founder &amp; Chairman</p>
          <span className="gl-rule" aria-hidden="true" />
          <p className="gl-body">
            Change NGO began with a simple idea — that one small step, taken together, can change lots
            of lives. Under the founder’s leadership the organisation has grown into thirteen programs
            and a community of changers across India and abroad.
          </p>
          <blockquote className="gl-quote">
            <span className="gl-q" aria-hidden="true">“</span>
            <p>“A helping hand today brings a smile tomorrow.”</p>
          </blockquote>
        </div>

        <div className="gl-portrait">
          <div className="gl-frame"><img src={img('founder')} alt="M. Sri Hari Krishna, Founder and Chairman of Change NGO" /></div>
          <span className="gl-base" aria-hidden="true" />
        </div>

        <ul className="gl-values">
          {VALUES.map(([t, d, ic], i) => (
            <li key={t}>
              <div className="gl-num"><span>0{i + 1}</span><Icon name={ic} size={56} /></div>
              <div><h3>{t}</h3><p>{d}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const SB_FEATURES = [
  ['broom', 'Clean habits taught in schools', 'orange'],
  ['people', 'Children as everyday changemakers', 'green'],
  ['sprout', 'Community drives and awareness', 'green'],
] as const

/** Swachh Mann program: warm light band, children-cleaning photo in an organic shape, tricolour brush strokes,
 *  a sketch portrait of Gandhi (public-domain 1931 studio photograph), and a village skyline along the bottom. */
function Swachh() {
  return (
    <section className="sb" id="swachh" aria-labelledby="sb-title">
      <svg className="sb-leaves" viewBox="0 0 320 260" aria-hidden="true">
        <g fill="#6f9a2e">
          <path d="M-10 18 C 70 30 140 60 230 120" fill="none" stroke="#5b4a2a" strokeWidth="3" opacity=".55" />
          {[[30, 24, -20], [70, 34, 10], [105, 50, -25], [140, 66, 15], [175, 86, -30], [205, 104, 20], [56, 6, 40], [120, 30, 55], [160, 52, 40]].map(([x, y, r], k) => (
            <ellipse key={k} cx={x} cy={y} rx="26" ry="11" transform={`rotate(${r} ${x} ${y})`} opacity={k % 3 === 0 ? 0.55 : 0.8} />
          ))}
        </g>
      </svg>

      <div className="wrap sb-grid">
        <div className="sb-copy reveal">
          <h2 id="sb-title">
            Swachh Bharat begins<br />with <em>Swachh Mann
              <svg viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M6 15 C 120 6, 260 6, 394 12" /></svg>
            </em>
          </h2>
          <p className="sb-pill"><Icon name="leaf" size={24} /> Swachh Mind + Swachh Heart + Swachh Actions</p>
          <p className="sb-text">
            Not just a cleanliness campaign — a character and citizenship movement. Inspired by the
            ideals of Mahatma Gandhi and the Swachh Bharat Mission, we take this idea to children from
            their earliest years.
          </p>
          <ul className="sb-feats">
            {SB_FEATURES.map(([ic, t, tone]) => (
              <li key={t}><span className={`sb-ic ${tone}`}><Icon name={ic} size={26} /></span>{t}</li>
            ))}
          </ul>
          <div className="sb-cta">
            <a className="pill gold" href={LINKS.volunteer}>Become a volunteer <Arrow /></a>
            <a className="pill ghost" href={LINKS.donate}>Become a changer</a>
          </div>
        </div>

        <div className="sb-visual reveal">
          <img className="sb-gandhi" src={img('gandhi-sketch')} alt="Mahatma Gandhi, smiling (1931 portrait)" loading="lazy" />
          <svg className="sb-brush" viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <filter id="sb-rough" x="-5%" y="-20%" width="110%" height="140%">
                <feTurbulence type="fractalNoise" baseFrequency="0.035 0.9" numOctaves="2" seed="4" />
                <feDisplacementMap in="SourceGraphic" scale="9" />
              </filter>
            </defs>
            <g filter="url(#sb-rough)" fill="none" strokeLinecap="round">
              <path d="M40 270 C 140 150 300 70 560 22" stroke="#f08a24" strokeWidth="20" opacity=".92" />
              <path d="M90 250 C 190 150 330 92 540 56" stroke="#f6a54a" strokeWidth="7" opacity=".7" />
              <path d="M70 296 C 170 190 330 120 590 84" stroke="#3f9a3e" strokeWidth="16" opacity=".9" />
              <path d="M120 292 C 220 205 360 150 560 120" stroke="#6cb85a" strokeWidth="5" opacity=".7" />
            </g>
          </svg>
          <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
            <clipPath id="sb-blob" clipPathUnits="objectBoundingBox">
              <path d="M0.05,0.34 C0.1,0.12 0.3,0.03 0.52,0.07 C0.7,0.11 0.84,0.24 1,0.27 L1,1 L0.1,1 C0.0,0.86 -0.02,0.6 0.05,0.34 Z" />
            </clipPath>
          </svg>
          <div className="sb-photo">
            <img src={img('swachh-kids')} alt="School children in gloves picking up litter into green bags in a school garden" loading="lazy" />
          </div>
        </div>
      </div>

      <svg className="sb-village" viewBox="0 0 1440 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path d="M0 120 C 220 96 420 104 640 112 S 1060 104 1240 86 S 1400 50 1440 40 L1440 150 L0 150 Z" fill="#8cc265" opacity=".55" />
        <g fill="#3f7f2f" opacity=".75">
          {/* trees */}
          {[[40, 96, 22], [190, 104, 16], [520, 100, 20], [980, 98, 18], [1130, 92, 22]].map(([x, y, r], k) => (
            <g key={k}><rect x={x - 2} y={y} width="4" height="24" /><circle cx={x} cy={y - 4} r={r} /><circle cx={x - r * 0.7} cy={y + 4} r={r * 0.7} /><circle cx={x + r * 0.7} cy={y + 4} r={r * 0.7} /></g>
          ))}
          {/* houses */}
          {[[250, 112], [290, 106], [340, 114], [610, 110], [660, 104]].map(([x, y], k) => (
            <g key={`h${k}`}><rect x={x} y={y} width="30" height="26" /><path d={`M${x - 4} ${y} L${x + 15} ${y - 16} L${x + 34} ${y} Z`} /></g>
          ))}
          {/* temple */}
          <rect x="400" y="98" width="56" height="34" />
          <path d="M404 98 A24 24 0 0 1 452 98 Z" />
          <rect x="426" y="62" width="4" height="14" />
        </g>
        {/* two people cleaning */}
        <g fill="#2f6b26">
          <circle cx="760" cy="74" r="8" /><path d="M752 82 C 764 84 772 96 770 110 L766 132 L758 132 L760 112 L746 120 L740 132 L732 132 L740 112 C 744 98 748 88 752 82 Z" />
          <path d="M770 108 L778 126 L792 126 L790 108 Z" />
          <circle cx="830" cy="70" r="8" /><path d="M824 79 C 836 82 842 94 838 108 L842 132 L834 132 L830 112 L822 132 L814 132 L820 104 C 818 94 820 84 824 79 Z" />
          <path d="M840 96 L856 128" stroke="#2f6b26" strokeWidth="3" />
        </g>
        <path d="M0 140 C 300 126 700 132 1000 128 S 1300 110 1440 98 L1440 150 L0 150 Z" fill="#3f8a34" />
      </svg>
    </section>
  )
}

function Campaigns() {
  return (
    <section className="campaigns" id="campaigns">
      <div className="wrap">
        <div className="head reveal">
          <div>
            <Eyebrow>Help &amp; donate</Eyebrow>
            <h2>Find a cause. <em>Change a life.</em></h2>
          </div>
        </div>
        <div className="cp-grid">
          <article className="cp-feat reveal">
            <img className="cp-feat-img" src={img('campaign-girl')} alt="A smiling girl peeking out from behind a wooden post" loading="lazy" />
            <div className="cp-feat-body">
              <p className="cp-badge"><Icon name="people" size={20} /> Featured campaign</p>
              <h3>Educate rural children for a <em>better future</em></h3>
              <p className="cp-sub">Learning, values and clean habits for children in rural government schools.</p>
              <div className="cp-stats">
                <p><Icon name="handheart" size={42} /><span><b>{Math.round((125100 / 750000) * 100)}%</b> funded</span></p>
                <p><Icon name="coins" size={38} /><span>{inr(125100)} raised<br />of {inr(750000)}</span></p>
              </div>
              <a className="pill cp-btn" href={LINKS.donate}>Support this campaign <Arrow /></a>
            </div>
            <svg className="cp-wave" viewBox="0 0 900 90" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 40 C 220 90 520 0 900 30 L900 90 L0 90 Z" fill="#f2b23a" />
              <path d="M0 62 C 260 100 560 22 900 44 L900 90 L0 90 Z" fill="#3e8a35" />
            </svg>
          </article>

          <div className="cp-side">
            <article className="cp-mini reveal">
              <img src={img('child-health')} alt="A doctor checking a smiling schoolgirl with a stethoscope" loading="lazy" />
              <div className="cp-mini-body">
                <p className="cp-tag green"><Icon name="heart" size={18} /> Life-Saver</p>
                <h3>Child health &amp; wellness</h3>
                <p className="cp-pct">{Math.round((80000 / 200000) * 100)}% funded</p>
                <p className="cp-amt">{inr(80000)} raised of {inr(200000)}</p>
                <div className="cp-bar" role="progressbar" aria-valuenow={40} aria-valuemin={0} aria-valuemax={100} aria-label="40% funded"><i style={{ width: '40%' }} /></div>
                <a className="cp-out" href={LINKS.donate}>Donate now <Arrow /></a>
              </div>
              <span className="cp-deco" aria-hidden="true"><Icon name="pulse" size={84} /></span>
            </article>
            <article className="cp-mini reveal">
              <img src={img('digital-classroom')} alt="Children in a classroom watching a teacher at a digital screen" loading="lazy" />
              <div className="cp-mini-body">
                <p className="cp-tag gold"><Icon name="book" size={18} /> Support-My-School</p>
                <h3>Build a digital classroom for a rural government school</h3>
                <a className="cp-out" href={LINKS.donate}>Donate now <Arrow /></a>
              </div>
              <span className="cp-deco bottom" aria-hidden="true"><Icon name="laptop" size={84} /></span>
            </article>
          </div>
        </div>

        <h3 className="sub-h reveal">Stories that need your support</h3>
        <div className="stories">
          {STORIES.map(([cat, t, r, g, p], i) => (
            <article key={t} className="story reveal" style={{ transitionDelay: `${i * 80}ms` }}>
              <div className="ph"><img src={img(p)} alt="" loading="lazy" /><span className="cat">{cat}</span></div>
              <div className="story-body">
                <h4>{t}</h4>
                <Progress raised={r} goal={g} />
                <a className="pill sm" href={LINKS.donate}>Donate <Arrow /></a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Give() {
  const AMTS = [1000, 5000, 10000]
  const [amt, setAmt] = useState(5000)
  const [asked, setAsked] = useState(false)
  return (
    <section className="give" id="donate">
      <div className="wrap">
        <div className="give-card reveal">
          <div>
            <Eyebrow>Make the most of tax time</Eyebrow>
            <h2>Your donation. <em>Their tomorrow.</em></h2>
            <p>
              Donations to Change NGO qualify for tax benefits under Section 80G. We also help companies
              build powerful CSR, grant-making and employee engagement programs.
            </p>
            <ul className="certs" aria-label="Registrations">
              {CERTS.map(c => <li key={c}>{c}</li>)}
            </ul>
            <a className="link" href={LINKS.certificates}>View certificates <Arrow /></a>
          </div>
          <form className="donate-box" onSubmit={e => { e.preventDefault(); setAsked(true) }} aria-label="Quick donate">
            <h3>Make a donation</h3>
            <div className="amts" role="group" aria-label="Choose an amount">
              {AMTS.map(a => (
                <button key={a} type="button" aria-pressed={amt === a} onClick={() => setAmt(a)}>{inr(a)}</button>
              ))}
            </div>
            <label htmlFor="amt">Or enter a custom amount (₹)</label>
            <input id="amt" type="number" min={1} inputMode="numeric" value={amt || ''}
              onChange={e => setAmt(parseInt(e.target.value, 10) || 0)} />
            <button type="submit" className="pill gold block">
              {amt > 0 ? `Donate ${inr(amt)}` : 'Continue to donate'} <Arrow />
            </button>
            {asked
              ? <p className="give-note" role="status">Online donations open soon. To give {amt > 0 ? inr(amt) : 'today'}, call <a href="tel:08666666660">0866 666 6660</a> or email <a href="mailto:info@change.ngo?subject=Donation">info@change.ngo</a>. Your gift is eligible for 80G tax benefits.</p>
              : <small>Eligible for tax benefits under Section 80G</small>}
          </form>
        </div>
      </div>
    </section>
  )
}

function Awards() {
  return (
    <section className="awards" id="awards">
      <div className="wrap">
        <div className="center reveal">
          <Eyebrow>Change NGO announces prestigious awards every year</Eyebrow>
          <h2>Honouring people <em>who change lives</em></h2>
        </div>
        <div className="awards-grid">
          {AWARDS.map(([t, d, c, h], i) => (
            <article key={t} className="award reveal" style={{ transitionDelay: `${i * 80}ms` }}>
              <span className="trophy" aria-hidden="true">★</span>
              <h3>{t}</h3>
              <p>{d}</p>
              <a className="link" href={h}>{c} <Arrow /></a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setI(x => (x + 1) % TESTIMONIALS.length), 7000)
    return () => clearInterval(t)
  }, [i])
  const [name, role, text] = TESTIMONIALS[i]
  return (
    <section className="voices">
      <div className="wrap">
        <div className="center reveal">
          <Eyebrow>Testimonials</Eyebrow>
          <h2>Hear from <em>our community</em></h2>
        </div>
        <div className="quote-card reveal">
          <span className="qmark" aria-hidden="true">“</span>
          <blockquote key={i} className="fade" aria-live="polite">
            <p>{text}</p>
            <footer><b>{name}</b><span>{role}</span></footer>
          </blockquote>
          <div className="people" role="tablist" aria-label="Choose a testimonial">
            {TESTIMONIALS.map(([n], k) => (
              <button key={n} role="tab" aria-selected={k === i} onClick={() => setI(k)}>
                <span className="ini" aria-hidden="true">{n.replace('Dr. ', '').split(' ').map(w => w[0]).join('').slice(0, 2)}</span>{n}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Worldwide() {
  return (
    <section className="world">
      <div className="wrap">
        <div className="world-card reveal">
          <div>
            <Eyebrow light>We are worldwide</Eyebrow>
            <h2>Serving <em>everywhere</em></h2>
            <p>Wherever there’s need, we’re there. From every corner to every heart, we’re committed to making a difference.</p>
          </div>
          <ul className="countries">
            {['India', 'United Kingdom', 'Canada', 'UAE'].map(c => <li key={c}>{c}</li>)}
          </ul>
          <div className="world-cta">
            <a className="pill light" href={LINKS.volunteer}>Join our team <Arrow /></a>
            <a className="pill ghost light" href={LINKS.donate}>Donate now</a>
          </div>
        </div>
      </div>
    </section>
  )
}

function News() {
  return (
    <section className="news" id="news">
      <div className="wrap">
        <div className="head reveal">
          <div>
            <Eyebrow>Our latest news</Eyebrow>
            <h2>Stories <em>worth sharing</em></h2>
          </div>
        </div>
        <div className="news-grid">
          {NEWS.map(([d, m, t, p], i) => (
            <article key={t} className="post reveal" style={{ transitionDelay: `${i * 70}ms` }}>
              <div className="ph">
                <img src={img(p)} alt="" loading="lazy" />
                <span className="date"><b>{d}</b>{m}</span>
              </div>
              <h3>{t}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [video, setVideo] = useState(false)
  usePageEffects()
  return (
    <>
      <Header />
      <main>
        <Hero />
        <About onWatch={() => setVideo(true)} />
        <WhatWeDo />
        <Founder />
        <Swachh />
        <Campaigns />
        <Give />
        <Awards />
        <Testimonials />
        <Worldwide />
        <News />
      </main>
      <Footer />
      <MobileTabBar />
      <VideoModal open={video} onClose={() => setVideo(false)} />
    </>
  )
}
