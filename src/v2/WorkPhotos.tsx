import CurveSlider from './CurveSlider'
import { PROGRAMS, PROJECTS } from './data'

/* The curved row of photos above the footer. Each photo belongs to a programme or
   project, and its round button opens that one's details. */
const SHOTS: { of: string; title: string; photo: string; pos?: string }[] = [
  { of: 'Vidya', title: 'Learning in a digital classroom', photo: 'digital-classroom', pos: '50% 40%' },
  { of: 'Swachh Maan', title: 'Children keeping their school clean', photo: 'swachh-kids', pos: '50% 35%' },
  { of: 'Arogya', title: 'Health checks for schoolchildren', photo: 'child-health', pos: '55% 40%' },
  { of: 'Give Hope', title: 'Small gifts, big smiles', photo: 'wish-gift', pos: '40% 40%' },
  { of: 'Annapurna', title: 'Food for people in need', photo: 'master-sai', pos: '38% 35%' },
  { of: 'Jeeva', title: 'Feeding and caring for animals', photo: 'jeeva', pos: '40% 45%' },
  { of: 'Naari', title: 'Time, care and company', photo: 'aashraya', pos: '45% 35%' },
  { of: 'Yuva', title: 'Growing up together', photo: 'yuva-kids', pos: '45% 40%' },
]
const find = (name: string) => {
  const k = PROGRAMS.findIndex(p => p.name === name)
  return k >= 0 ? { kind: 'program' as const, k } : { kind: 'project' as const, k: PROJECTS.findIndex(p => p.name === name) }
}
const ITEMS = SHOTS.map(s => ({ name: s.title, sub: `${s.of} ${find(s.of).kind}`, photo: s.photo, pos: s.pos }))

export default function WorkPhotos({ open }: { open: (kind: 'program' | 'project', k: number) => void }) {
  return (
    <section className="fx-work" id="our-work" aria-labelledby="wk-title">
      <div className="h2-wrap fx-work-head reveal">
        <h2 id="wk-title">Our work <em>in pictures</em></h2>
        <p>Drag the photos to look around, and press the arrow to read more.</p>
      </div>
      <CurveSlider label="Our work in pictures" noun="photo" items={ITEMS} open={i => { const f = find(SHOTS[i].of); open(f.kind, f.k) }} />
    </section>
  )
}
