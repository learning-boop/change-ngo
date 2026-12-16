import { useCallback, useEffect, useRef, useState } from 'react'
import { I } from './icons'
import { img } from '../shared'

/* The five certificates Change NGO gives other NGOs through NGO Navigator.
   The pictures are samples made out to "Hope Foundation", so they are labelled as samples. */
const LEVELS: [string, string, string][] = [
  ['bronze', 'Bronze', 'Subscription'], ['silver', 'Silver', 'Verified NGO'], ['gold', 'Gold', 'Verified NGO'],
  ['platinum', 'Platinum', 'Verified NGO'], ['diamond', 'Diamond', 'Verified NGO'],
]

export default function NavigatorCerts() {
  const [k, setK] = useState<number | null>(null)
  const x = useRef<HTMLButtonElement>(null)
  const [paused, setPaused] = useState(false)
  const open = k !== null
  const step = useCallback((d: number) => setK(v => (v === null ? v : (v + d + LEVELS.length) % LEVELS.length)), [])
  useEffect(() => {
    if (!open) return
    const back = document.activeElement as HTMLElement | null
    document.querySelector('.fx-cursor')?.classList.remove('on')
    x.current?.focus()
    document.body.style.overflow = 'hidden'
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setK(null)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = ''; back?.focus({ preventScroll: true }) }
  }, [open, step])
  return (
    <section className="fx-ngn" id="ngo-navigator" aria-labelledby="ngn-title">
      <div className="h2-wrap fx-ngn-head reveal">
        <h2 id="ngn-title">NGO Navigator <em>certificates</em></h2>
        <p>Through NGO Navigator, our own initiative, we list and verify other NGOs, from Bronze to Diamond. These are sample certificates.</p>
      </div>
      <div className={`fx-ngn-view${paused || open ? ' paused' : ''}`} role="group" aria-label="Sample NGO Navigator certificates">
        <div className="fx-ngn-row">
        {[0, 1, 2, 3].map(copy => LEVELS.map(([id, name, kind], i) => (
          <button key={id + copy} type="button" tabIndex={copy ? -1 : undefined} aria-hidden={copy > 0 || undefined} className={`fx-ngn-card ${id}${copy ? ' copy' : ''}`} aria-label={`${name} ${kind}: view the sample certificate`} onClick={() => setK(i)}>
            <span className="pic"><img src={img(`ngn-${id}-sm`)} alt="" width={520} height={735} loading="lazy" /></span>
            <span className="nm"><strong>{name}</strong><i>Sample</i><small>{kind}</small></span>
          </button>
        )))}
        </div>
      </div>
      <button type="button" className="fx-ngn-pause" onClick={() => setPaused(p => !p)}>{paused ? 'Play' : 'Pause'}</button>
      {k !== null && (
        <div className="cn-modal fx-ngn-modal" role="dialog" aria-modal="true" aria-label={`Sample ${LEVELS[k][1]} certificate`} onClick={() => setK(null)}>
          <button ref={x} type="button" className="cn-modal-x" aria-label="Close" onClick={() => setK(null)}><I n="close" size={26} /></button>
          <figure onClick={e => e.stopPropagation()}>
            <img src={img(`ngn-${LEVELS[k][0]}`)} alt={`Sample NGO Navigator ${LEVELS[k][1]} certificate, made out to Hope Foundation`} width={1055} height={1491} />
            <figcaption>
              <button type="button" aria-label="Previous certificate" onClick={() => step(-1)}><I n="left" size={20} /></button>
              <span><b>{LEVELS[k][1]}</b> · Sample certificate</span>
              <button type="button" aria-label="Next certificate" onClick={() => step(1)}><I n="right" size={20} /></button>
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  )
}
