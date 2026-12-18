import { InspirationCredits } from './Inspiration'
import { NewsCredits } from './newsPhotos'
import { useEffect, useRef, useState } from 'react'
import { img } from '../shared'
import { canMove } from './motion'

/* ============================================================
   Vijayawada, under the numbers: a 36-second silent film of the
   city's main places, four seconds each, with our logo
   as a watermark at the top right. Made from photographs on Wikimedia Commons, whose
   licences ask for credits: see FilmCredits, in the footer. Phones get a smaller file,
   and nothing loads until the section is near the screen.
   ============================================================ */

const BY_SA = ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/']
const BY = ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/']
/** In the order of the film: the place, the photographer, the photograph's page and its licence. */
const PLACES: [string, string, string, string[]][] = [
  ['Prakasam Barrage', 'iMahesh', 'Indrakeeladri_and_Prakasam_Barrage_from_Tadepalli_(01).jpg', BY_SA],
  ['Kanaka Durga Temple', 'Sushumnarao', 'Vijayawada_Kanakadurga_Temple_on_Indrakeeladri.jpg', BY_SA],
  ['Gandhi Hill', 'Gnana Sreekar', 'Gandhi_Hill_(7).jpg', BY_SA],
  ['The city from Gandhi Hill', 'Koushik', 'Gandhi_hill_07.jpg', BY_SA],
  ['Vijayawada Railway Station', 'IM3847', 'Vijayawada_station_main_entrance.jpg', BY_SA],
  ['Undavalli Caves', 'Kalasagary', 'Undavalli_Caves_(95744).jpg', BY_SA],
  ['Kondapalli Fort', 'Koushik', 'Kondapalli_killa_21.jpg', BY_SA],
  ['Bhavani Island', 'Saisumanth532', 'Bhavani_island_sunset.jpg', BY_SA],
  ['The city and Ambedkar statue', 'Saiphani02', 'Aerial_view_of_Vijayawada_city_and_Ambedkar_statue.jpg', BY],
]

/** One photograph to credit, for the Credits page. */
export type Credit = { what: string; by: string; file: string; lic: string; url: string }
export const FILM_PHOTOS: Credit[] = PLACES.map(([what, by, file, [lic, url]]) => ({ what, by, file, lic, url }))

export default function CityFilm() {
  const ref = useRef<HTMLVideoElement>(null)
  const [src, setSrc] = useState('')
  const [paused, setPaused] = useState(() => !canMove())
  const seen = useRef(false)
  const want = useRef(!paused)
  want.current = !paused

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      setSrc(window.matchMedia('(max-width: 640px)').matches ? '/video/vijayawada-small.mp4' : '/video/vijayawada.mp4')
      near.disconnect()
    }, { rootMargin: '500px 0px' })
    const on = new IntersectionObserver(([e]) => {
      seen.current = e.isIntersecting
      if (seen.current && want.current) v.play().catch(() => {}); else v.pause()
    }, { threshold: .1 })
    near.observe(v); on.observe(v)
    return () => { near.disconnect(); on.disconnect() }
  }, [])
  useEffect(() => {
    const v = ref.current
    if (!v || !src) return
    if (!paused && seen.current) v.play().catch(() => {}); else v.pause()
  }, [paused, src])

  return (
    <figure className="fx-city">
      <div className="fx-city-film">
        <video ref={ref} src={src || undefined} poster={img('vijayawada-city-first')} muted loop playsInline preload={paused ? 'none' : 'auto'}
          aria-label={`A silent film of Vijayawada: ${PLACES.map(p => p[0]).join(', ')}`} />
        <img className="fx-city-logo" src={img('logo-watermark')} alt="Change NGO" width={560} height={208} loading="lazy" />
        <button type="button" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play the film of Vijayawada' : 'Pause the film of Vijayawada'}>
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d={paused ? 'M8 5.5v13l11-6.5Z' : 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'} fill="currentColor" /></svg>
        </button>
      </div>
    </figure>
  )
}

/** The photographers' names, which the licences ask for: folded away at the very bottom of the home page. Keep it. */
export function FilmCredits() {
  return (
    <details className="fx-city-by">
      <summary>Credits</summary>
      <p>
        The film of Vijayawada is made from these photographs, cropped and set in motion, and is shared under{' '}
        <a href={BY_SA[1]} target="_blank" rel="noopener noreferrer">{BY_SA[0]}</a>.{' '}
        {PLACES.map(([place, by, file, [lic, url]], i) => (
          <span key={file}><a href={`https://commons.wikimedia.org/wiki/File:${file}`} target="_blank" rel="noopener noreferrer">{place}</a> by {by} (<a href={url} target="_blank" rel="noopener noreferrer">{lic}</a>){i < PLACES.length - 1 ? ', ' : '.'}</span>
        ))}
      </p>
      <InspirationCredits />
      <NewsCredits />
    </details>
  )
}
