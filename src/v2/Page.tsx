import { useEffect, useState, type ReactNode } from 'react'
import { HOME, img, useReveal, useTouchColour } from '../shared'
import { DonateForm } from './Donate'
import { Footer, Header, TabBar, ToTop, WhatsApp } from './Home'
import { JoinForm } from './Join'
import { Cursor, Words, settleOn, useMotion } from './motion'

/* ============================================================
   The frame of every smaller page (Get involved, Ways to give,
   Contact, Photo gallery, Press, People, Awards, Partners,
   Transparency, Guidelines, Privacy, Terms, Credits, Sitemap): the header, footer,
   phone tab bar and the two forms, with the page's own words between.
   Styles: pages.css. To add a page: an .html file in the project
   folder, a line in src/pages-main.tsx and one in vite.config.ts.
   ============================================================ */
export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  useReveal()
  useTouchColour()
  useMotion()
  // arriving with an address like /give#child: go there once the page is drawn
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id || !document.getElementById(id)) return
    let stop = () => {}
    const go = () => {
      // the browser looked for this place before the page was drawn: ask again, so its :target style shows
      if (!document.getElementById(id)?.matches(':target')) window.location.replace(`#${id}`)
      stop = settleOn(id)
    }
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
      <main id="main" className={`fx-main pg ${className}`}>{children}</main>
      <Footer base={HOME} />
      <ToTop />
      <WhatsApp />
      <TabBar openMenu={() => setOpen(true)} base={HOME} />
      <DonateForm />
      <JoinForm />
    </>
  )
}

/** The top of a page: where you are, the title (its second half gets the yellow stroke), a line or two, and a photo. */
export function PageHead({ here, title, mark, children, photo, pos, dark }: { here: string; title: string; mark: string; children?: ReactNode; photo?: string; pos?: string; dark?: boolean }) {
  return (
    <section className={`pg-head${photo ? ' has-ph' : ''}${dark ? ' dark' : ''}`} id="top" aria-labelledby="pg-title">
      <div className="pg-head-in">
        <nav className="pg-crumbs" aria-label="You are here"><a href={HOME}>Home</a><span aria-hidden="true">/</span><span aria-current="page">{here}</span></nav>
        <h1 id="pg-title" className="fx-split fx-in"><Words t={title} /><em><Words t={mark} start={title.split(' ').length} /></em></h1>
        {children}
      </div>
      {photo && <div className="pg-head-ph"><img src={img(photo)} alt="" style={{ objectPosition: pos }} /></div>}
    </section>
  )
}
