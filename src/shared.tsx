/* Shared building blocks for every Change NGO page: data, helpers, header, footer, donate bar, video modal. */
import { useEffect, useRef, useState, type ReactNode } from 'react'

import './logo.css'

/** The logo, with the globe inside the "C" turning slowly (styles: logo.css).
    `className` goes on the logo picture itself, so existing logo sizes still apply. */
export function Logo({ className, width = 512, height = 160, lazy }: { className?: string; width?: number | string; height?: number | string; lazy?: boolean }) {
  return (
    <span className="logo-mark">
      <img className={`logo-base${className ? ' ' + className : ''}`} src="/images/logo-base.webp" alt="Change NGO" width={width} height={height} loading={lazy ? 'lazy' : undefined} />
      <img className="logo-globe" src="/images/logo-globe.webp" alt="" aria-hidden="true" width="55" height="55" />
    </span>
  )
}

/** Local, optimised photos in public/images (saved in colour; CSS shows them black & white). */
export const img = (name: string) => `/images/${name}.webp`

/* ---------- content (taken from change.ngo) ---------- */

/** Pages built in this project. Nothing links to the old change.ngo website. */
export const HOME = '/'
export const ABOUT_PAGE = '/about'
/** The other pages: one .html file each in the project folder, all drawn by src/pages-main.tsx. */
export const PAGE = { involved: '/get-involved', give: '/give', contact: '/contact', gallery: '/gallery', press: '/press', people: '/people', awards: '/awards', partners: '/partners', transparency: '/transparency', guidelines: '/guidelines', privacy: '/privacy', terms: '/terms', credits: '/credits', sitemap: '/sitemap' }

/** Where each call to action goes. Pages that don't exist here yet point to a section or an email instead. */
export const mail = (subject: string) => `mailto:info@change.ngo?subject=${encodeURIComponent(subject)}`
export const LINKS = {
  donate: '/#donate',              // the donation box on the home page
  volunteer: `${PAGE.involved}#volunteer`,
  partner: `${PAGE.involved}#corporate`,
  nominate: `${PAGE.awards}#nominate`,
  contact: '#contact',             // contact details in the footer of every page
  programs: '/#programs',
  campaigns: '/#campaigns',
  news: '/#news',
  certificates: `${ABOUT_PAGE}#transparency`,
}

/** The "Watch our story" video, stored in this project (public/video/). Set to '' to hide the Watch buttons. */
export const STORY_VIDEO: string = '/video/our-story.mp4'

export type NavItem = { label: string; href?: string; items?: [string, string][] }
export const NAV: NavItem[] = [
  { label: 'About Us', items: [['Who we are', `${ABOUT_PAGE}#who`], ['Founders', `${ABOUT_PAGE}#founders`], ['Transparency', `${ABOUT_PAGE}#transparency`], ['Questions', `${ABOUT_PAGE}#faq`]] },
  { label: 'Our Work', items: [['What we do', LINKS.programs], ['Swachh Mann', '/#swachh'], ['Awards', '/#awards'], ['News & stories', LINKS.news]] },
  { label: 'Campaigns', href: LINKS.campaigns },
  { label: 'Get Involved', items: [['Donate', LINKS.donate], ['Volunteer', LINKS.volunteer], ['Partner with us (CSR)', LINKS.partner], ['Nominate for an award', LINKS.nominate]] },
  { label: 'Contact', href: LINKS.contact },
]


export const CERTS = ['80G', '12A', 'NITI Aayog', 'CSR', 'ISO', 'UDYAM', 'e-Anudaan', 'TAN']

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

/* ---------- small helpers ---------- */

/**
 * The site is black and white until you point at a section (CSS :hover). Touch screens can't hover,
 * so there the section crossing the middle of the screen gets `in-focus` and shows in colour.
 */
export function useTouchColour() {
  useEffect(() => {
    const touch = window.matchMedia('(hover: none)')
    if (!touch.matches || !('IntersectionObserver' in window)) return
    const els = document.querySelectorAll<HTMLElement>('main > section, .site-foot, .fx-own')
    const io = new IntersectionObserver(
      entries => entries.forEach(en => en.target.classList.toggle('in-focus', en.isIntersecting)),
      { rootMargin: '-25% 0px -25% 0px' }, // colour zone: the middle half of the screen
    )
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
}

export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('.reveal')
    if (!('IntersectionObserver' in window)) {
      els.forEach(e => e.classList.add('in'))
      return
    }
    const io = new IntersectionObserver(
      entries => entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target) }
      }),
      { threshold: 0.12 },
    )
    els.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [])
}

