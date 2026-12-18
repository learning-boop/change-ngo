import { type ReactNode } from 'react'
import { PAGE, img } from '../shared'
import { CAUSES } from './data'
import { PAY_ON, openDonate } from './Donate'
import { I } from './icons'
import { Page, PageHead } from './Page'
import { ShareCard, openShare } from './Share'

/* Ways to give. The causes are shown without "raised" amounts: those on the home page are samples
   until Change NGO sends the real ones. The words about paying change by themselves once the
   Razorpay key is set in Donate.tsx (PAY_ON). */

/** name, what it means, the button, and the cause written in the donate form (or an address to go to). */
const WAYS: { id: string; name: string; text: string; btn: string; cause?: string; to?: string }[] = [
  { id: 'online', name: 'A gift today', text: 'Any amount from ₹100. Choose a cause, or let us use it where it is needed most.', btn: 'Donate', cause: '' },
  { id: 'child', name: 'Sponsor a child', text: 'Help a child from a low-income family stay in school, with books, supplies and learning support. We will talk with you about what is needed and for how long.', btn: 'Sponsor a child', cause: 'Sponsor a child' },
  { id: 'school', name: 'Sponsor a school', text: 'Help a village or government school with what it is missing, from slates and books to a digital classroom.', btn: 'Sponsor a school', cause: 'Sponsor a school' },
  { id: 'occasion', name: 'Give on an occasion', text: 'Mark a birthday, a wedding or an anniversary with meals, school kits or trees in place of presents.', btn: 'Give for an occasion', cause: 'A gift for a special occasion' },
  { id: 'honour', name: 'In honour of someone', text: 'Thank a teacher, a parent or a friend with a gift in their name. Write their name in the message box of the form.', btn: 'Give in honour', cause: 'A gift in honour of someone' },
  { id: 'memory', name: 'In memory of someone', text: 'Remember a person you love through help for someone who needs it. Write their name in the message box of the form.', btn: 'Give in memory', cause: 'A gift in memory of someone' },
  { id: 'fundraise', name: 'Fundraise with us', text: 'Run a race, hold an event or ask your friends and colleagues. Tell us your idea and we will help you plan it.', btn: 'Share your idea', to: `${PAGE.contact}#fundraise` },
]

const STEPS: [string, ReactNode][] = PAY_ON
  ? [['Choose', 'Pick an amount and a cause in the donate form.'], ['Pay', 'By UPI, card or net banking, through Razorpay.'], ['Get your receipt', 'Tick the 80G box and give your PAN if you want to claim the tax benefit.']]
  : [['Choose', 'Pick an amount and a cause in the donate form.'], ['Send it to us', 'Online payment is being set up. For now the form opens a WhatsApp message to our team, who will tell you how to pay.'], ['Get your receipt', 'Tick the 80G box and give your PAN if you want to claim the tax benefit.']]

export default function Give() {
  return (
    <Page>
      <PageHead here="Ways to give" title="Small gifts" mark="change lives" photo="wish-gift" pos="38% 40%" dark>
        <p className="pg-lede">Give today, give in someone’s name, or stand by a child or a school. Donations to Change NGO are eligible for tax benefit under Section 80G.</p>
        <button type="button" className="pg-yellow" aria-haspopup="dialog" onClick={() => openDonate()}>Donate online <I n="arrow" size={20} stroke={2.2} /></button>
      </PageHead>

      <section className="pg-give" aria-labelledby="gv-ways">
        <div className="h2-wrap">
          <h2 id="gv-ways">Choose how you give</h2>
          <ul className="pg-give-list">
            {WAYS.map(w => (
              <li key={w.id} id={w.id}>
                <h3>{w.name}</h3>
                <p>{w.text}</p>
                {w.to
                  ? <a className="fx-dc-btn ghost" href={w.to}><span>{w.btn}</span></a>
                  : <button type="button" className={`fx-dc-btn${w.id === 'online' ? '' : ' ghost'}`} aria-haspopup="dialog" onClick={() => openDonate(w.cause || undefined)}><span>{w.btn}</span></button>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pg-causes" id="causes" aria-labelledby="gv-causes">
        <div className="h2-wrap">
          <h2 id="gv-causes">Or pick a cause</h2>
          <ul>
            {CAUSES.map(c => (
              <li key={c.id}>
                <div className="ph"><img src={img(c.photo)} alt="" loading="lazy" style={{ objectPosition: c.id === 'food' ? '50% 24%' : c.pos }} /></div>
                <h3>{c.title}</h3>
                <div className="act">
                  <button type="button" className="fx-link" aria-haspopup="dialog" aria-label={`Donate: ${c.title}`} onClick={() => openDonate(c.title)}>Donate <I n="arrow" size={18} stroke={2.2} /></button>
                  <button type="button" className="pg-share" aria-haspopup="dialog" aria-label={`Share: ${c.title}`} title="Share" onClick={() => openShare(c)}><I n="share" size={18} stroke={2} /></button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pg-steps" aria-labelledby="gv-steps">
        <div className="h2-wrap pg-steps-in">
          <div>
            <h2 id="gv-steps">How your gift reaches us</h2>
            <p>How much tax you can save depends on your own situation, so please ask your tax adviser. For any question about a gift or a receipt, <a href={`${PAGE.contact}#donation`}>write to us</a> or call <a href="tel:08666666660">0866 666 6660</a>.</p>
          </div>
          <ol>{STEPS.map(([t, d]) => <li key={t}><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol>
        </div>
      </section>
      <ShareCard />
    </Page>
  )
}
