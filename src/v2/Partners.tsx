import { PAGE, img } from '../shared'
import { I } from './icons'
import { Page, PageHead } from './Page'

/* Partners. WORKED lists only organisations we can show with real photos or films; ask each one before adding
   its name or logo. */
const WORKED: { name: string; what: string; photo: string; alt: string; link: [string, string] }[] = [
  { name: 'Apple International Dental', photo: 'gallery/camp-03', alt: 'Four members of the dental team sit at the camp',
    what: 'Its dental team joined our medical camp at the district jail in Vijayawada and checked people’s teeth there.', link: ['See the photos', `${PAGE.gallery}#camp`] },
]
const KINDS: { id: string; name: string; text: string; points: string[]; btn: string }[] = [
  { id: 'corporate', name: 'Corporate partners', text: 'Put your CSR funds behind a project, or bring your people along for the day.',
    points: ['CSR projects and grants', 'Employee volunteering days', 'Goods, services or equipment'], btn: 'Plan a CSR project' },
  { id: 'government', name: 'Government partners', text: 'Work with us to reach people through schools, hospitals, local bodies and other public places.',
    points: ['Health and dental camps', 'CPR and awareness sessions', 'Planting and clean-up drives'], btn: 'Invite us' },
  { id: 'ngo', name: 'NGO partners', text: 'Share what you know, join hands for an event, or ask us to support work you already do.',
    points: ['Joint camps and drives', 'Shared volunteers', 'A place in the Change network'], btn: 'Join hands with us' },
]
const CHECKS: [string, string][] = [['Registration', '54/2023 BK4'], ['CSR', 'CSR00059755'], ['NITI Aayog', 'AP/2023/0379920'], ['Tax', '80G and 12A']]

export default function Partners() {
  return (
    <Page>
      <PageHead here="Our partners" title="We go further" mark="together" photo="gallery/camp-06" pos="50% 60%">
        <p className="pg-lede">Good work needs many hands: doctors, companies, public offices and other NGOs. There is a place here for yours.</p>
      </PageHead>

      <section className="pgt-worked" aria-labelledby="pt-w">
        <div className="h2-wrap">
          <h2 id="pt-w" className="pg-h">Who we have worked with</h2>
          {WORKED.map(w => (
            <article key={w.name}>
              <div className="ph"><img src={img(w.photo)} alt={w.alt} loading="lazy" /></div>
              <div className="tx">
                <h3>{w.name}</h3>
                <p>{w.what}</p>
                <a className="fx-link" href={w.link[1]}>{w.link[0]} <I n="arrow" size={18} stroke={2.2} /></a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="pgt-kinds" aria-labelledby="pt-k">
        <div className="h2-wrap">
          <h2 id="pt-k" className="pg-h">Work with us</h2>
          <ul>
            {KINDS.map(k => (
              <li key={k.id} id={k.id}>
                <h3>{k.name}</h3>
                <p>{k.text}</p>
                <ul>{k.points.map(p => <li key={p}><I n="check" size={18} stroke={2.6} />{p}</li>)}</ul>
                <a className="fx-dc-btn ghost" href={`${PAGE.contact}#partnership`}><span>{k.btn}</span></a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pgt-checks" aria-labelledby="pt-c">
        <div className="h2-wrap pgt-checks-in">
          <div>
            <h2 id="pt-c" className="pg-h">For your checks</h2>
            <a className="fx-link" href={`${PAGE.transparency}#registrations`}>All registrations <I n="arrow" size={18} stroke={2.2} /></a>
          </div>
          <dl>{CHECKS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </section>
    </Page>
  )
}
