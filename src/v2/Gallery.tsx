import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { HOME, PAGE, img, mail } from '../shared'
import { FILMS, FilmModal, type Film } from './Home'
import { I } from './icons'
import { Page, PageHead } from './Page'

/* Photo gallery: only real photos from Change NGO's own events, never pictures made to illustrate a project.
   To add photos: put name.webp (about 1200px wide) in public/images/gallery, with a small copy name-s.webp
   (720px) when it is wide, and a line in the right album below. A new album needs a new entry in ALBUMS. */
type Photo = { f: string; alt: string; tall?: boolean; pos?: string }
type Album = { id: string; name: string; text: string; link?: [string, string]; photos: Photo[] }
const ALBUMS: Album[] = [
  { id: 'food', name: 'Food on the street', text: 'Food packets handed out one by one to people on the street.', link: ['About Annapurna', '#i-annapurna'], photos: [
    { f: 'food-12', alt: 'A woman in a pink sari receives a food packet in front of a painted wall' },
    { f: 'food-01', alt: 'An older man and a Change NGO team member smile together' },
    { f: 'food-08', alt: 'A team member bends down to give a packet to an older man sitting by a painted wall' },
    { f: 'food-03', alt: 'A man with a grey beard holds his food packet' },
    { f: 'food-02', alt: 'A man in a purple shirt receives a packet' },
    { f: 'food-10', alt: 'Packets are handed out beside auto-rickshaws' },
    { f: 'food-07', alt: 'A man in saffron robes receives a packet' },
    { f: 'food-09', alt: 'People wait in line for food packets' },
    { f: 'food-04', alt: 'A man in a blue shirt and cap receives a packet' },
    { f: 'food-11', alt: 'An older man is given a packet next to an auto-rickshaw' },
    { f: 'food-05', alt: 'A man in a checked shirt receives a packet' },
    { f: 'food-06', alt: 'A man in a cream shirt holds his packet' },
  ] },
  { id: 'ongole', name: 'Our team in Ongole', text: 'Our volunteers in Ongole carry bags of food to families living in tents.', photos: [
    { f: 'ongole-01', alt: 'Two volunteers give a food bag to a woman', tall: true },
    { f: 'ongole-04', alt: 'Two volunteers hand bags to a woman near the tents', tall: true },
    { f: 'ongole-02', alt: 'A boy in a red shirt receives a food bag', tall: true },
    { f: 'ongole-05', alt: 'A woman in red and a small child wait for a food bag', tall: true },
    { f: 'ongole-06', alt: 'A volunteer takes a food bag from a yellow shopping bag', tall: true },
    { f: 'ongole-03', alt: 'A smiling child holds a baby', tall: true },
    { f: 'ongole-07', alt: 'Three children wave goodbye with their food bag', tall: true },
  ] },
  { id: 'camp', name: 'Medical camp at the district jail', text: 'Dental check-ups and fruit at the district jail in Vijayawada, with Apple International Dental.', link: ['About Arogya', '#i-arogya'], photos: [
    { f: 'camp-06', alt: 'The camp team and police officers stand together in front of the Change banner' },
    { f: 'camp-02', alt: 'A dentist checks a man’s teeth' },
    { f: 'camp-03', alt: 'Four members of the dental team sit at the camp' },
    { f: 'camp-07', alt: 'A dentist checks a police officer’s teeth' },
    { f: 'camp-08', alt: 'Trays of fruit are handed out' },
    { f: 'camp-01', alt: 'The team and an officer meet under a tree, with crates of fruit' },
    { f: 'camp-04', alt: 'Six members of the camp team stand in a row' },
    { f: 'camp-05', alt: 'The team beside the Change banner' },
  ] },
]
const ALL = ALBUMS.flatMap(a => a.photos.map(p => ({ ...p, album: a })))
const big = (p: Photo) => img(`gallery/${p.f}`)
const small = (p: Photo) => img(`gallery/${p.f}${p.tall ? '' : '-s'}`)

