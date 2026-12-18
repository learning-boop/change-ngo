import { useEffect, useRef, useState, type FormEvent } from 'react'
import { I } from './icons'
import { STATES } from './districts'
import { PAGE } from '../shared'

/* ============================================================
   The "Join Change NGO" form. openJoin(state, district) opens it,
   already filled with the place chosen in "Find your district team".
   The site has no server to keep answers, so the form writes them
   into a WhatsApp message to the team, which the person then sends.
   It shares its look with the donate form (donate.css).
   ============================================================ */
const WHATSAPP = '919885933339'
const OTHER = 'Another place'
const ROLES = ['Volunteer', 'Intern', 'District Coordinator', 'Partner or CSR', 'Something else']
const NOTE_MAX = 200

export const openJoin = (state?: string, district?: string, role?: 'Volunteer' | 'Intern' | 'District Coordinator') => window.dispatchEvent(new CustomEvent('cn-join', { detail: { state, district, role } }))

type Key = 'name' | 'phone' | 'email' | 'district'
export function JoinForm() {
  const dlg = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [state, setState] = useState(STATES[0].name)
  const [district, setDistrict] = useState('')
  const [role, setRole] = useState(ROLES[0])
  const [note, setNote] = useState('')
  const [errs, setErrs] = useState<Partial<Record<Key, string>>>({})
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ state?: string; district?: string; role?: string }>).detail
      if (d?.state) { setState(d.state); setDistrict(d.district ?? '') }
      if (d?.role) setRole(d.role)
      setErrs({}); setSent(false)
      document.querySelector('.fx-cursor')?.classList.remove('on')
      dlg.current?.showModal()
    }
    window.addEventListener('cn-join', on)
    return () => window.removeEventListener('cn-join', on)
  }, [])
  const close = () => dlg.current?.close()

  const list = STATES.find(s => s.name === state)?.list
  const text = `Hello Change NGO, I would like to join you.\nName: ${name.trim()}\nMobile: ${phone.trim()}${email.trim() ? `\nEmail: ${email.trim()}` : ''}\nPlace: ${district.trim()}${list ? `, ${state}` : ''}\nJoin as: ${role}${note.trim() ? `\nAbout me: ${note.trim()}` : ''}`
  const link = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    const e: typeof errs = {}
    if (name.trim().length < 2) e.name = 'Enter your full name.'
    if (!/^\+?\d{10,15}$/.test(phone.replace(/[\s()-]/g, ''))) e.phone = 'Enter your mobile number, with the country code if you are outside India.'
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Enter a valid email address, or leave it empty.'
    if (!district.trim()) e.district = list ? 'Choose your district.' : 'Enter your city or district.'
    setErrs(e)
    if (Object.keys(e).length) {
      requestAnimationFrame(() => dlg.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    window.open(link, '_blank', 'noopener')
    setSent(true)
  }
  const err = (k: Key) => errs[k] ? <span className="dn-err" id={`jn-${k}-e`}>{errs[k]}</span> : null
  const bad = (k: Key) => errs[k] ? { 'aria-invalid': true as const, 'aria-describedby': `jn-${k}-e` } : {}
  const fix = (k: Key) => { if (errs[k]) setErrs({ ...errs, [k]: undefined }) }

  return (
    <dialog ref={dlg} className="dn" aria-labelledby="jn-title" onClick={e => { if (e.target === dlg.current) close() }}>
      <div className="dn-in">
        <button type="button" className="dn-x" aria-label="Close" onClick={close}><I n="close" size={22} stroke={2} /></button>
        {sent ? (
          <div className="dn-msg">
            <span className="dn-ic"><I n="whatsapp" size={30} stroke={1.8} /></span>
            <h2 id="jn-title">One last step</h2>
            <p>WhatsApp opens with your details filled in. <b>Press Send there</b>, and our team will reply to you.</p>
            <a className="dn-go" href={link} target="_blank" rel="noopener noreferrer"><I n="whatsapp" size={20} stroke={1.8} />Open WhatsApp again</a>
            <button type="button" className="dn-back" onClick={() => setSent(false)}>Back to the form</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className="dn-label"><i aria-hidden="true" />Join us</p>
            <h2 id="jn-title">Join <em>Change NGO</em></h2>
            <div className="dn-row">
              <label className="dn-field">
                <span>Full name</span>
                <input autoComplete="name" value={name} onChange={e => { setName(e.target.value); fix('name') }} {...bad('name')} />
                {err('name')}
              </label>
              <label className="dn-field">
                <span>Mobile number</span>
                <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" value={phone} onChange={e => { setPhone(e.target.value); fix('phone') }} {...bad('phone')} />
                {err('phone')}
              </label>
            </div>
            <label className="dn-field">
              <span>Email <small>(optional)</small></span>
              <input type="email" autoComplete="email" placeholder="name@example.com" value={email} onChange={e => { setEmail(e.target.value); fix('email') }} {...bad('email')} />
              {err('email')}
            </label>
            <div className="dn-row">
              <label className="dn-field">
                <span>State</span>
                <select value={state} onChange={e => { setState(e.target.value); setDistrict(''); fix('district') }}>
                  {STATES.map(s => <option key={s.id}>{s.name}</option>)}
                  <option>{OTHER}</option>
                </select>
              </label>
              <label className="dn-field">
                <span>{list ? 'District' : 'City or district'}</span>
                {list ? (
                  <select value={district} onChange={e => { setDistrict(e.target.value); fix('district') }} {...bad('district')}>
                    <option value="">Choose a district</option>
                    {[...list].sort((a, b) => a.name.localeCompare(b.name)).map(d => <option key={d.id}>{d.name}</option>)}
                  </select>
                ) : (
                  <input autoComplete="address-level2" value={district} onChange={e => { setDistrict(e.target.value); fix('district') }} {...bad('district')} />
                )}
                {err('district')}
              </label>
            </div>
            <label className="dn-field">
              <span>I want to join as</span>
              <select value={role} onChange={e => setRole(e.target.value)}>{ROLES.map(r => <option key={r}>{r}</option>)}</select>
            </label>
            <label className="dn-field">
              <span>About you <small>(optional)</small></span>
              <textarea rows={3} maxLength={NOTE_MAX} placeholder="Your work, your skills, or when you are free" value={note} onChange={e => setNote(e.target.value)} />
              <small className="dn-count" aria-live="polite">{note.length} / {NOTE_MAX}</small>
            </label>
            <button type="submit" className="dn-go"><I n="whatsapp" size={20} stroke={1.8} />Send on WhatsApp</button>
            <p className="dn-small"><I n="shield" size={16} stroke={2} /><span>Your details go only to the Change NGO team, in your own WhatsApp message. <a href={PAGE.privacy}>Privacy policy</a></span></p>
          </form>
        )}
      </div>
    </dialog>
  )
}
