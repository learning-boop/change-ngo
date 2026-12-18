import { useState } from 'react'
import { ABOUT_PAGE, PAGE, SOCIAL, img } from '../shared'
import { I } from './icons'
import { Page, PageHead } from './Page'

/* Press and media: who to ask, the facts, words ready to use, logos and photos. */

const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
/** News & updates, newest first: our own posts, and newspaper, TV or web reports about Change NGO. `from` is who published it.
    { date: '2026-12-01', from: 'The Hindu', title: '…', url: 'https://…' }
    While the list is empty, the section points to Instagram and YouTube. */
const NEWS: { date: string; from: string; title: string; url: string }[] = []
const social = (name: string) => SOCIAL.find(s => s[0] === name)![1]

const SHORT = 'Change NGO is a non-profit based in Vijayawada, Andhra Pradesh. Founded in 2023, it works on food, health, education and safety for people in need.'
const LONG = `Change NGO is a non-profit based in Vijayawada, Andhra Pradesh, working for a better, safer and more equitable society, especially for those in need. It was founded in 2023 by M. Tirumala Rao (UK), M. Sri Hari Krishna (India) and M. Chandra Sekhar (Canada).

Its work covers food, health camps, education and emergency help, through thirteen projects and six programmes, along with six concepts that anyone can join. Change NGO is registered under Reg. No. 54/2023 BK4 and holds 80G and 12A registrations.`

const FACTS: [string, string][] = [
  ['Founded', '2023, in Vijayawada, Andhra Pradesh'],
  ['Founders', 'M. Tirumala Rao (UK), M. Sri Hari Krishna (India), M. Chandra Sekhar (Canada)'],
  ['Chairman', 'M. Sri Hari Krishna'],
  ['Work', '13 projects, 6 programmes and 6 concepts'],
  ['Registration', 'Reg. No. 54/2023 BK4'],
  ['Tax', '80G and 12A registered'],
  ['NITI Aayog', 'AP/2023/0379920'],
  ['CSR', 'CSR00059755'],
  ['Quality', 'ISO 9001:2015'],
]
const LOGOS: [string, string, string][] = [
  ['Black logo', 'For white and light backgrounds', 'change-ngo-logo-black.png'],
  ['White logo', 'For dark backgrounds and photos', 'change-ngo-logo-white.png'],
]
const PHOTOS: [string, string][] = [
  ['food-12', 'A woman receives a food packet in front of a painted wall'],
  ['camp-06', 'The medical camp team and police officers in front of the Change banner'],
  ['camp-02', 'A dentist checks a man’s teeth'],
]

function Words({ name, text }: { name: string; text: string }) {
  const [done, setDone] = useState<'' | 'yes' | 'no'>('')
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setDone('yes') } catch { setDone('no') }
    window.setTimeout(() => setDone(''), 4000)
  }
  return (
    <div className="pr-words">
      <div className="top">
        <h3>{name}</h3>
        <button type="button" onClick={copy} aria-label={`Copy the ${name.toLowerCase()}`}><I n={done === 'yes' ? 'check' : 'copy'} size={18} stroke={2} />{done === 'yes' ? 'Copied' : 'Copy'}</button>
      </div>
      {text.split('\n\n').map(t => <p key={t}>{t}</p>)}
      <span className={done === 'no' ? 'no' : 'fx-sr'} role="status">{done === 'yes' ? 'Copied' : done === 'no' ? 'Your browser didn’t allow copying. Select the words and copy them.' : ''}</span>
    </div>
  )
}

export default function Press() {
  return (
    <Page>
      <PageHead here="Press & media" title="Writing" mark="about us?">
        <p className="pg-lede">Facts, words, logos and photos for journalists, bloggers and students, and the people to ask when you need more.</p>
      </PageHead>

      <section className="pr-desk" aria-labelledby="pr-desk-t">
        <div className="h2-wrap pr-desk-in">
          <h2 id="pr-desk-t">Press contact</h2>
          <div>
            <a className="big" href={`mailto:info@change.ngo?subject=${encodeURIComponent('Press enquiry')}`}>info@change.ngo</a>
            <a className="big" href="tel:+918666666660">0866 666 6660</a>
          </div>
          <div>
            <p>Tell us your publication, your question and your deadline.</p>
            <a className="fx-dc-btn" href={`${PAGE.contact}#media`}><span>Write to us</span></a>
          </div>
        </div>
      </section>

      <section className="pr-kit" aria-labelledby="pr-about">
        <div className="h2-wrap pr-kit-in">
          <div>
            <h2 id="pr-about">About Change NGO</h2>
            <Words name="Short description" text={SHORT} />
            <Words name="Longer description" text={LONG} />
          </div>
          <div>
            <h2>Key facts</h2>
            <dl>{FACTS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
            <a className="fx-link" href={`${ABOUT_PAGE}#transparency`}>See our registrations <I n="arrow" size={18} stroke={2.2} /></a>
          </div>
        </div>
      </section>

      <section className="pr-logos" id="logos" aria-labelledby="pr-logos-t">
        <div className="h2-wrap">
          <h2 id="pr-logos-t">Logos</h2>
          <ul>
            {LOGOS.map(([name, use, file], i) => (
              <li key={file}>
                <div className={`box${i ? ' dark' : ''}`}><img src={`/press/${file}`} alt={`Change NGO ${name.toLowerCase()}`} loading="lazy" /></div>
                <div className="row">
                  <div><h3>{name}</h3><p>{use}</p></div>
                  <a className="fx-dc-btn ghost" href={`/press/${file}`} download aria-label={`Download the ${name.toLowerCase()} (PNG)`}><span>Download PNG</span></a>
                </div>
              </li>
            ))}
          </ul>
          <p className="note">Please keep the logo’s shape and colours as they are. For a larger file, write to us.</p>
        </div>
      </section>

      <section className="pr-photos" aria-labelledby="pr-photos-t">
        <div className="h2-wrap">
          <div className="pr-top">
            <h2 id="pr-photos-t">Photos and films</h2>
            <a className="fx-link" href={PAGE.gallery}>Open the photo gallery <I n="arrow" size={18} stroke={2.2} /></a>
          </div>
          <ul>{PHOTOS.map(([f, alt]) => <li key={f}><img src={img(`gallery/${f}-s`)} alt={alt} loading="lazy" /></li>)}</ul>
          <p className="note">To publish a photo, please ask us first and credit “Change NGO”.</p>
        </div>
      </section>

      <section className="pr-news" id="news" aria-labelledby="pr-news-t">
        <div className="h2-wrap">
          <h2 id="pr-news-t">News & updates</h2>
          {NEWS.length > 0
            ? <ol>{NEWS.map(c => <li key={c.url}><a href={c.url} target="_blank" rel="noopener noreferrer"><time dateTime={c.date}>{day(c.date)}</time><b>{c.title}</b><span>{c.from}</span></a></li>)}</ol>
            : <div className="none">
                <p>See our camps, food drives and events on Instagram and YouTube.</p>
                <div>
                  <a className="fx-dc-btn" href={social('Instagram')} target="_blank" rel="noopener noreferrer"><span>See Instagram</span></a>
                  <a className="fx-dc-btn ghost" href={social('YouTube')} target="_blank" rel="noopener noreferrer"><span>See YouTube</span></a>
                </div>
              </div>}
        </div>
      </section>
    </Page>
  )
}