/* ---------------- one photo, large: arrow keys, buttons or a swipe go to the next ---------------- */
function Viewer({ k, setK }: { k: number | null; setK: (k: number | null) => void }) {
  const dlg = useRef<HTMLDialogElement>(null)
  const x0 = useRef<number | null>(null)
  const p = k === null ? null : ALL[k]
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (k !== null && !d.open) { document.querySelector('.fx-cursor')?.classList.remove('on'); d.showModal(); document.body.style.overflow = 'hidden' }
    if (k === null && d.open) d.close()
    if (k !== null) [1, -1].forEach(s => { new Image().src = big(ALL[(k + s + ALL.length) % ALL.length]) })   // have the neighbours ready
  }, [k])
  useEffect(() => () => { document.body.style.overflow = '' }, [])
  const go = (s: number) => { if (k !== null) setK((k + s + ALL.length) % ALL.length) }
  const of = p?.album.photos ?? []
  return (
    <dialog ref={dlg} className="pgl-view" aria-label="Photo" onClose={() => { document.body.style.overflow = ''; setK(null) }}
      onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
      onClick={e => { if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('pgl-stage')) setK(null) }}>
      {p && (
        <figure>
          <div className="pgl-stage"
            onTouchStart={e => { x0.current = e.touches.length === 1 ? e.touches[0].clientX : null }}
            onTouchEnd={e => { if (x0.current === null) return; const d = e.changedTouches[0].clientX - x0.current; x0.current = null; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1) }}>
            <img key={p.f} src={big(p)} alt={p.alt} />
          </div>
          <figcaption aria-live="polite">
            <span><b>{p.album.name}</b>{p.alt}</span>
            <small>{of.findIndex(q => q.f === p.f) + 1} of {of.length}</small>
          </figcaption>
        </figure>
      )}
      <button type="button" className="pgl-nav prev" aria-label="Previous photo" onClick={() => go(-1)}><I n="left" size={26} stroke={2.2} /></button>
      <button type="button" className="pgl-nav next" aria-label="Next photo" onClick={() => go(1)}><I n="right" size={26} stroke={2.2} /></button>
      <button type="button" className="pgl-x" aria-label="Close photo" onClick={() => setK(null)}><I n="close" size={24} stroke={2.2} /></button>
    </dialog>
  )
}

export default function Gallery() {
  const [k, setK] = useState<number | null>(null)
  const [film, setFilm] = useState<Film | null>(null)
  const closeFilm = useCallback(() => setFilm(null), [])
  return (
    <Page>
      <PageHead here="Photo gallery" title="Moments from" mark="our work" photo="gallery/food-09" pos="60% 50%">
        <p className="pg-lede">Photos and films from our food drives and health camps. Open any photo to see it large.</p>
        <nav className="pgl-jump" aria-label="Albums">
          {ALBUMS.map(a => <a key={a.id} href={`#${a.id}`}>{a.name}</a>)}
          <a href="#films">Films</a>
        </nav>
      </PageHead>

      {ALBUMS.map(a => (
        <section key={a.id} id={a.id} className={`pgl-album ${a.id}`} aria-labelledby={`pgl-${a.id}`}>
          <div className="h2-wrap pgl-in">
            <header>
              <h2 id={`pgl-${a.id}`}>{a.name}</h2>
              <p>{a.text}</p>
              {a.link && <a className="fx-link" href={`${HOME}${a.link[1]}`}>{a.link[0]} <I n="arrow" size={18} stroke={2.2} /></a>}
            </header>
            <ul>
              {a.photos.map(p => (
                <li key={p.f}>
                  <button type="button" data-cursor="Open" aria-haspopup="dialog" aria-label={`Open photo: ${p.alt}`} onClick={() => setK(ALL.findIndex(q => q.f === p.f))}>
                    <img src={small(p)} srcSet={p.tall ? undefined : `${small(p)} 720w, ${big(p)} 1200w`} sizes={p.tall ? undefined : '(max-width:820px) 50vw, 33vw'}
                      alt="" loading="lazy" style={{ objectPosition: p.pos } as CSSProperties} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section className="pgl-films" id="films" aria-labelledby="pgl-films-t">
        <div className="h2-wrap">
          <h2 id="pgl-films-t">Films</h2>
          <ul>
            {FILMS.map(f => (
              <li key={f.id}>
                <button type="button" data-cursor="Play" aria-haspopup="dialog" onClick={() => setFilm(f)}>
                  <span className="th"><img src={`https://i.ytimg.com/vi/${f.id}/hqdefault.jpg`} alt="" loading="lazy" />
                    <span className="pl" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5.5v13l11-6.5Z" fill="currentColor" /></svg></span></span>
                  <span className="tt"><span className="fx-sr">Play film: </span>{f.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pgl-send" aria-labelledby="pgl-send-t">
        <div className="h2-wrap pgl-send-in">
          <h2 id="pgl-send-t">Were you there too?</h2>
          <div>
            <p>Send us your photos from a Change NGO event, with the place and date. If you are in a photo here and would like it taken down, write to us and we will remove it.</p>
            <div className="act">
              <a className="fx-dc-btn" href={mail('Photos from a Change NGO event')}><span>Send photos</span></a>
              <a className="fx-dc-btn ghost" href={`${PAGE.contact}#general`}><span>Write to us</span></a>
            </div>
          </div>
        </div>
      </section>

      <Viewer k={k} setK={setK} />
      <FilmModal film={film} close={closeFilm} />
    </Page>
  )
}
