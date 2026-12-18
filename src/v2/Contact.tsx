import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PAGE, SOCIAL, img } from '../shared'
import { I } from './icons'
import { Page, PageHead } from './Page'

/* Contact: the details, and one form for every kind of enquiry. The site has no server, so the form
   writes the message for the visitor to send from their own WhatsApp or email.
   /contact#partnership (or any id below) opens the page with that subject chosen. */
const WHATSAPP = '919885933339'
const EMAIL = 'info@change.ngo'
const TOPICS: [string, string, string][] = [
  ['general', 'General question', 'What would you like to know?'],
  ['partnership', 'Corporate partnership (CSR)', 'Your company, the cause you care about, and when you would like to begin'],
  ['volunteer', 'Volunteering', 'Where you live, what you enjoy doing, and when you are free'],
  ['school', 'School partnership', 'The name and place of the school, and what it needs or can offer'],
  ['fundraise', 'Fundraising for Change NGO', 'Your idea, the date, and how we can help'],
  ['donation', 'A donation or receipt', 'The date and amount of your gift, and your question. Please don’t write card or bank details here.'],
  ['media', 'Press and media', 'Your publication, your question and your deadline'],
  ['award', 'An award nomination', 'Which award, who you are nominating, where they live and what they have done'],
  ['people', 'Joining as a member, mentor or ambassador', 'Which one, a few lines about you, and where you live'],
  ['accounts', 'Our accounts and reports', 'What you would like to know'],
  ['careers', 'Careers', 'The work you do, and the work you are looking for'],
]
const ENQUIRIES: [string, string, string][] = [
  ['partnership', 'Partnership enquiries', 'CSR projects, grants and employee volunteering.'],
  ['volunteer', 'Volunteer enquiries', 'Helping at a camp, a class or a food drive, and internships.'],
  ['donation', 'Donations & receipts', 'Questions about a gift or an 80G receipt.'],
]
const ADDRESS = '30-20-31/A, Nehru Street, Sitaramapuram, Vijayawada 520004, Andhra Pradesh'
const MAX = 800

