import { ABOUT_PAGE, PAGE, img } from '../shared'
import { FOUNDERS } from './Home'
import { I } from './icons'
import { openJoin } from './Join'
import { Page, PageHead } from './Page'

/* Leadership and people. The groups come from Change NGO's site plan. To name the people in a group,
   fill its `members`: [['Full name', 'Role'], …]; they then show under the group by themselves.
   CHECK WITH THE CLIENT: the lines saying what each group does are ours. */
type Group = { name: string; does: string; members: [string, string][] }
const GROUPS: Group[] = [
  { name: 'President', does: 'Represents Change NGO and leads its work.', members: [] },
  { name: 'Vice Presidents', does: 'Support the President and share the work of leading.', members: [] },
  { name: 'Executive Committee', does: 'Decides on plans and budgets, and sees that they are carried out.', members: [] },
  { name: 'Advisory Committee', does: 'Shares experience and advice on our plans.', members: [] },
  { name: 'Organising Committee', does: 'Plans camps, food drives and events, and brings the volunteers together.', members: [] },
  { name: 'Award Jury Committee', does: 'Reads the nominations for our yearly awards and chooses who is honoured.', members: [] },
  { name: 'Leadership Team', does: 'Looks after projects and district teams.', members: [] },
]
const ROLES: [string, string, string, 'join' | 'write'][] = [
  ['Members', 'Belong to Change NGO and help shape what it does next.', 'Become a member', 'write'],
  ['Changers', 'Give their time, skills or support whenever they can.', 'Become a Changer', 'join'],
  ['Mentors', 'Guide students, young people and new volunteers.', 'Offer to mentor', 'write'],
  ['Goodwill Ambassadors', 'Use their voice to bring more people to a good cause.', 'Talk to us', 'write'],
]

/** 'Award Jury Committee' → award-jury-committee: the address the menu uses. */
const idOf = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, '-')

export default function People() {
  const named = GROUPS.some(g => g.members.length)
  return (
    <Page>
      <PageHead here="Leadership & people" title="The people" mark="behind Change">
        <p className="pg-lede">Three founders in three countries, the groups that guide our work, and everyone who gives their time to it.</p>
      </PageHead>

      <section className="pgp-founders" id="founders" aria-labelledby="pp-f">
        <div className="h2-wrap">
          <div className="pr-top">
            <h2 id="pp-f" className="pg-h">Founders</h2>
            <a className="fx-link" href={`${ABOUT_PAGE}#founders`}>Read their words <I n="arrow" size={18} stroke={2.2} /></a>
          </div>
          <ul>
            {FOUNDERS.map(f => (
              <li key={f.name}>
                <div className="ph"><img src={img(f.photo)} alt={f.name} loading="lazy" style={{ objectPosition: f.pos }} /></div>
                <h3>{f.name}</h3>
                <p>{f.role}, {f.country}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pgp-groups" id="committees" aria-labelledby="pp-g">
        <div className="h2-wrap pgp-groups-in">
          <div>
            <h2 id="pp-g" className="pg-h">Leadership and governance</h2>
            {!named && <p>The members of each group are not listed on this website yet. To reach one of them, write to us and we will pass your message on.</p>}
            <a className="fx-dc-btn" href={`${PAGE.contact}#general`}><span>Write to us</span></a>
          </div>
          <dl>
            {GROUPS.map(g => (
              <div key={g.name} id={idOf(g.name)}>
                <dt>{g.name}</dt>
                <dd>{g.does}
                  {g.members.length > 0 && <ul>{g.members.map(([n, r]) => <li key={n}><b>{n}</b>{r}</li>)}</ul>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="pgp-roles" id="join" aria-labelledby="pp-r">
        <div className="h2-wrap">
          <h2 id="pp-r" className="pg-h">Our people</h2>
          <ul>
            {ROLES.map(([name, does, btn, how]) => (
              <li key={name} id={idOf(name)}>
                <h3>{name}</h3>
                <p>{does}</p>
                {how === 'join'
                  ? <button type="button" className="fx-link" aria-haspopup="dialog" onClick={() => openJoin(undefined, undefined, 'Volunteer')}>{btn} <I n="arrow" size={18} stroke={2.2} /></button>
                  : <a className="fx-link" href={`${PAGE.contact}#people`}>{btn} <I n="arrow" size={18} stroke={2.2} /></a>}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Page>
  )
}
