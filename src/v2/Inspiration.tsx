import { useEffect, useRef, useState } from 'react'
import CurveSlider from './CurveSlider'
import { openJoin } from './Join'
import { PROJECTS } from './data'
import { I } from './icons'
import { img } from '../shared'

/* ============================================================
   Our inspiration: the curved row of photos above the footer.
   Each photo is a true story of people who changed things with a
   small step; its round button opens the story, which ends with
   the Change NGO project that carries on the same work.
   The photographs are from Wikimedia Commons and their licences
   ask for credits: see InspirationCredits, in the footer.
   ============================================================ */

type Story = {
  name: string; sub: string; when: string; photo: string; pos: string
  text: string[]
  note?: string        // what the photograph shows, when it is not the event itself
  like: string         // the project that carries on the same work
  by: string; file: string; lic: 'sa4' | 'by4' | 'cc0' | 'pd'
}
const STORIES: Story[] = [
  { name: 'The Chipko movement', sub: 'They hugged the trees to save them', when: 'Uttarakhand, 1973', photo: 'insp-bahuguna', pos: '50% 30%',
    text: ['In 1974 loggers came to cut the forest at Reni, a village in the Himalayas. The men were away, so Gaura Devi led 27 women to the trees.',
      'They were threatened, but they put their arms around the trunks and stood guard until the loggers left. Sunderlal Bahuguna then walked about 5,000 kilometres across the Himalayas, taking the message of “Chipko”, to hug, from village to village.'],
    note: 'In the photo: Sunderlal Bahuguna, a leader of the movement, with young people in New Tehri.',
    like: 'Haritha', by: 'R. S. Pirta (रघुबीर सिंह)', file: 'Sunderlal_Bahuguna_at_New_Tehri.jpg', lic: 'sa4' },
  { name: 'The Salt March', sub: 'A long walk for a pinch of salt', when: 'Gujarat, 1930', photo: 'insp-salt', pos: '50% 30%',
    text: ['Salt was taxed, and Indians were not allowed to make their own. Gandhiji set out with 78 volunteers and walked 387 kilometres to the sea at Dandi.',
      'People joined all along the road. After 24 days he picked up salt from the shore, and millions across India peacefully followed.'],
    like: 'Nyaya', by: 'an unknown photographer', file: 'Marche_sel.jpg', lic: 'pd' },
  { name: 'Dashrath Manjhi', sub: 'One man, one hammer, one mountain', when: 'Bihar, 1960 to 1982', photo: 'insp-manjhi', pos: '45% 50%',
    text: ['A rocky hill stood between Gehlaur village and the nearest doctor. After his wife died, Dashrath Manjhi decided that no one else should lose a loved one to that hill.',
      'With a hammer and a chisel he cut a path through it. It took him 22 years, and it made a 55 kilometre journey only 15.'],
    note: 'In the photo: the road through the hill today.',
    like: 'Arogya', by: 'Sumita Roy Dutta', file: 'Link_between_Ghivra_Mauja_in_Gehlaur_Ghati_to_Atara_Prakhand_Wazirganj_made_by_Dashrath_Manjhi_IMG_20191127_145150.jpg', lic: 'sa4' },
  { name: 'Savitribai Phule', sub: 'She opened the school door for girls', when: 'Pune, 1848', photo: 'insp-savitribai', pos: '50% 45%',
    text: ['When most people believed that girls should not study, Savitribai Phule learned to read and write, and then became a teacher herself.',
      'In 1848 she and her husband Jyotirao started a school for girls in Pune. People were strongly against it, but they kept going and opened 18 schools.'],
    note: 'In the photo: a statue of Jyotirao teaching Savitribai, at their home in Pune.',
    like: 'Vidya', by: 'Wander-earth', file: 'Jotirao_Phule_Savitribai_Phule_Phulewada_Pune.jpg', lic: 'sa4' },
  { name: 'The Golden Temple kitchen', sub: 'A free meal for everyone, every day', when: 'Amritsar, Punjab', photo: 'insp-langar', pos: '50% 60%',
    text: ['At the Golden Temple, anyone can walk in and eat for free. Nobody asks your religion, your caste or how much you earn. Everyone sits on the floor and eats together.',
      'Volunteers cut the vegetables, cook, serve and wash up. This shared kitchen is called a langar, and it serves over 100,000 meals every day.'],
    note: 'In the photo: volunteers preparing food for the langar.',
    like: 'Annapurna', by: 'Harvinder Chandigarh', file: 'Langar_,_participatory_community_kitchen_,_Golden_Temple_,Amritsar_03.jpg', lic: 'by4' },
  { name: 'Vinoba Bhave', sub: 'He walked across India asking for land for the poor', when: 'Pochampally, 1951', photo: 'insp-vinoba', pos: '42% 45%',
    text: ['In Pochampally, a village near Hyderabad, forty families with no land asked Vinoba Bhave for help. He asked the villagers what they could do themselves, and one landowner offered 100 acres.',
      'That was the start of Bhoodan, the gift of land. Vinoba went on walking from village to village, asking those who had land to share it.'],
    note: 'In the photo: Vinoba Bhave visiting Surajgarh, Rajasthan, in 1958–59.',
    like: 'Vikas', by: 'Sandyshar', file: 'VINOBA_BHAVE-PT._JAWAHARLAL_NEHRU-RAMBILASSHARMA_DURING_SURAJGARH_VISIT_IN_1958-59.jpg', lic: 'sa4' },
  { name: 'Saalumarada Thimmakka', sub: 'She raised 385 banyan trees by the road', when: 'Karnataka', photo: 'insp-thimmakka', pos: '22% 40%',
    text: ['Thimmakka worked in a quarry and never went to school. She and her husband had no children, so they planted banyan trees along the road and carried water for kilometres to keep them alive.',
      'Those 385 trees now shade about 4.5 kilometres of road. She received the Padma Shri in 2019.'],
    like: 'Haritha', by: 'Arun4speed', file: 'Saalumarada_Thimmakkaj.jpg', lic: 'cc0' },
  { name: 'Kandukuri Veeresalingam', sub: 'The Andhra writer who stood up for women', when: 'Rajahmundry, 1848 to 1919', photo: 'insp-veeresalingam', pos: '50% 12%',
    text: ['Born in Rajahmundry, Veeresalingam used his pen to question old customs. He wrote against child marriage and dowry, and wrote what is known as the first Telugu novel.',
      'He opened a school in Dowlaiswaram in 1874, and worked for girls to study and for widows to marry again when society was against both.'],
    like: 'Naari', by: 'an unknown photographer', file: 'Kandukuri_Veeresalingam.jpg', lic: 'pd' },
]