type Key = 'name' | 'reach' | 'msg'
function Write({ topic, setTopic }: { topic: string; setTopic: (t: string) => void }) {
  const form = useRef<HTMLFormElement>(null)
  const [name, setName] = useState('')
  const [reach, setReach] = useState('')
  const [msg, setMsg] = useState('')
  const [errs, setErrs] = useState<Partial<Record<Key, string>>>({})
  const [sent, setSent] = useState<'' | 'WhatsApp' | 'email'>('')
  const [, label, hint] = TOPICS.find(t => t[0] === topic) ?? TOPICS[0]

  const text = `Hello Change NGO,\n\n${msg.trim()}\n\nAbout: ${label}\nName: ${name.trim()}\nReach me at: ${reach.trim()}`
  const send = (by: 'WhatsApp' | 'email') => {
    const e: typeof errs = {}
    if (name.trim().length < 2) e.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(reach.trim()) && !/^\+?\d{10,15}$/.test(reach.replace(/[\s()-]/g, ''))) e.reach = 'Enter an email address or a mobile number, so we can reply.'
    if (msg.trim().length < 5) e.msg = 'Write your message.'
    setErrs(e)
    if (Object.keys(e).length) {
      setSent('')
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    if (by === 'WhatsApp') window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
    else window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`${label}: ${name.trim()}`)}&body=${encodeURIComponent(text)}`
    setSent(by)
  }
  const submit = (ev: FormEvent) => { ev.preventDefault(); send('WhatsApp') }
  const err = (k: Key) => errs[k] ? <span className="dn-err" id={`ct-${k}-e`}>{errs[k]}</span> : null
  const bad = (k: Key) => errs[k] ? { 'aria-invalid': true as const, 'aria-describedby': `ct-${k}-e` } : {}
  const fix = (k: Key) => { setSent(''); if (errs[k]) setErrs({ ...errs, [k]: undefined }) }

  return (
    <form ref={form} className="pg-form" id="write" onSubmit={submit} noValidate aria-labelledby="ct-title">
      <h2 id="ct-title">Write to us</h2>
      <label className="dn-field">
        <span>What is it about?</span>
        <select value={topic} onChange={e => { setTopic(e.target.value); setSent('') }}>{TOPICS.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
      </label>
      <div className="dn-row">
        <label className="dn-field">
          <span>Your name</span>
          <input autoComplete="name" value={name} onChange={e => { setName(e.target.value); fix('name') }} {...bad('name')} />
          {err('name')}
        </label>
        <label className="dn-field">
          <span>Email or mobile number</span>
          <input value={reach} onChange={e => { setReach(e.target.value); fix('reach') }} {...bad('reach')} />
          {err('reach')}
        </label>
      </div>
      <label className="dn-field">
        <span>Your message</span>
        <textarea rows={5} maxLength={MAX} placeholder={hint} value={msg} onChange={e => { setMsg(e.target.value); fix('msg') }} {...bad('msg')} />
        {err('msg')}
      </label>
      <div className="pg-form-go">
        <button type="submit" className="dn-go"><I n="whatsapp" size={20} stroke={1.8} />Send on WhatsApp</button>
        <button type="button" className="dn-go alt" onClick={() => send('email')}><I n="mail" size={20} stroke={1.8} />Send by email</button>
      </div>
      <p className="pg-form-note" role="status">
        {sent
          ? <><b>One last step:</b> your message is ready in your {sent === 'email' ? 'email app' : 'WhatsApp'}. Press Send there. If nothing opened, write to {EMAIL}.</>
          : <>Your message opens in your own WhatsApp or email app, and you press Send there. <a href={PAGE.privacy}>Privacy policy</a></>}
      </p>
    </form>
  )
}

export default function Contact() {
  const [topic, setTopic] = useState('general')
  const choose = (t: string) => {
    setTopic(t)
    document.getElementById('write')?.scrollIntoView()
    document.querySelector<HTMLElement>('#write select')?.focus({ preventScroll: true })
  }
  useEffect(() => {
    const on = () => { const t = window.location.hash.slice(1); if (TOPICS.some(x => x[0] === t)) { setTopic(t); document.getElementById('write')?.scrollIntoView({ behavior: 'instant' }) } }
    on()
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return (
    <Page className="pg-contact">
      <PageHead here="Contact us" title="Talk to" mark="our team">
        <p className="pg-lede">A question, an idea or someone who needs help: write, call or visit us in Vijayawada.</p>
      </PageHead>
      <section className="pg-ct" aria-label="Contact details and form">
        <div className="h2-wrap pg-ct-in">
          <div className="pg-ct-how">
            <dl>
              <div><dt><I n="phone" size={20} stroke={1.8} />Call</dt><dd><a href="tel:08666666660">0866 666 6660</a></dd></div>
              <div><dt><I n="whatsapp" size={20} stroke={1.6} />WhatsApp</dt><dd><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">+91 98859 33339</a></dd></div>
              <div><dt><I n="mail" size={20} stroke={1.8} />Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
              <div><dt><I n="pin" size={20} stroke={1.8} />Visit</dt>
                <dd className="addr">30-20-31/A, Nehru Street, Sitaramapuram,<br />Vijayawada – 520004, Andhra Pradesh
                  <a className="fx-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`} target="_blank" rel="noopener noreferrer">Open in Maps <I n="arrow" size={16} stroke={2.2} /></a></dd></div>
            </dl>
            <ul className="pg-soc" aria-label="Social media">
              {SOCIAL.map(([n, href, icon]) => (
                <li key={n}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Change NGO on ${n}`}><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">{icon}</svg></a></li>
              ))}
            </ul>
          </div>
          <Write topic={topic} setTopic={setTopic} />
        </div>
      </section>
      <section className="pg-enq" aria-label="Kinds of enquiry">
        <div className="h2-wrap">
          <ul>{ENQUIRIES.map(([t, name, text]) => (
            <li key={t}><h2>{name}</h2><p>{text}</p><button type="button" className="fx-link" onClick={() => choose(t)}>Write to us <I n="arrow" size={18} stroke={2.2} /></button></li>
          ))}</ul>
        </div>
      </section>
      <section className="pg-city"><img src={img('vijayawada-barrage')} alt="Prakasam Barrage and the hills of Vijayawada at sunset" width={2048} height={186} loading="lazy" /></section>
    </Page>
  )
}
