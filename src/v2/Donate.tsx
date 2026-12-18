import { useEffect, useRef, useState, type FormEvent } from 'react'
import { I } from './icons'
import { CAUSES } from './data'
import { PAGE } from '../shared'

/* ============================================================
   The donate form. Every Donate button opens it (openDonate()).
   The gift is paid online through Razorpay (UPI, cards, net banking).

   To switch payments on, paste Change NGO's Razorpay *Key ID* below
   (Razorpay dashboard → Account & Settings → API keys). The Key ID is
   public and safe here; never put the Key *Secret* in this file.
   For full safety Razorpay also recommends creating each payment as an
   "order" on a small server first; this form works without one, with
   automatic capture turned on in the Razorpay dashboard.

   Until a key is set, the form still takes the details and offers to
   send them to the team on WhatsApp, so no gift is lost.
   ============================================================ */
const RAZORPAY_KEY: string = ''
/** True once online payment is switched on. The Give and Privacy pages choose their words by it. */
export const PAY_ON = RAZORPAY_KEY !== ''
const WHATSAPP = '919885933339'

const AMOUNTS = [500, 1000, 2500, 5000]
const ANY = 'Where it’s needed most'
const MIN = 100

/** Open the donate form from anywhere, optionally with a cause already chosen. */
export const openDonate = (cause?: string) => window.dispatchEvent(new CustomEvent('cn-donate', { detail: cause }))

type Rzp = { open: () => void; on: (e: string, f: (r: unknown) => void) => void }
declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => Rzp } }
const loadRazorpay = () => new Promise<boolean>(res => {
  if (window.Razorpay) return res(true)
  const s = document.createElement('script')
  s.src = 'https://checkout.razorpay.com/v1/checkout.js'
  s.onload = () => res(true)
  s.onerror = () => res(false)
  document.body.appendChild(s)
})

const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
type Errs = Partial<Record<'amount' | 'name' | 'email' | 'phone' | 'pan' | 'photo', string>>
const NOTE_MAX = 200
const PHOTO_MAX = 5 * 1024 * 1024   // 5 MB