export default function Inspiration({ openProject }: { openProject: (k: number) => void }) {
  const [k, setK] = useState<number | null>(null)
  return (
    <>
      <section className="fx-work" id="inspiration" aria-labelledby="ns-title">
        <div className="h2-wrap fx-work-head reveal">
          <h2 id="ns-title">Our <em>inspiration</em></h2>
          <p>People who took one small step and changed many lives. Drag the photos to look around, and press the arrow to read the story.</p>
        </div>
        <CurveSlider label="Our inspiration" noun="story" items={STORIES} open={setK} />
      </section>
      <StoryModal k={k} setK={setK} openProject={openProject} />
    </>
  )
}

function StoryModal({ k, setK, openProject }: { k: number | null; setK: (k: number | null) => void; openProject: (k: number) => void }) {
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (k !== null && !d.open) d.showModal()
    if (k === null && d.open) d.close()
  }, [k])
  const n = STORIES.length
  const at = (d: number) => ((k ?? 0) + d + n) % n
  const go = (d: number) => { if (k !== null) setK(at(d)) }
  const shut = () => dlg.current?.close()
  const s = k === null ? null : STORIES[k]
  return (
    <dialog ref={dlg} className="fx-im fx-ns" aria-labelledby="ns-name" onClose={() => setK(null)}
      onClick={e => { if (e.target === e.currentTarget) shut() }}
      onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}>
      {s && (
        <div className="fx-im-in" key={k}>
          <button type="button" className="fx-im-x" onClick={shut} aria-label="Close"><I n="close" size={24} stroke={2} /></button>
          <figure className="fx-im-ph"><img src={img(s.photo)} alt="" style={{ objectPosition: s.pos }} /></figure>
          <div className="fx-im-bd">
            <p className="fx-label"><i aria-hidden="true" />{s.when}</p>
            <h2 id="ns-name">{s.name}</h2>
            <p className="sub">{s.sub}</p>
            {s.text.map(t => <p key={t} className="desc">{t}</p>)}
            {s.note && <p className="note">{s.note}</p>}
            <div className="btns">
              <button type="button" className="fx-dc-btn" onClick={() => { shut(); openJoin() }}><span>Join Change NGO</span><I n="arrow" size={18} stroke={2.2} /></button>
              <button type="button" className="fx-dc-btn ghost" onClick={() => { shut(); openProject(PROJECTS.findIndex(p => p.name === s.like)) }}><span>Our project {s.like}</span></button>
            </div>
            <div className="fx-im-nav">
              <button type="button" onClick={() => go(-1)}><I n="left" size={18} stroke={2.2} /><span><small>Previous</small>{STORIES[at(-1)].name}</span></button>
              <button type="button" onClick={() => go(1)}><span><small>Next</small>{STORIES[at(1)].name}</span><I n="right" size={18} stroke={2.2} /></button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}

const LIC = {
  sa4: ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  by4: ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
  cc0: ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
  pd: ['public domain', ''],
}
export const INSPIRATION_PHOTOS = STORIES.map(s => ({ what: s.name, by: s.by, file: s.file, lic: LIC[s.lic][0], url: LIC[s.lic][1] }))
export function InspirationCredits() {
  return (
    <p>
      The photographs in “Our inspiration”, cropped to fit:{' '}
      {STORIES.map((s, i) => {
        const [lic, url] = LIC[s.lic]
        return (
          <span key={s.file}><a href={`https://commons.wikimedia.org/wiki/File:${s.file}`} target="_blank" rel="noopener noreferrer">{s.name}</a> by {s.by} ({url ? <a href={url} target="_blank" rel="noopener noreferrer">{lic}</a> : lic}){i < STORIES.length - 1 ? ', ' : '.'}</span>
        )
      })}
    </p>
  )
}
