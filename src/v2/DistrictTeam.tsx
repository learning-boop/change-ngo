import { useState, type CSSProperties } from 'react'
import { img } from '../shared'
import { I } from './icons'
import { openJoin } from './Join'
import { Words } from './motion'
import { DISTRICT_PEOPLE, MAP_H, MAP_W, STATES, type District, type Person } from './districts'

/* Our people, state by state: choose a state, then a district (on the map, in the names or in the list),
   and its people (name and position) show beside it. The people are kept in districts.ts. */
const NOBODY: Person[] = [{ name: 'To be announced', role: 'District Coordinator' }]
const byName = (l: District[]) => [...l].sort((a, b) => a.name.localeCompare(b.name))

export default function DistrictTeam() {
  const [st, setSt] = useState(STATES[0])
  const [id, setId] = useState(st.start)
  const [over, setOver] = useState<string | null>(null)
  const cur = st.list.find(d => d.id === id)!
  const tip = st.list.find(d => d.id === (over ?? id))!
  const people = DISTRICT_PEOPLE[id]?.length ? DISTRICT_PEOPLE[id] : NOBODY
  const on = (d: string) => ({ onClick: () => setId(d), onMouseEnter: () => setOver(d), onMouseLeave: () => setOver(null) })
  return (
    <section className="fx-dt" id="districts" aria-labelledby="dt-title">
      <div className="h2-wrap">
        <div className="fx-head fx-dt-head">
          <div>
            <p className="fx-label"><i aria-hidden="true" />Our people</p>
            <h2 id="dt-title" className="fx-split fx-in"><Words t="Find your" /><em><Words t="district team" start={2} /></em></h2>
          </div>
          <label className="fx-dt-pick">
            <span>Choose a district</span>
            <select value={id} onChange={e => setId(e.target.value)}>
              {byName(st.list).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <I n="down" size={18} stroke={2.4} />
          </label>
        </div>
        <div className="fx-dt-bar">
          <div className="fx-dt-states" role="group" aria-label="Choose a state">
            {STATES.map(s => (
              <button key={s.id} type="button" className={s === st ? 'on' : ''} aria-pressed={s === st}
                onClick={() => { setSt(s); setId(s.start); setOver(null) }}>{s.name}</button>
            ))}
          </div>
          <button type="button" className="fx-dt-join" onClick={() => openJoin(st.name, cur.name)}>Join Change NGO <I n="arrow" size={18} stroke={2.4} /></button>
        </div>
        <div className="fx-dt-in">
          {st.map ? (
            <div className="fx-dt-map">
              {/* the list above does the same job for the keyboard and screen readers */}
              <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden="true">
                {st.list.map(d => d.d && <path key={d.id} d={d.d} className={d.id === id ? 'on' : ''} {...on(d.id)} />)}
                {cur.d && <path className="edge" d={cur.d} />}
                {st.list.map(d => !d.d && (
                  <g key={d.id} className={`pt${d.id === id ? ' on' : ''}`} transform={`translate(${d.x} ${d.y})`} {...on(d.id)}>
                    <circle className="hit" r="190" /><circle r="85" />
                  </g>
                ))}
              </svg>
              <span className="fx-dt-tip" aria-hidden="true" style={{ '--x': (tip.x ?? 0) / MAP_W, '--y': (tip.y ?? 0) / MAP_H } as CSSProperties}>{tip.name}</span>
            </div>
          ) : (
            <ul className="fx-dt-names" aria-label={`Districts of ${st.name}`}>
              {byName(st.list).map(d => (
                <li key={d.id}><button type="button" className={d.id === id ? 'on' : ''} aria-pressed={d.id === id} onClick={() => setId(d.id)}>{d.name}</button></li>
              ))}
            </ul>
          )}
          <div className="fx-dt-card" aria-live="polite">
            <div key={id} className="fx-dt-say">
              <p className="lab">{st.name}</p>
              <h3>{cur.name}</h3>
              <ul>
                {people.map(p => (
                  <li key={p.name + p.role}>
                    <span className="ph" aria-hidden="true">{p.photo ? <img src={img(p.photo)} alt="" loading="lazy" /> : <I n="user" size={30} stroke={1.8} />}</span>
                    <p><b>{p.name}</b><span>{p.role}</span>{p.phone && <a href={`tel:${p.phone.replace(/[^+\d]/g, '')}`}>{p.phone}</a>}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        {st.map && <p className="fx-dt-note">The map is only a guide. The points mark the two newest districts, Markapuram and Polavaram.</p>}
      </div>
    </section>
  )
}