export function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [val, setVal] = useState(to < 100 || to === 2023 ? to : 0)
  useEffect(() => {
    if (to < 100 || to === 2023) return
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setVal(to); return }
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const tick = (t: number) => {
        const p = Math.min(1, Math.max(0, (t - start) / 1400)) // rAF time can be a little before start
        setVal(Math.round(to * (1 - Math.pow(1 - p, 3))))
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [to])
  return <span ref={ref}>{to === 2023 ? val : val.toLocaleString('en-IN')}{suffix}</span>
}

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`eyebrow${light ? ' light' : ''}`}>
      <span aria-hidden="true">✦</span>{children}<span aria-hidden="true">✦</span>
    </p>
  )
}

export function Progress({ raised, goal, dark = false }: { raised: number; goal: number; dark?: boolean }) {
  const pct = Math.round((raised / goal) * 100)
  return (
    <div className={`progress${dark ? ' dark' : ''}`}>
      <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${pct}% funded`}>
        <i style={{ width: `${pct}%` }} />
      </div>
      <p><b>{pct}%</b> funded · {inr(raised)} raised of {inr(goal)}</p>
    </div>
  )
}

export const ICONS: Record<string, ReactNode> = {
  food: <path d="M4 12h16a8 8 0 0 1-16 0Zm3-4c0-2 2-2 2-4m3 4c0-2 2-2 2-4m3 4c0-2 2-2 2-4" />,
  health: <path d="M3 12h4l2-5 4 10 2-5h6" />,
  book: <path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5m0-14.5c2-1.5 5-2 8-1.5V19c-3-.5-6 0-8 1.5m0-14.5v14.5" />,
  shield: <path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Zm-3 9 2 2 4-4" />,
  people: <path d="M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-6 1.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Zm12 0a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4ZM6.5 19.5v-1.5a5.5 5.5 0 0 1 11 0v1.5M2 18.5v-.8A3.8 3.8 0 0 1 5.8 14M22 18.5v-.8a3.8 3.8 0 0 0-3.8-3.7" />,
  handheart: <path d="M12 9.5c-1.6-1.5-4-2.8-4-4.6A2.1 2.1 0 0 1 12 4a2.1 2.1 0 0 1 4 .9c0 1.8-2.4 3.1-4 4.6ZM3 14h3l4.5 1.6c.8.3 1 1.3.4 1.8-.4.3-.9.4-1.4.2L7 16.8m-4 4.2h3.5l6 1.5L21 18c.7-.5.7-1.5 0-2-.5-.4-1.1-.4-1.6-.1L15 18" />,
  summit: <path d="M2 20.5 8.5 11l3.6 4.6 2.6-3.2L22 20.5M8.5 11V3.5m0 0 5 1.7-5 1.8" />,
  leaf: <path d="M5 19c0-8 5-14 15-15 0 9-5 15-13 15H5Zm0 0 9-9" />,
  broom: <path d="M14.5 4.5 19.5 9.5M9 10l5 5m-8.5-1.5L10 9l5 5-4.5 4.5c-1.5 1.5-4 1.8-6.5 1.5-.3-2.5 0-5 1.5-6.5ZM4 20l3-3m-1 3 2.5-2.5M3.5 17.5 6 15M17 3l1.5 1.5M20 6l1.5 1.5" />,
  sprout: <path d="M12 21v-9m0 0c0-4-3-6-7-6 0 4 3 6 7 6Zm0-2c0-3.5 2.5-6 7-6 0 4-3 6-7 6ZM7 21h10" />,
  coins: <path d="M12 7c4.4 0 8-1.1 8-2.5S16.4 2 12 2 4 3.1 4 4.5 7.6 7 12 7Zm-8-2.5v5C4 10.9 7.6 12 12 12s8-1.1 8-2.5v-5m-16 5v5c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-5m-16 5v5c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-5" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.3 4.2 4.2 0 0 1 19.5 10C19.5 15.4 12 20 12 20Z" />,
  pulse: <path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.3 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10ZM3 12h4l1.6-3 2.4 6 2-4h8" />,
  laptop: <path d="M5 16V7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v9M3 16h18l-1.5 3h-15L3 16Z" />,
  home: <path d="M3.5 11 12 4l8.5 7M5.5 9.5V20h5v-5.5h3V20h5V9.5" />,
  grid: <path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" />,
  megaphone: <path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1Zm12-1.5a4.5 4.5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12" />,
  dots: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3.2" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  left: <path d="m15 18-6-6 6-6" />,
  right: <path d="m9 6 6 6-6 6" />,
  out: <path d="M7 17 17 7M8 7h9v9" />,
}
export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}
export const Arrow = () => <span className="arw" aria-hidden="true">→</span>

/* Change NGO's social profiles. YouTube: the @changengo channel (videos such as "Food Distribution in
   Ongole by changengo"); CHECK WITH THE CLIENT that this is their channel. */
export const SOCIAL: [string, string, ReactNode][] = [
  ['Facebook', 'https://www.facebook.com/changengoindia',
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9Z" />],
  ['X (Twitter)', 'https://twitter.com/changengoindia',
    <path d="M17.8 3h3l-6.6 7.6L22 21h-6.1l-4.8-6.3L5.6 21h-3l7.1-8.1L2.2 3h6.2l4.3 5.7L17.8 3Zm-1 16.2h1.7L7.3 4.7H5.5l11.3 14.5Z" />],
  ['Instagram', 'https://www.instagram.com/indiachangengo/',
    <path d="M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6Zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2Zm6.1-8.1a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21.4 8c-.1-1.5-.4-2.8-1.5-3.9S17.5 2.7 16 2.6c-1.5-.1-6.5-.1-8 0-1.5.1-2.8.4-3.9 1.5S2.7 6.5 2.6 8c-.1 1.5-.1 6.5 0 8 .1 1.5.4 2.8 1.5 3.9s2.4 1.4 3.9 1.5c1.5.1 6.5.1 8 0 1.5-.1 2.8-.4 3.9-1.5s1.4-2.4 1.5-3.9c.1-1.5.1-6.5 0-8Zm-2 9.7a3.2 3.2 0 0 1-1.8 1.8c-1.3.5-4.3.4-5.6.4s-4.4.1-5.6-.4a3.2 3.2 0 0 1-1.8-1.8c-.5-1.3-.4-4.3-.4-5.7s-.1-4.4.4-5.6a3.2 3.2 0 0 1 1.8-1.8c1.3-.5 4.3-.4 5.6-.4s4.4-.1 5.6.4a3.2 3.2 0 0 1 1.8 1.8c.5 1.3.4 4.3.4 5.6s.1 4.4-.4 5.7Z" />],
  ['YouTube', 'https://www.youtube.com/@changengo',
    <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3L10 15Z" fillRule="evenodd" />],
]

/** App-style tab bar for phones: Home, Programs, a raised gold Donate button, Campaigns, More (opens the menu).
 *  The tab for the section on screen is highlighted. Hidden on larger screens (see .tabbar in styles.css). */
const TABS = [
  { id: 'top', label: 'Home', icon: 'home', href: `${HOME}#top` },
  { id: 'programs', label: 'Programs', icon: 'grid', href: LINKS.programs },
  { id: 'donate', label: 'Donate', icon: 'heart', href: LINKS.donate },
  { id: 'campaigns', label: 'Campaigns', icon: 'megaphone', href: LINKS.campaigns },
] as const
export function MobileTabBar() {
  const [active, setActive] = useState<string>('top')
  useEffect(() => {
    const els = TABS.map(t => document.getElementById(t.id)).filter((e): e is HTMLElement => !!e)
    if (!els.length) return
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) setActive(en.target.id) })
    }, { rootMargin: '-45% 0px -50% 0px' })
    els.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [])
  const [home, programs, donate, campaigns] = TABS
  const tab = (t: typeof TABS[number]) => (
    <a key={t.id} href={t.href} className={`tab${active === t.id ? ' on' : ''}`} aria-current={active === t.id ? 'location' : undefined}>
      <Icon name={t.icon} size={24} /><span>{t.label}</span>
    </a>
  )
  return (
    <div className="tabbar" role="navigation" aria-label="Quick links">
      {tab(home)}{tab(programs)}
      <a href={donate.href} className={`tab tab-donate${active === 'donate' ? ' on' : ''}`}>
        <span className="tab-disc"><Icon name="heart" size={26} /></span><span>Donate</span>
      </a>
      {tab(campaigns)}
      <button type="button" className="tab" onClick={() => window.dispatchEvent(new Event('change:open-menu'))} aria-label="More: open the menu">
        <Icon name="dots" size={24} /><span>More</span>
      </button>
    </div>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const [dd, setDd] = useState<string | null>(null)
  // the phone tab bar's "More" button opens this menu
  useEffect(() => {
    const openMenu = () => setOpen(true)
    window.addEventListener('change:open-menu', openMenu)
    return () => window.removeEventListener('change:open-menu', openMenu)
  }, [])
  // close an open dropdown with Escape or a click outside it
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setDd(null); setOpen(false) } }
    const click = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('.dd')) setDd(null) }
    document.addEventListener('keydown', key)
    document.addEventListener('click', click)
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('click', click) }
  }, [])
  const close = () => { setOpen(false); setDd(null) }
  const onHero = !scrolled && !open
  return (
    <header className={`${scrolled ? 'scrolled' : ''}${open ? ' open' : ''}${onHero ? ' on-hero' : ''}`}>
      <div className="bar wrap">
        <a className="logo" href={HOME} aria-label="Change NGO home">
          <Logo width="154" height="48" />
        </a>
        <nav aria-label="Main" id="mainnav">
          {NAV.map(item => item.items ? (
            <div key={item.label} className={`dd${dd === item.label ? ' show' : ''}`}>
              <button type="button" aria-expanded={dd === item.label} onClick={() => setDd(d => d === item.label ? null : item.label)}>
                {item.label} <Icon name="chevron" size={15} />
              </button>
              <ul className="dd-menu">
                {item.items.map(([l, h]) => <li key={l}><a href={h} onClick={close}>{l}</a></li>)}
              </ul>
            </div>
          ) : (
            <a key={item.label} href={item.href} onClick={close}>{item.label}</a>
          ))}
        </nav>
        <span className="divider" aria-hidden="true" />
        <div className="actions">
          <a className="pill gold donate" href={LINKS.donate}>Donate now</a>
          <button className="menu" aria-expanded={open} aria-controls="mainnav" aria-label="Menu" onClick={() => setOpen(o => !o)}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="site-foot" id="contact">
      <div className="wrap">
        <div className="foot-cta">
          <h2>One small step. <em>Lots of lives.</em></h2>
          <div className="cta">
            <a className="pill light" href={LINKS.donate}>Donate now <Arrow /></a>
            <a className="pill ghost light" href={LINKS.volunteer}>Become a volunteer</a>
          </div>
        </div>
        <div className="foot-grid">
          <div>
            <Logo className="foot-logo" width="160" height="50" lazy />
            <p>A non-profit organisation dedicated to building a better, safer and more equitable society, especially for those in need.</p>
            <ul className="social" aria-label="Social media">
              {SOCIAL.map(([n, href, icon]) => (
                <li key={n}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Change NGO on ${n}`}>
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">{icon}</svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Get in touch</h3>
            <p>30-20-31/A, Nehru Street, Sitaramapuram,<br />Vijayawada – 520004,<br />Andhra Pradesh, India</p>
            <p><a href="tel:08666666660">0866 666 6660</a><br /><a href="mailto:info@change.ngo">info@change.ngo</a></p>
          </div>
          <div>
            <h3>Quick links</h3>
            <ul className="links">
              {[['About us', ABOUT_PAGE], ['What we do', LINKS.programs], ['Campaigns', LINKS.campaigns], ['News & stories', LINKS.news], ['Transparency', LINKS.certificates], ['Founders', `${ABOUT_PAGE}#founders`]].map(([l, h]) => (
                <li key={l}><a href={h}>{l}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Get involved</h3>
            <ul className="links">
              {[['Donate now', LINKS.donate], ['Volunteer', LINKS.volunteer], ['Partner with us', LINKS.partner], ['Nominate someone', LINKS.nominate]].map(([l, h]) => (
                <li key={l}><a href={h}>{l}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="legal">
          <p>© 2026 Change NGO · UK, India, Canada · All rights reserved.</p>
          <p className="motto">✦ A small step changes lots of lives ✦</p>
        </div>
      </div>
    </footer>
  )
}

export function VideoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="video" onClose={onClose} onClick={e => { if (e.target === ref.current) onClose() }}>
      <button className="x" onClick={onClose} aria-label="Close video">×</button>
      {open && STORY_VIDEO && <video src={STORY_VIDEO} controls autoPlay playsInline />}
    </dialog>
  )
}

/** Scroll-reveal + colour-on-touch, used by every page. */
export function usePageEffects() {
  useReveal()
  useTouchColour()
}
