import { useEffect, useMemo, useRef, useState } from 'react'
import { SOCIAL, img } from '../shared'
import { CAUSES, type Cause } from './data'
import { openDonate } from './Donate'
import { I } from './icons'
import { qr } from './qr'

/* ============================================================
   The share card of a cause: its photo and name, a QR code, the social
   buttons and "Copy link". openShare(cause) opens it from anywhere.
   The link and the QR code open the website with the donate form ready
   for that cause (see useSharedCause).
   ============================================================ */
const SITE = 'https://change-ngo.vercel.app'
/** On our own computer (localhost) the link still points at the real website. */
const linkOf = (c: Cause) => `${/^(localhost|127\.|\[)/.test(location.hostname) ? SITE : location.origin}/?cause=${c.id}#donate`

export const openShare = (c: Cause) => window.dispatchEvent(new CustomEvent('cn-share', { detail: c }))

/** Arriving from a shared link: open the donate form for that cause. */
export function useSharedCause() {
  useEffect(() => {
    const c = CAUSES.find(x => x.id === new URLSearchParams(location.search).get('cause'))
    if (!c) return
    const t = window.setTimeout(() => openDonate(c.title), 900)
    return () => window.clearTimeout(t)
  }, [])
}

const logo = (name: string) => SOCIAL.find(s => s[0].startsWith(name))![2]
const IN = 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.129 2.062 2.062 0 0 1 0 4.129zm1.782 13.019H3.555V9h3.564v11.452z'

function QrCode({ text }: { text: string }) {
  const { n, d } = useMemo(() => {
    const m = qr(text)
    return { n: m.length, d: m.map((r, y) => r.map((b, x) => (b ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('') }
  }, [text])
  return <svg className="qr" viewBox={`-4 -4 ${n + 8} ${n + 8}`} role="img" aria-label="QR code that opens this cause" shapeRendering="crispEdges"><path d={d} /></svg>
}

export function ShareCard() {
  const dlg = useRef<HTMLDialogElement>(null)
  const [c, setC] = useState<Cause | null>(null)
  const [copied, setCopied] = useState<'' | 'yes' | 'no'>('')
  useEffect(() => {
    const on = (e: Event) => {
      setC((e as CustomEvent<Cause>).detail); setCopied('')
      document.querySelector('.fx-cursor')?.classList.remove('on')
      dlg.current?.showModal()
    }
    window.addEventListener('cn-share', on)
    return () => window.removeEventListener('cn-share', on)
  }, [])
  const shut = () => dlg.current?.close()
  const url = c ? linkOf(c) : ''
  const u = encodeURIComponent(url), words = c ? `${c.title}. Join our charity drive: visit the link to donate and make a difference.` : ''
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied('yes') } catch { setCopied('no') }
  }
  return (
    <dialog ref={dlg} className="fx-sh" aria-labelledby="sh-title" onClick={e => { if (e.target === e.currentTarget) shut() }}>
      {c && (
        <div className="fx-sh-in">
          <button type="button" className="fx-sh-x" onClick={shut} aria-label="Close"><I n="close" size={22} stroke={2.2} /></button>
          <div className="ph"><img src={img(c.photo)} alt="" style={c.pos ? { objectPosition: c.pos } : undefined} /></div>
          <p className="kind">Your kindness</p>
          <h2 id="sh-title">{c.title}</h2>
          <QrCode text={url} />
          <p className="scan">Scan to donate</p>
          <p className="say">Join our charity drive. Visit the link to donate and make a difference!</p>
          <p className="by">Share this cause</p>
          <ul>
            <li><a href={`https://wa.me/?text=${encodeURIComponent(`${words} ${url}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp"><I n="whatsapp" size={22} stroke={1.8} /></a></li>
            <li><a href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">{logo('Facebook')}</svg></a></li>
            <li><a href={`https://twitter.com/intent/tweet?url=${u}&text=${encodeURIComponent(words)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X (Twitter)"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">{logo('X')}</svg></a></li>
            <li><a href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d={IN} fill="currentColor" /></svg></a></li>
          </ul>
          <button type="button" className={`copy${copied === 'yes' ? ' ok' : ''}`} onClick={copy}><I n={copied === 'yes' ? 'check' : 'copy'} size={18} stroke={2} /><span aria-live="polite">{copied === 'yes' ? 'Link copied' : 'Copy link'}</span></button>
          {copied === 'no' && <p className="url">Copy this link: <span>{url}</span></p>}
        </div>
      )}
    </dialog>
  )
}
