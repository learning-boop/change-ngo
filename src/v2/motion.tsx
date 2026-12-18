import { Fragment, useEffect, useRef, type CSSProperties, type RefObject } from 'react'

/* ============================================================
   Motion for the editorial home page (styles: home-motion.css).
   - html.mo is set before the first paint when the visitor has
     not asked for reduced motion; every "start hidden" state in
     the CSS hangs off it, so without it everything simply shows.
   - .fx-in elements get .in once they scroll into view.
   - [data-par] elements get --par (-1 … 1) as they cross the
     screen, for parallax.
   - .fx-lit words light up one by one as the quote scrolls by.
   - .fx-progress and the back-to-top ring show how far down the page you are.
   - [data-magnet] buttons lean toward the mouse.
   ============================================================ */

export const canMove = () => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
if (canMove()) document.documentElement.classList.add('mo')

/** Go to a section and stay on it while the page above it is still growing (pictures loading),
    until the visitor scrolls, taps or types, or after 5 seconds. Returns a stop function. */
export function settleOn(id: string) {
  const until = performance.now() + 5000, ev = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  let t = 0
  const stop = () => { clearTimeout(t); ev.forEach(e => window.removeEventListener(e, stop)) }
  const step = () => {
    const el = document.getElementById(id)
    if (!el || performance.now() > until) return stop()
    el.scrollIntoView({ behavior: 'instant' })   // does nothing when it is already there
    t = window.setTimeout(step, 80)
  }
  ev.forEach(e => window.addEventListener(e, stop, { passive: true }))
  step()
  return stop
}

export function useMotion() {
  useEffect(() => {
    if (!canMove()) return
    const root = document.documentElement
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }), { threshold: 0.15 })
    document.querySelectorAll('.fx-in').forEach(el => io.observe(el))

    const par = [...document.querySelectorAll<HTMLElement>('[data-par]')]
    const lit = [...document.querySelectorAll<HTMLElement>('.fx-lit')].map(el => ({ el, ws: [...el.querySelectorAll<HTMLElement>('.lw')] }))
    const bar = document.querySelector<HTMLElement>('.fx-progress')
    const top = document.querySelector<HTMLElement>('.fx-top')
    let raf = 0
    const tick = () => {
      raf = 0
      const vh = window.innerHeight
      const max = root.scrollHeight - vh
      const prog = (max > 0 ? window.scrollY / max : 0).toFixed(4)
      bar?.style.setProperty('--p', prog)
      if (top) { top.style.setProperty('--p', prog); top.classList.toggle('on', window.scrollY > vh * 0.9) }
      for (const el of par) {
        const r = el.getBoundingClientRect()
        if (r.bottom < -200 || r.top > vh + 200) continue
        const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)
        el.style.setProperty('--par', Math.max(-1, Math.min(1, p)).toFixed(4))
      }
      for (const { el, ws } of lit) {
        const r = el.getBoundingClientRect()
        const p = Math.max(0, Math.min(1, (vh * 0.88 - r.top) / (vh * 0.45)))
        const k = Math.round(p * ws.length)
        ws.forEach((w, i) => w.classList.toggle('on', i < k))
      }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)

    // magnetic buttons: [data-magnet] leans toward the mouse (mouse only)
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const mags = fine ? [...document.querySelectorAll<HTMLElement>('[data-magnet]')] : []
    const pull = (e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width - 0.5) * 14}px`)
      el.style.setProperty('--my', `${((e.clientY - r.top) / r.height - 0.5) * 12}px`)
    }
    const drop = (e: PointerEvent) => { const el = e.currentTarget as HTMLElement; el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px') }
    mags.forEach(el => { el.addEventListener('pointermove', pull); el.addEventListener('pointerleave', drop) })

    return () => {
      io.disconnect(); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf)
      mags.forEach(el => { el.removeEventListener('pointermove', pull); el.removeEventListener('pointerleave', drop) })
    }
  }, [])
}

/** Words that rise out of a mask one after another (inside an .fx-split heading). */
export function Words({ t, start = 0 }: { t: string; start?: number }) {
  return (
    <>
      {t.split(' ').map((w, i) => (
        <Fragment key={i}>
          <span className="w"><span style={{ '--i': start + i } as CSSProperties}>{w}</span></span>{' '}
        </Fragment>
      ))}
    </>
  )
}

/** Words that light up as you scroll past them (inside an .fx-lit block). */
export function LitWords({ t }: { t: string }) {
  return <>{t.split(' ').map((w, i) => <span key={i} className="lw">{w} </span>)}</>
}

/** Click and drag a horizontal row with the mouse (touch already scrolls natively). */
export function useDragScroll(ref: RefObject<HTMLElement>, enabled: boolean) {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    let x0 = 0, s0 = 0, down = false, moved = false
    const dn = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = false; x0 = e.clientX; s0 = el.scrollLeft }
    const mv = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - x0
      if (!moved && Math.abs(dx) > 5) { moved = true; el.classList.add('dragging'); el.setPointerCapture(e.pointerId) }
      if (moved) el.scrollLeft = s0 - dx
    }
    const up = (e: PointerEvent) => {
      if (!down) return
      down = false
      if (moved) {
        el.classList.remove('dragging'); try { el.releasePointerCapture(e.pointerId) } catch { /* already released */ }
        el.dataset.dragged = '1'   // the click that ends a drag should not open a card
        setTimeout(() => { delete el.dataset.dragged }, 0)
      }
    }
    const noDrag = (e: Event) => e.preventDefault()
    el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv)
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('dragstart', noDrag)
    return () => {
      el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv)
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('dragstart', noDrag)
    }
  }, [ref, enabled])
}

/** A ring that follows the mouse, grows over links and shows a word over [data-cursor] areas. Mouse only. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !canMove() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const txt = el.querySelector('b')!
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0
    const loop = () => {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2
      el.style.transform = `translate3d(${x}px,${y}px,0)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = e.clientX; ty = e.clientY
      if (x < -50) { x = tx; y = ty }
      el.classList.add('on')
      const t = e.target as Element
      const lab = t.closest?.('[data-cursor]')?.getAttribute('data-cursor') ?? ''
      const hot = !lab && !!t.closest?.('a,button,input,label')
      el.classList.toggle('hot', hot)
      el.classList.toggle('label', !!lab)
      if (txt.textContent !== lab) txt.textContent = lab
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const leave = () => el.classList.remove('on')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf) }
  }, [])
  return <div ref={ref} className="fx-cursor" aria-hidden="true"><span><b /></span></div>
}
