import { type ReactNode } from 'react'
import { PAGE } from '../shared'
import { FILM_PHOTOS, type Credit } from './CityFilm'
import { PAY_ON } from './Donate'
import { INSPIRATION_PHOTOS } from './Inspiration'
import { NEWS_PHOTOS } from './newsPhotos'
import { Page, PageHead } from './Page'

/* Privacy policy, Terms of use, and Credits & copyright.
   PRIVACY AND TERMS ARE DRAFTS: they describe what this website really does today (checked in the code),
   but Change NGO and its lawyer or accountant should read them before relying on them.
   If the site starts doing something new with people's details (a server, a newsletter, analytics),
   change the privacy policy on the same day. */
const UPDATED = '18 December 2026'
const Mail = () => <a href="mailto:info@change.ngo">info@change.ngo</a>
const Tel = () => <a href="tel:08666666660">0866 666 6660</a>
const Out = ({ to, children }: { to: string; children: ReactNode }) => <a href={to} target="_blank" rel="noopener noreferrer">{children}</a>

export type Part = [string, string, ReactNode]   // id, heading, words
export function Doc({ here, title, mark, lede, parts, dated }: { here: string; title: string; mark: string; lede: string; parts: Part[]; dated?: boolean }) {
  return (
    <Page>
      <PageHead here={here} title={title} mark={mark}>
        <p className="pg-lede">{lede}</p>
        {dated && <p className="pg-dated">Last updated {UPDATED}</p>}
      </PageHead>
      <section className="pg-doc" aria-label={here}>
        <div className="h2-wrap pg-doc-in">
          <nav className="pg-index" aria-label="On this page"><ul>{parts.map(([id, h]) => <li key={id}><a href={`#${id}`}>{h}</a></li>)}</ul></nav>
          <div className="pg-doc-tx">{parts.map(([id, h, words]) => <section key={id} id={id}><h2>{h}</h2>{words}</section>)}</div>
        </div>
      </section>
    </Page>
  )
}

const PRIVACY: Part[] = [
  ['short', 'In short', <>
    <p>This website has no accounts, and it does not keep a database of its visitors. The forms prepare a message, and nothing reaches us until you press Send in your own WhatsApp or email{PAY_ON ? ', or pay a donation' : ''}. We do not sell or rent your details to anyone.</p>
  </>],
  ['collect', 'What we receive from you', <>
    <p><b>When you ask to join us:</b> your name, mobile number, state and district, the role you choose, and, if you add them, your email and a short note.</p>
    <p><b>When you want to donate:</b> the amount and cause, your name, mobile number and email, and, if you add them, a message and your PAN. {PAY_ON ? 'We ask for your PAN only when you want an 80G receipt.' : 'We ask for your PAN only when you want an 80G receipt, and the WhatsApp message leaves it out: our team will ask you for it.'}</p>
    <p><b>When you contact us:</b> your name, your email or mobile number, and what you write.</p>
    <p>The photo you can add in the donate form is shown only on your own screen. The website does not upload it.</p>
  </>],
  ['use', 'How we use it', <>
    <p>We use your details to answer you, to bring you into a team near you, to handle your gift and send your receipt, and to keep the records that the law asks a charity to keep. If you ask for an 80G receipt, your name, PAN and gift are also included in what we report to the Income Tax Department.</p>
    <p>We will not add you to a mailing list unless you ask us to.</p>
  </>],
  ['others', 'Other services this site uses', <>
    <p>Some parts of the site come from other companies. They receive the usual technical details of a visit, such as your internet address and the kind of device you use, and they follow their own privacy policies.</p>
    <ul>
      <li><b>Vercel</b> hosts the website, and may count visits for us without showing who you are.</li>
      <li><b>Google Fonts</b> supplies the lettering.</li>
      <li><b>YouTube</b> supplies the video pictures, and plays a video when you press it.</li>
      <li><b>WhatsApp</b> carries your message when you choose to send one.</li>
      <li><b>Razorpay</b> {PAY_ON ? 'takes donations paid online. It receives your name, email, mobile number, message and, for an 80G receipt, your PAN. Your card or bank details go to Razorpay and never to us.' : 'will take donations when online payment begins. It is not in use yet.'}</li>
    </ul>
  </>],
  ['cookies', 'Cookies', <p>We set no cookies of our own. YouTube{PAY_ON ? ' and Razorpay' : ''} may set some when you play a video{PAY_ON ? ' or make a payment' : ''}. You can block or clear cookies in your browser, and the rest of the site will still work.</p>],
  ['keep', 'How long we keep it', <p>We keep messages for as long as we need them to help you. We keep donation records for as long as tax and charity law requires, and then delete them.</p>],
  ['children', 'Children', <p>If you are under 18, please ask a parent or guardian to write to us, join or donate for you.</p>],
  ['rights', 'Your choices', <p>You can ask what we hold about you, ask us to correct or delete it, or tell us to stop contacting you. Write to <Mail /> or call <Tel />. We may have to keep some donation records if the law requires it, and we will tell you if so.</p>],
  ['changes', 'Changes and questions', <p>If we change this policy, we will change the date at the top of the page. For questions or complaints about your privacy, write to <Mail />, or to Change NGO, 30-20-31/A, Nehru Street, Sitaramapuram, Vijayawada – 520004, Andhra Pradesh.</p>],
]

