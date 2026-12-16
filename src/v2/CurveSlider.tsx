import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { I } from './icons'
import { img } from '../shared'
import { canMove } from './motion'

/* ============================================================
   A row of wide photos that bends inwards at the top and bottom.
   Drag it sideways (or use the arrows): the photo in the middle
   is the chosen one, its name is written under the curve and its
   round button opens it. It goes round without an end, and moves
   on by itself until the visitor takes over.
   ============================================================ */

export type CurveItem = { name: string; sub: string; photo: string; pos?: string }
const EVERY = 4800

export default function CurveSlider({ items, label, noun, open }: { items: CurveItem[]; label: string; noun: string; open: (k: number) => void }) {
  // a short list is repeated, so there is always a photo on both sides
  const slides = useMemo(() => {
    const out: { it: CurveItem; copy: number }[] = []
    for (let copy = 0; items.length && (copy === 0 || out.length < 5); copy++) items.forEach(it => out.push({ it, copy }))
    return out
  }, [items])
  const n = slides.length
  const stage = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const go = useRef<(to: number, by?: boolean) => void>(() => {})
  const dragged = useRef(false)
  const [cur, setCur] = useState(0)
  const [auto, setAuto] = useState(true)      // until the visitor drags or presses an arrow
  const [hold, setHold] = useState(false)     // the mouse or the keyboard is on it
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = stage.current, ul = list.current
    if (!el || !ul || !n) return
    const li = [...ul.children] as HTMLElement[]
    let pos = 0, target = 0, step = 1, raf = 0, last = 0, shown = 0
    let drag: { id: number; x: number; y: number; from: number; px: number; t: number; v: number; live: boolean } | null = null

    const place = () => {
      li.forEach((c, i) => {
        const d = ((i - pos + n / 2) % n + n) % n - n / 2   // the nearest way round
        const far = Math.abs(d) > 2.2
        c.style.visibility = far ? 'hidden' : ''
        if (!far) c.style.transform = `translate3d(calc(-50% + ${(d * step).toFixed(1)}px),0,0)`
      })
      const k = ((Math.round(pos) % n) + n) % n
      if (k !== shown) { shown = k; setCur(k) }
    }
    const frame = (now: number) => {
      raf = 0
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      if (!drag?.live) pos += (target - pos) * (1 - Math.exp(-dt * 7))
      if (!drag?.live && Math.abs(target - pos) < 0.0008) { pos = target = ((target % n) + n) % n; last = 0; place(); return }
      place()
      raf = requestAnimationFrame(frame)
    }
    const run = () => { if (!raf) raf = requestAnimationFrame(frame) }
    const size = () => {
      const gap = parseFloat(getComputedStyle(ul).columnGap) || 16
      step = li[0].offsetWidth + gap
      place()
    }
    setCur(0)
    size()
    const ro = new ResizeObserver(size)
    ro.observe(el)

    go.current = (to, by) => {   // to slide `to`, the shorter way round; or `by` so many slides
      const t = Math.round(target)
      target = by ? t + to : t + (((to - t + n / 2) % n + n) % n - n / 2)
      if (canMove()) run(); else { pos = target; place() }
    }
    const down = (e: PointerEvent) => {
      dragged.current = false
      if (e.pointerType === 'mouse' && e.button !== 0) return
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pos, px: e.clientX, t: e.timeStamp, v: 0, live: false }
    }
    const move = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y
      if (!drag.live) {
        if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return }   // an up or down swipe scrolls the page
        drag.live = true; drag.from = pos; drag.x = e.clientX
        dragged.current = true
        setAuto(false)
        el.setPointerCapture(e.pointerId); el.classList.add('held')
      }
      const dt = Math.max(1, e.timeStamp - drag.t)
      drag.v = drag.v * 0.6 + ((e.clientX - drag.px) / dt) * 0.4
      drag.px = e.clientX; drag.t = e.timeStamp
      pos = drag.from - (e.clientX - drag.x) / step
      run()
    }
    const up = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return
      if (drag.live) {
        const fling = e.timeStamp - drag.t > 90 ? 0 : -drag.v * 220 / step
        const start = Math.round(drag.from)
        target = Math.round(pos + Math.max(-1, Math.min(1, fling)))
        // a short but clear pull still moves on by one
        if (target === start && Math.abs(pos - drag.from) > 0.12) target = start + Math.sign(pos - drag.from)
        if (!canMove()) pos = target
      }
      drag = null
      el.classList.remove('held')
      run()
    }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    return () => {
      cancelAnimationFrame(raf); ro.disconnect()
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up)
    }
  }, [slides, n])

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!auto || hold || !seen || n < 2 || !canMove()) return
    const t = window.setTimeout(() => go.current(1, true), EVERY)
    return () => window.clearTimeout(t)
  }, [auto, hold, seen, cur, n])

  const press = useCallback((to: number, by = false) => { setAuto(false); go.current(to, by) }, [])
  const it = slides[Math.min(cur, n - 1)]?.it
  if (!it) return null
  const nth = items.indexOf(it) + 1
  return (
    <div className="fx-cv" role="group" aria-roledescription="carousel" aria-label={label}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onFocus={e => { if (e.target.matches(':focus-visible')) setHold(true) }} onBlur={() => setHold(false)}>
      <div ref={stage} className="fx-cv-stage" data-cursor="Drag">
        <ul ref={list}>
          {slides.map(({ it: s, copy }, i) => (
            <li key={s.name + copy} className={`fx-cv-slide${i === cur ? ' on' : ''}`} aria-hidden={i !== cur}>
              <img src={img(s.photo)} alt="" draggable={false} loading="lazy" style={s.pos ? { objectPosition: s.pos } : undefined} />
              <button type="button" tabIndex={i === cur ? 0 : -1} aria-haspopup={i === cur ? 'dialog' : undefined}
                aria-label={i === cur ? `${s.name}: ${s.sub}. Read more` : `Show ${s.name}`}
                onClick={e => { if (dragged.current && e.detail) return; if (i === cur) open(items.indexOf(s)); else press(i) }}>
                <span aria-hidden="true"><I n="arrow" size={30} stroke={2} /></span>
              </button>
            </li>
          ))}
        </ul>
        <svg className="top" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0-1V0Q50 20 100 0V-1Z" /></svg>
        <svg className="bot" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 11V10Q50-10 100 10V11Z" /></svg>
      </div>
      <div className="fx-cv-foot">
        <button type="button" aria-label={`Previous ${noun}`} onClick={() => press(-1, true)}><I n="left" size={22} stroke={2.2} /></button>
        <div className="fx-cv-name" aria-live={auto ? 'off' : 'polite'}>
          <div key={it.name}>
            <h3>{it.name}</h3>
            <p>{it.sub}</p>
          </div>
          <small>{nth} / {items.length}</small>
        </div>
        <button type="button" aria-label={`Next ${noun}`} onClick={() => press(1, true)}><I n="right" size={22} stroke={2.2} /></button>
      </div>
    </div>
  )
}
