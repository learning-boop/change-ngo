import { useState, type ReactNode } from 'react'
import {
  Arrow, CERTS, Counter, Eyebrow, Footer, HOME, Header, LINKS, STORY_VIDEO, Icon, MobileTabBar, VideoModal, img, usePageEffects,
} from './shared'

/* ---------- About page content (facts from Change NGO; placeholder text from the old site was dropped) ---------- */

const FACTS: [number | string, string, string][] = [
  [2023, '', 'Founded'],
  [13, '', 'Programs'],
  [6472, '+', 'Changers'],
  [4, '', 'Countries'],
]

const VALUES = [
  ['Vision', 'A better, safer and more equitable society — especially for those in need.'],
  ['Mission', 'Social awareness, advocacy and direct aid that reach people where it matters.'],
  ['Belief', 'Every individual deserves the opportunity to thrive.'],
  ['Way', 'Hand-in-hand with volunteers, donors and partners, building solutions that last.'],
]

const PILLARS = [
  ['people', 'Awareness', 'Campaigns like Swachh Mann that build clean habits, good citizenship and kindness from childhood.'],
  ['shield', 'Advocacy', 'Speaking up for people in need, and connecting them with the support and services meant for them.'],
  ['handheart', 'Direct aid', 'Food, health camps, education and emergency help, delivered through thirteen programs.'],
] as const

const FOUNDERS = [
  ['founder-matla', 'Dr. Matla', 'Founder', 'United Kingdom'],
  ['founder-shk', 'M. Sri Hari Krishna', 'Founder & Chairman', 'India'],
  ['founder-chandrasekhar', 'Dr. M. Chandra Sekhar', 'Founder', 'Canada'],
]

const COUNTRIES = [
  ['India', 'Headquarters in Vijayawada, Andhra Pradesh'],
  ['United Kingdom', 'Home of our UK founder'],
  ['Canada', 'Home of our Canada founder'],
  ['UAE', 'Part of our worldwide community'],
]

/** What each registration means for a donor or partner (general definitions of these Indian registrations). */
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
    <>Yes. Change NGO is a non-profit organisation founded in 2023 and based in Vijayawada, Andhra Pradesh. It holds 80G and 12A registrations, is listed with NITI Aayog and is registered to receive CSR funds. <a href="#transparency">See our registrations</a>.</>],
  ['Are my donations tax-deductible?',
    <>Donations to Change NGO are eligible for tax benefits under Section 80G of the Income Tax Act. <a href={LINKS.donate}>Make a donation</a>.</>],
  ['Where does Change NGO work?',
    <>Our headquarters and most of our programs are in Andhra Pradesh, India. Founders and supporters in the United Kingdom, Canada and the UAE help us reach further.</>],
  ['How can I volunteer?',
    <><a href={LINKS.volunteer}>Email us</a> or call <a href="tel:08666666660">0866 666 6660</a> and tell us where you’d like to help. Every hour you give helps a program reach more people.</>],
  ['Can my company partner with you on CSR?',
    <>Yes. Change NGO is registered to receive CSR funds and works with companies on CSR, grant-making and employee engagement. <a href={LINKS.partner}>Write to us about a partnership</a>.</>],
  ['How do I nominate someone for an award?',
    <>Every year we present the Life-Changer, Life-Saver and Swachh-Mann Awards. <a href={LINKS.nominate}>Email us your nomination</a>.</>],
]

/* ---------- sections ---------- */

function PageHero() {
  return (
    <section className="hero ab-hero" id="top" aria-labelledby="ab-title">
      <div className="aeth-bg"><img src={img('hero-reach')} alt="" /></div>
      <div className="aeth-shade" aria-hidden="true" />
      <div className="wrap ab-hero-copy">
        <div className="crumbs" role="navigation" aria-label="Breadcrumb"><a href={HOME}>Home</a><span aria-hidden="true">/</span><span aria-current="page">About us</span></div>
        <h1 id="ab-title">Helping Each Other<br /><span>– Can Change the World</span></h1>
        <p className="hero-sub">A non-profit for a better, safer and more equitable society, especially for those in need.</p>
      </div>
    </section>
  )
}