export function DonateForm() {
  const dlg = useRef<HTMLDialogElement>(null)
  const [cause, setCause] = useState(ANY)
  const [pick, setPick] = useState<number | 'other'>(1000)
  const [other, setOther] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [receipt, setReceipt] = useState(false)
  const [pan, setPan] = useState('')
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState<{ url: string; name: string } | null>(null)
  const [errs, setErrs] = useState<Errs>({})
  const [step, setStep] = useState<'form' | 'paying' | 'done' | 'offline' | 'failed'>('form')
  const [payId, setPayId] = useState('')

  const amount = pick === 'other' ? Math.floor(Number(other) || 0) : pick

  useEffect(() => {
    const on = (e: Event) => {
      const c = (e as CustomEvent<string | undefined>).detail
      setCause(c || ANY)
      setStep('form'); setErrs({})
      document.querySelector('.fx-cursor')?.classList.remove('on')
      dlg.current?.showModal()
    }
    window.addEventListener('cn-donate', on)
    return () => window.removeEventListener('cn-donate', on)
  }, [])

  const close = () => dlg.current?.close()

  // the donor's photo is shown here as a preview; it is not uploaded anywhere yet
  const choosePhoto = (f: File | undefined) => {
    if (!f) return
    if (!f.type.startsWith('image/')) { setErrs({ ...errs, photo: 'Choose an image file (JPG, PNG or WebP).' }); return }
    if (f.size > PHOTO_MAX) { setErrs({ ...errs, photo: 'Choose an image under 5 MB.' }); return }
    if (photo) URL.revokeObjectURL(photo.url)
    setPhoto({ url: URL.createObjectURL(f), name: f.name })
    setErrs({ ...errs, photo: undefined })
  }
  const dropPhoto = () => { if (photo) URL.revokeObjectURL(photo.url); setPhoto(null) }

  const check = (): Errs => {
    const e: Errs = {}
    if (amount < MIN) e.amount = `Enter an amount of at least ${inr(MIN)}.`
    if (name.trim().length < 2) e.name = 'Enter your full name.'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Enter a valid email address.'
    if (!/^(\+?91)?[6-9]\d{9}$/.test(phone.replace(/[\s-]/g, ''))) e.phone = 'Enter a 10-digit mobile number.'
    if (receipt && !/^[A-Z]{5}\d{4}[A-Z]$/.test(pan.trim().toUpperCase())) e.pan = 'Enter your 10-character PAN, for example ABCDE1234F.'
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    const e = check()
    setErrs(e)
    if (Object.keys(e).length) {
      dlg.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    if (!RAZORPAY_KEY) { setStep('offline'); return }
    setStep('paying')
    const ok = await loadRazorpay()
    if (!ok || !window.Razorpay) { setStep('failed'); return }
    const rzp = new window.Razorpay({
      key: RAZORPAY_KEY,
      amount: amount * 100,                 // in paise
      currency: 'INR',
      name: 'Change NGO',
      description: cause,
      prefill: { name: name.trim(), email: email.trim(), contact: phone.replace(/[\s-]/g, '') },
      notes: { cause, message: note.trim(), receipt_80g: receipt ? 'yes' : 'no', pan: receipt ? pan.trim().toUpperCase() : '' },
      theme: { color: '#F6D469' },
      handler: (r: { razorpay_payment_id?: string }) => { setPayId(r.razorpay_payment_id || ''); setStep('done'); reopen() },
      // closed without paying: back to our form (or to the "didn't go through" note after a failed try)
      modal: { ondismiss: () => { setStep(s => (s === 'paying' ? 'form' : s)); reopen() } },
    })
    rzp.on('payment.failed', () => setStep('failed'))
    dlg.current?.close()                      // our form steps aside while Razorpay's own payment window is open
    rzp.open()
  }
  const reopen = () => { if (dlg.current && !dlg.current.open) dlg.current.showModal() }

  const waText = `Hello Change NGO, I would like to donate ${inr(amount)} for: ${cause}.\nName: ${name.trim()}\nEmail: ${email.trim()}\nPhone: ${phone.trim()}${note.trim() ? `\nMessage: ${note.trim()}` : ''}${receipt ? '\nI would like an 80G receipt.' : ''}${photo ? '\nI have a photo to share.' : ''}`
  const err = (k: keyof Errs) => errs[k] ? <span className="dn-err" id={`dn-${k}-e`}>{errs[k]}</span> : null
  const bad = (k: keyof Errs) => errs[k] ? { 'aria-invalid': true as const, 'aria-describedby': `dn-${k}-e` } : {}
  const fix = (k: keyof Errs) => { if (errs[k]) setErrs({ ...errs, [k]: undefined }) }

  return (
    <dialog ref={dlg} className="dn" aria-labelledby="dn-title" onClick={e => { if (e.target === dlg.current) close() }}>
      <div className="dn-in">
        <button type="button" className="dn-x" aria-label="Close" onClick={close}><I n="close" size={22} stroke={2} /></button>

        {step === 'done' ? (
          <div className="dn-msg">
            <span className="dn-ic"><I n="heart" size={30} stroke={2} /></span>
            <h2 id="dn-title">Thank you, {name.trim().split(' ')[0]}.</h2>
            <p>Your gift of <b>{inr(amount)}</b> for <b>{cause}</b> went through. A receipt is on its way to {email.trim()}.</p>
            {payId && <p className="dn-small">Payment reference: {payId}</p>}
            <button type="button" className="dn-go" onClick={close}>Done</button>
          </div>
        ) : step === 'offline' || step === 'failed' ? (
          <div className="dn-msg">
            <span className="dn-ic"><I n="handheart" size={30} stroke={2} /></span>
            <h2 id="dn-title">{step === 'failed' ? 'The payment didn’t go through' : 'Online payment is coming soon'}</h2>
            <p>{step === 'failed'
              ? 'Nothing was taken from your account. You can try again, or send us your details and we’ll help you complete your gift.'
              : 'We’re setting up card and UPI payments on this site. Send us your details and our team will share how to complete your gift of '}
              {step === 'offline' && <><b>{inr(amount)}</b>.</>}
            </p>
            <a className="dn-go" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer">
              <I n="whatsapp" size={20} stroke={1.8} />Send on WhatsApp
            </a>
            <button type="button" className="dn-back" onClick={() => setStep('form')}>{step === 'failed' ? 'Try again' : 'Back to the form'}</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className="dn-label"><i aria-hidden="true" />Donate</p>
            <h2 id="dn-title">Give today. <em>Change a life.</em></h2>

            <fieldset className="dn-amt">
              <legend>Choose an amount</legend>
              <div className="dn-chips">
                {AMOUNTS.map(a => (
                  <label key={a} className={pick === a ? 'on' : ''}>
                    <input type="radio" name="dn-amount" checked={pick === a} onChange={() => { setPick(a); fix('amount') }} />{inr(a)}
                  </label>
                ))}
                <label className={pick === 'other' ? 'on' : ''}>
                  <input type="radio" name="dn-amount" checked={pick === 'other'} onChange={() => setPick('other')} />Other
                </label>
              </div>
              {pick === 'other' && (
                <div className="dn-field dn-other">
                  <span className="dn-rs" aria-hidden="true">₹</span>
                  <input type="number" inputMode="numeric" min={MIN} step={1} placeholder="Amount" aria-label="Amount in rupees" autoFocus
                    value={other} onChange={e => { setOther(e.target.value); fix('amount') }} {...bad('amount')} />
                </div>
              )}
              {err('amount')}
            </fieldset>

            <label className="dn-field">
              <span>Cause</span>
              <select value={cause} onChange={e => setCause(e.target.value)}>
                <option>{ANY}</option>
                {CAUSES.map(c => <option key={c.title}>{c.title}</option>)}
                {cause !== ANY && !CAUSES.some(c => c.title === cause) && <option>{cause}</option>}
              </select>
            </label>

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
              <span>Email</span>
              <input type="email" autoComplete="email" placeholder="name@example.com" value={email} onChange={e => { setEmail(e.target.value); fix('email') }} {...bad('email')} />
              {err('email')}
            </label>

            <div className="dn-field">
              <span id="dn-photo-l">Your photo <small>(optional)</small></span>
              <div className={`dn-photo${photo ? ' has' : ''}`}>
                {photo
                  ? <><img src={photo.url} alt="Your chosen photo" /><span className="dn-photo-n">{photo.name}</span>
                      <button type="button" className="dn-back" onClick={dropPhoto}>Remove</button></>
                  : <label className="dn-photo-pick">
                      <input type="file" accept="image/*" aria-labelledby="dn-photo-l" onChange={e => { choosePhoto(e.target.files?.[0]); e.target.value = '' }}
                        {...(errs.photo ? { 'aria-invalid': true as const, 'aria-describedby': 'dn-photo-e' } : {})} />
                      <I n="plus" size={20} stroke={2.2} /><span>Add a photo<small>JPG, PNG or WebP, up to 5 MB</small></span>
                    </label>}
              </div>
              {err('photo')}
            </div>

            <label className="dn-field">
              <span>A few words <small>(optional)</small></span>
              <textarea rows={3} maxLength={NOTE_MAX} placeholder="Why this cause matters to you, or who this gift is in honour of"
                value={note} onChange={e => setNote(e.target.value)} />
              <small className="dn-count" aria-live="polite">{note.length} / {NOTE_MAX}</small>
            </label>

            <label className="dn-check">
              <input type="checkbox" checked={receipt} onChange={e => { setReceipt(e.target.checked); fix('pan') }} />
              <span>I’d like an 80G tax receipt</span>
            </label>
            {receipt && (
              <label className="dn-field">
                <span>PAN</span>
                <input autoComplete="off" autoCapitalize="characters" maxLength={10} placeholder="ABCDE1234F" value={pan}
                  onChange={e => { setPan(e.target.value.toUpperCase()); fix('pan') }} {...bad('pan')} />
                {err('pan')}
              </label>
            )}

            <button type="submit" className="dn-go" disabled={step === 'paying'}>
              {step === 'paying' ? 'Opening payment…' : <>Donate {amount >= MIN ? inr(amount) : ''} <I n="arrow" size={20} stroke={2.2} /></>}
            </button>
            <p className="dn-small"><I n="shield" size={16} stroke={2} /><span>Secure payment by UPI, card or net banking. Donations are eligible for tax benefit under Section 80G. <a href={PAGE.privacy}>Privacy policy</a></span></p>
          </form>
        )}
      </div>
    </dialog>
  )
}
