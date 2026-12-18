import { useEffect, useState, type ReactNode } from 'react'
import { PAGE, img } from '../shared'
import { I } from './icons'
import { openJoin } from './Join'
import { Page, PageHead } from './Page'

/* Get involved: every way to help that is in Change NGO's site plan, with one clear next step each.
   Only what Change NGO already says about its work is written here; no openings, numbers or partner names. */

type Way = { id: string; name: string; photo?: string; pos?: string; text: ReactNode; points?: string[]; act: ReactNode }
const Join = ({ role, children }: { role?: Parameters<typeof openJoin>[2]; children: ReactNode }) => (
  <button type="button" className="fx-dc-btn" aria-haspopup="dialog" onClick={() => openJoin(undefined, undefined, role)}><span>{children}</span><I n="arrow" size={18} stroke={2.2} /></button>
)
const Go = ({ to, children, ghost }: { to: string; children: ReactNode; ghost?: boolean }) => (
  <a className={`fx-dc-btn${ghost ? ' ghost' : ''}`} href={to}><span>{children}</span>{!ghost && <I n="arrow" size={18} stroke={2.2} />}</a>
)

const WAYS: Way[] = [
  { id: 'changer', name: 'Become a Changer', photo: 'second-life', pos: '30% 40%',
    text: <p>Changers are the people behind Change NGO: volunteers, donors and partners who give what they can, when they can. Tell us who you are and where you live, and our team will write back to you.</p>,
    points: ['Open to everyone, in India and abroad', 'Give the hours you can spare', 'Work with the team in your own district'],
    act: <><Join role="Volunteer">Become a Changer</Join><Go ghost to="/#districts">Find your district team</Go></> },
  { id: 'individual', name: 'Individual support', photo: 'news-stem', pos: '50% 22%',
    text: <p>You don’t have to join a team to help. Share a skill, give useful things a second life, mark a birthday with a gift, or tell your friends about a cause.</p>,
    points: ['Give your time or a skill', 'Give money, food, books or essentials', 'Share a cause with people you know'],
    act: <><Go to={PAGE.give}>See the ways to give</Go><Go ghost to={`${PAGE.contact}#general`}>Offer something else</Go></> },
  { id: 'volunteer', name: 'Volunteers & internships', photo: 'passport-volunteer', pos: '50% 35%',
    text: <p>Help at a health camp, teach a class, plant trees, pack food or run a clean-up. Students can ask for an internship too: tell us what you study, the dates you are free and what you would like to learn.</p>,
    points: ['Health, education, food and green projects', 'CPR and emergency training through Life Saver', 'Internships for students'],
    act: <><Join role="Volunteer">Volunteer</Join><button type="button" className="fx-dc-btn ghost" aria-haspopup="dialog" onClick={() => openJoin(undefined, undefined, 'Intern')}><span>Ask for an internship</span></button></> },
  { id: 'corporate', name: 'Corporate partnerships', photo: 'hero-help', pos: '50% 50%',
    text: <p>Change NGO is registered to receive CSR funds (CSR00059755) and is listed with NITI Aayog. Choose a project that fits your company, and we will plan it with you.</p>,
    points: ['CSR projects and grants', 'Volunteering days for your employees', 'Gifts of goods, services or equipment'],
    act: <><Go to={`${PAGE.contact}#partnership`}>Start a partnership</Go><Go ghost to="/about#transparency">See our registrations</Go></> },
  { id: 'schools', name: 'School partnerships', photo: 'digital-classroom', pos: '50% 45%',
    text: <p>Is your school short of books, desks or screens? Or is it ready to help another school? Either way, write to us. Support My School helps village and government schools give children what they need to learn.</p>,
    points: ['Books, learning materials and digital classrooms', 'CPR and first-aid sessions for students', 'Swachh Maan clean-up drives'],
    act: <><Go to={`${PAGE.contact}#school`}>Tell us about your school</Go><Go ghost to={`${PAGE.give}#school`}>Sponsor a school</Go></> },
  { id: 'chapter', name: 'Start a chapter', photo: 'vikas-grandmother', pos: '55% 30%',
    text: <p>Bring Change NGO to your own town. We are looking for people to lead our work in each district, beginning with Andhra Pradesh, Tamil Nadu and Karnataka. Live somewhere else? Ask us all the same.</p>,
    points: ['Lead as a District Coordinator', 'Bring local volunteers together', 'Work with guidance from our team'],
    act: <><Join role="District Coordinator">Lead in your district</Join><Go ghost to="/#districts">See the district map</Go></> },
  { id: 'careers', name: 'Careers',
    text: <p>We will list paid openings here when there are any. Until then, you can send us a few lines about your work, and we will keep you in mind.</p>,
    act: <Go to={`${PAGE.contact}#careers`}>Write to us about work</Go> },
]

export default function GetInvolved() {
  const [at, setAt] = useState(WAYS[0].id)
  // the list on the left marks the part you are reading
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setAt(e.target.id) }), { rootMargin: '-35% 0px -60% 0px' })
    WAYS.forEach(w => { const el = document.getElementById(w.id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])
  return (
    <Page>
      <PageHead here="Get involved" title="Help in" mark="your own way" photo="swachh-kids" pos="40% 50%">
        <p className="pg-lede">Give an hour, a skill or a whole project. Pick what suits you, and we will help you take the first step.</p>
      </PageHead>
      <section className="pg-ways" aria-label="Ways to get involved">
        <div className="h2-wrap pg-ways-in">
          <nav className="pg-index" aria-label="On this page">
            <ul>{WAYS.map(w => <li key={w.id}><a href={`#${w.id}`} className={at === w.id ? 'on' : ''} aria-current={at === w.id ? 'true' : undefined}>{w.name}</a></li>)}</ul>
          </nav>
          <div className="pg-way-list">
            {WAYS.map(w => (
              <article key={w.id} id={w.id} className={`pg-way${w.photo ? '' : ' plain'}`}>
                {w.photo && <div className="ph"><img src={img(w.photo)} alt="" loading="lazy" style={{ objectPosition: w.pos }} /></div>}
                <div className="tx">
                  <h2>{w.name}</h2>
                  {w.text}
                  {w.points && <ul>{w.points.map(p => <li key={p}><I n="check" size={18} stroke={2.6} />{p}</li>)}</ul>}
                  <div className="act">{w.act}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </Page>
  )
}