function WhoWeAre({ onWatch }: { onWatch: () => void }) {
  return (
    <section className="ab-who" id="who">
      <div className="wrap">
        <div className="frame reveal">
          <div className="ab-who-grid">
            <div>
              <Eyebrow>Who we are</Eyebrow>
              <h2>Small steps, <em>taken together</em></h2>
              <p className="bordered">
                Change NGO is a non-profit organisation dedicated to building a <b>better, safer and more
                equitable society</b>, especially for those in need. Since <b>2023</b> we have worked tirelessly
                on <b>social awareness, advocacy and direct aid</b>.
              </p>
              <p>
                At the heart of our mission is a firm belief that every individual deserves the opportunity
                to thrive. By working hand-in-hand with volunteers, donors and partners, we are creating
                sustainable, long-lasting solutions that pave the way for a brighter tomorrow.
              </p>
              <div className="cta">
                <a className="pill" href={LINKS.donate}>Donate now <Arrow /></a>
                {STORY_VIDEO && <button className="pill ghost" onClick={onWatch}><span aria-hidden="true">▶</span> Watch our story</button>}
              </div>
            </div>
            <div className="ab-who-media">
              <div className="about-photo"><img src={img('food-distribution')} alt="A Change NGO volunteer handing a food packet to an elderly man" /></div>
              <a className="ab-call" href="tel:08666666660">
                <span className="ab-call-ic" aria-hidden="true">☎</span>
                <span><small>Call any time</small><b>0866 666 6660</b></span>
              </a>
            </div>
          </div>
          <ul className="ab-facts" aria-label="Change NGO at a glance">
            {FACTS.map(([n, s, l]) => (
              <li key={l}><strong>{typeof n === 'number' && n !== 2023 ? <Counter to={n} suffix={s} /> : n}</strong><span>{l}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Purpose() {
  return (
    <section className="ab-purpose">
      <div className="wrap">
        <div className="center reveal">
          <Eyebrow>Our purpose</Eyebrow>
          <h2>What guides <em>every step</em></h2>
        </div>
        <ul className="ab-values">
          {VALUES.map(([t, d], i) => (
            <li key={t} className="reveal" style={{ transitionDelay: `${i * 70}ms` }}>
              <span className="num">0{i + 1}</span><h3>{t}</h3><p>{d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Pillars() {
  return (
    <section className="ab-pillars">
      <div className="wrap">
        <div className="ab-pillars-card reveal">
          <div className="ab-pillars-head">
            <Eyebrow light>How we work</Eyebrow>
            <h2>Three ways we <em>create change</em></h2>
            <p>Every program we run is built on one or more of these.</p>
          </div>
          <ol>
            {PILLARS.map(([ic, t, d]) => (
              <li key={t}><span className="badge"><Icon name={ic} /></span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
          <a className="pill light" href="/#programs">See our programs <Arrow /></a>
        </div>
      </div>
    </section>
  )
}

function Founders() {
  return (
    <section className="ab-founders" id="founders">
      <div className="wrap">
        <div className="center reveal">
          <Eyebrow>Our founders</Eyebrow>
          <h2>The people who <em>started it</em></h2>
          <p className="intro">Change NGO was founded by three people across three countries, united by one idea: that small steps, taken together, change lots of lives.</p>
        </div>
        <div className="ab-founder-grid">
          {FOUNDERS.map(([p, name, role, where], i) => (
            <article key={name} className="card ab-founder reveal" style={{ transitionDelay: `${i * 80}ms` }}>
              <div className="ph"><img src={img(p)} alt={`${name}, ${role}, Change NGO`} loading="lazy" /></div>
              <h3>{name}</h3>
              <p className="role">{role}</p>
              <p className="where"><span aria-hidden="true">◆</span> {where}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function WhereWeWork() {
  return (
    <section className="ab-where">
      <div className="wrap">
        <div className="world-card reveal">
          <div>
            <Eyebrow light>Where we work</Eyebrow>
            <h2>Rooted in India, <em>supported worldwide</em></h2>
            <p>Wherever there’s need, we’re there. From every corner to every heart, we’re committed to making a difference.</p>
          </div>
          <ul className="ab-countries">
            {COUNTRIES.map(([c, d]) => <li key={c}><b>{c}</b><span>{d}</span></li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Transparency() {
  return (
    <section className="ab-trust" id="transparency">
      <div className="wrap">
        <div className="head reveal">
          <div>
            <Eyebrow>Transparency</Eyebrow>
            <h2>Registered, verified <em>&amp; accountable</em></h2>
          </div>
        </div>
        <ul className="ab-certs">
          {CERTS.map((c, i) => (
            <li key={c} className="reveal" style={{ transitionDelay: `${(i % 4) * 60}ms` }}>
              <b>{c}</b><span>{CERT_NOTES[c]}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="ab-faq" id="faq">
      <div className="wrap ab-faq-grid">
        <div className="reveal">
          <Eyebrow>Questions</Eyebrow>
          <h2>Things people <em>often ask</em></h2>
          <p className="intro">Can’t find what you’re looking for? Call <a href="tel:08666666660">0866 666 6660</a> or email <a href="mailto:info@change.ngo">info@change.ngo</a>.</p>
        </div>
        <div className="ab-qs reveal">
          {FAQ.map(([q, a], i) => (
            <div key={q} className={`ab-q${open === i ? ' open' : ''}`}>
              <h3>
                <button aria-expanded={open === i} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(o => (o === i ? -1 : i))}>
                  {q}<span className="plus" aria-hidden="true" />
                </button>
              </h3>
              <div className="ab-a" id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={open !== i}>
                <p>{a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function AboutPage() {
  const [video, setVideo] = useState(false)
  usePageEffects()
  return (
    <>
      <Header />
      <main>
        <PageHero />
        <WhoWeAre onWatch={() => setVideo(true)} />
        <Purpose />
        <Pillars />
        <Founders />
        <WhereWeWork />
        <Transparency />
        <Faq />
      </main>
      <Footer />
      <MobileTabBar />
      <VideoModal open={video} onClose={() => setVideo(false)} />
    </>
  )
}