const TERMS: Part[] = [
  ['about', 'About these terms', <p>This website belongs to Change NGO, a non-profit organisation in Vijayawada, Andhra Pradesh (Reg. No. 54/2023 BK4). By using it, you agree to these terms. If you do not agree, please do not use the site.</p>],
  ['using', 'Using the site', <>
    <p>You are welcome to read, share and link to our pages. Please do not:</p>
    <ul>
      <li>use the site to break the law, cheat anyone or cause harm,</li>
      <li>collect money or details from people in Change NGO’s name without our written permission,</li>
      <li>try to damage the site or get into parts that are not public,</li>
      <li>give false details, or someone else’s details without their consent.</li>
    </ul>
  </>],
  ['donations', 'Donations', <>
    <p>Donations are gifts. They are used for the cause you choose. If that cause has all it needs, or can no longer go ahead, we may use your gift for similar work.</p>
    <p>Donations to Change NGO are eligible for tax benefit under Section 80G. You need to give us your PAN for the receipt, and the benefit you get depends on tax law and on your own situation.</p>
    {!PAY_ON && <p>Online payment on this site is not switched on yet. Until it is, our team will tell you how to complete your gift.</p>}
  </>],
  ['refunds', 'Refunds', <p>If you gave the wrong amount, paid twice or did not mean to give, write to <Mail /> as soon as you can, with the date, the amount and the payment reference. We will look into it and reply. We may not be able to return a gift once it has been spent or a tax receipt has been issued.</p>],
  ['volunteers', 'Volunteers', <p>Filling in a form is a request to join, not a job offer or a contract. Our team will talk to you before you start, and may ask for proof of identity, above all for work with children or elders.</p>],
  ['content', 'Words, pictures and names', <p>The words, design and logo on this site belong to Change NGO unless we say otherwise. Some photographs belong to other people and have their own licences. See <a href={PAGE.credits}>Credits &amp; copyright</a>.</p>],
  ['links', 'Links to other sites', <p>We link to other sites, such as YouTube, Instagram and WhatsApp. We do not run them and are not responsible for what they show or do.</p>],
  ['care', 'Accuracy', <p>We take care to keep this site correct, but there may be mistakes, and things change. Nothing here is medical, legal or tax advice. In an emergency, call 112.</p>],
  ['law', 'Law and changes', <p>These terms follow the laws of India. We may update them, and will change the date at the top of the page when we do. Questions? Write to <Mail />.</p>],
]

const Photos = ({ list }: { list: Credit[] }) => (
  <ul className="pg-photos">{list.map(p => (
    <li key={p.file}><Out to={`https://commons.wikimedia.org/wiki/File:${p.file}`}>{p.what}</Out><span>by {p.by}</span><span>{p.url ? <Out to={p.url}>{p.lic}</Out> : p.lic}</span></li>
  ))}</ul>
)
const CREDITS: Part[] = [
  ['copyright', 'Copyright', <>
    <p>© {new Date().getFullYear()} Change NGO. Our words, design and logo may not be used to raise money, or to suggest that we support something, without our written permission.</p>
    <p>Want to use something from this site in a school project, a news story or a post? You are welcome to ask: <Mail />.</p>
  </>],
  ['news', 'Photographs in Latest news', <><p>Cropped to fit. They illustrate the stories and were not taken at our events.</p><Photos list={Object.values(NEWS_PHOTOS)} /></>],
  ['inspiration', 'Photographs in Our inspiration', <><p>Cropped to fit.</p><Photos list={INSPIRATION_PHOTOS} /></>],
  ['film', 'The film of Vijayawada', <><p>Made from these photographs, cropped and set in motion. The film is shared under <Out to="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</Out>.</p><Photos list={FILM_PHOTOS} /></>],
  ['other', 'Lettering and maps', <p>The lettering is Montserrat and Caveat, from Google Fonts. The district shapes of Tamil Nadu and Karnataka are simplified from the open project <Out to="https://github.com/udit-001/india-maps-data">india-maps-data</Out>.</p>],
  ['mistake', 'Is something wrong?', <p>If a photograph is yours and the credit is missing or wrong, write to <Mail /> and we will put it right.</p>],
]

export const Privacy = () => <Doc here="Privacy policy" title="Your details," mark="kept private" lede="What this website learns about you, what we do with it, and how to ask us to change or delete it." parts={PRIVACY} dated />
export const Terms = () => <Doc here="Terms of use" title="Terms" mark="of use" lede="The simple rules for using this website and giving through it." parts={TERMS} dated />
export const Credits = () => <Doc here="Credits & copyright" title="With" mark="thanks" lede="The people whose photographs and work you see on this site, and how our own may be used." parts={CREDITS} />
