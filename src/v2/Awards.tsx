import { HOME, PAGE } from '../shared'
import { I } from './icons'
import { Page, PageHead } from './Page'

/* Recognition and awards: the three awards Change NGO gives every year, how to nominate, and how
   Change NGO itself is recognised. Nothing is written here about past winners or prizes until we have them. */

/** Past winners, newest first: { year: '2026', award: 'Life Changer', name: '…', why: '…' }. Shows once there is one. */
const WINNERS: { year: string; award: string; name: string; why: string }[] = []
/** Awards that Change NGO has received: { year, title, by }. Shows once there is one. */
const RECEIVED: { year: string; title: string; by: string }[] = []

const AWARDS: { name: string; icon: string; text: string; to: string }[] = [
  { name: 'Life Changer', icon: 'award', text: 'For everyday change makers whose work quietly improves the lives of others.', to: '#i-life-changer' },
  { name: 'Life Saver', icon: 'heart', text: 'For people who step in when every second counts, and help to save a life.', to: '#i-life-saver' },
  { name: 'Swachh Maan', icon: 'broom', text: 'For people who care for the place they live in, and keep it clean for everyone.', to: '#i-swachh-maan' },
]
const STEPS: [string, string][] = [
  ['Choose an award', 'Pick the one that fits the person best. If you are not sure, tell us and we will help.'],
  ['Tell us about them', 'Write who they are, where they live and what they have done. A few honest lines are enough. Please ask them before you share their phone number or photo.'],
  ['The jury decides', 'Our Award Jury Committee reads the nominations. We will write to you if we need to know more.'],
]
const KNOWN: [string, string][] = [
  ['ISO 9001:2015', 'Certified management standards'],
  ['NITI Aayog', 'Listed on the NGO Darpan portal'],
  ['80G and 12A', 'Registered for income tax'],
  ['CSR', 'Registered to receive CSR funds'],
]

export default function Awards() {
  return (
    <Page>
      <PageHead here="Recognition & awards" title="Honour a" mark="quiet hero" photo="hero-reach" pos="50% 50%" dark>
        <p className="pg-lede">Every year, Change NGO honours people who change lives, save lives and care for the places we share. Do you know one of them?</p>
        <a className="pg-yellow" href={`${PAGE.contact}#award`}>Nominate someone <I n="arrow" size={20} stroke={2.2} /></a>
      </PageHead>

      <section className="pga-list" id="awards" aria-labelledby="aw-t">
        <div className="h2-wrap">
          <h2 id="aw-t" className="pg-h">Our three awards</h2>
          <ul>
            {AWARDS.map(a => (
              <li key={a.name}>
                <I n={a.icon} size={44} stroke={1.5} />
                <h3>{a.name}</h3>
                <p>{a.text}</p>
                <a className="fx-link" href={`${HOME}${a.to}`}>About {a.name} <I n="arrow" size={18} stroke={2.2} /></a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pg-steps pga-how" id="nominate" aria-labelledby="aw-how">
        <div className="h2-wrap pg-steps-in">
          <div>
            <h2 id="aw-how">How to nominate</h2>
            <p>Anyone can nominate, and you can nominate more than one person. Ask us for this year’s dates when you write.</p>
            <a className="fx-dc-btn" href={`${PAGE.contact}#award`}><span>Write a nomination</span></a>
          </div>
          <ol>{STEPS.map(([h, t]) => <li key={h}><div><h3>{h}</h3><p>{t}</p></div></li>)}</ol>
        </div>
      </section>

      {WINNERS.length > 0 && (
        <section className="pga-won" id="winners" aria-labelledby="aw-won">
          <div className="h2-wrap">
            <h2 id="aw-won" className="pg-h">Past winners</h2>
            <ul>{WINNERS.map(w => <li key={w.year + w.name}><span>{w.year}</span><div><b>{w.name}</b><p>{w.why}</p></div><span>{w.award}</span></li>)}</ul>
          </div>
        </section>
      )}

      <section className="pga-known" id="recognition" aria-labelledby="aw-known">
        <div className="h2-wrap">
          <div className="pr-top">
            <h2 id="aw-known" className="pg-h">How we are recognised</h2>
            <a className="fx-link" href={`${PAGE.transparency}#registrations`}>See the numbers <I n="arrow" size={18} stroke={2.2} /></a>
          </div>
          <dl>
            {KNOWN.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
            {RECEIVED.map(r => <div key={r.title}><dt>{r.title}</dt><dd>{r.by}, {r.year}</dd></div>)}
          </dl>
        </div>
      </section>
    </Page>
  )
}
