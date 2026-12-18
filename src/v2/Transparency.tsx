import { type ReactNode } from 'react'
import { CERTS, PAGE } from '../shared'
import { CERT_NOTES } from './data'
import { I } from './icons'
import { Page, PageHead } from './Page'

/* Financials and transparency. No amounts are shown until Change NGO sends them.
   SPENDING: how each ₹100 was spent in a year, from the audited accounts, e.g. [['Projects', 82], …] (adds up to 100).
   REPORTS: put the PDF in public/reports and add { year: '2025–26', title: 'Annual report', file: 'annual-report.pdf' }.
   Both parts show by themselves once they are filled. */
const SPENDING: { year: string; parts: [string, number][] } = { year: '', parts: [] }
const REPORTS: { year: string; title: string; file: string }[] = []

const NUMBERS: Record<string, string> = { 'NITI Aayog': 'AP/2023/0379920', CSR: 'CSR00059755', ISO: '9001:2015' }
/* The same promises as in the Terms of use (Legal.tsx). Change them in both places. */
const GIFT: [string, ReactNode][] = [
  ['You choose the cause', 'Pick a cause in the donate form and your gift is used for it. Leave it open, and we use it where it is needed most.'],
  ['If a cause has all it needs', 'When a cause is complete or can no longer go ahead, we may use your gift for similar work.'],
  ['Your receipt', 'Donations are eligible for tax benefit under Section 80G. Give us your PAN if you would like a receipt for it.'],
  ['If something went wrong', <>Gave the wrong amount, or paid twice? Write to us soon, with the date, the amount and the payment reference. <a href={`${PAGE.terms}#refunds`}>How refunds work</a></>],
]

export default function Transparency() {
  return (
    <Page>
      <PageHead here="Financials & transparency" title="Your trust," mark="our duty">
        <p className="pg-lede">What happens to your gift, who we are registered with, and how to ask us about our accounts.</p>
      </PageHead>

      <section className="pgr-gift" id="money" aria-labelledby="tr-g">
        <div className="h2-wrap">
          <h2 id="tr-g" className="pg-h">What happens to your gift</h2>
          <dl>{GIFT.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          {SPENDING.parts.length > 0 && (
            <div className="pgr-spend">
              <h3>How each ₹100 was spent in {SPENDING.year}</h3>
              <ul>{SPENDING.parts.map(([n, v]) => <li key={n}><span>{n}</span><i style={{ width: `${v}%` }} /><b>₹{v}</b></li>)}</ul>
            </div>
          )}
        </div>
      </section>

      <section className="pgr-reports" id="reports" aria-labelledby="tr-r">
        <div className="h2-wrap pgr-reports-in">
          <h2 id="tr-r" className="pg-h">Financial reports</h2>
          {REPORTS.length > 0
            ? <ul>{REPORTS.map(r => <li key={r.file}><a href={`/reports/${r.file}`} target="_blank" rel="noopener"><I n="file" size={22} stroke={1.8} /><b>{r.title}</b><span>{r.year} (PDF)</span></a></li>)}</ul>
            : <div>
                <p>Our yearly reports and accounts are not on this website yet. If you give to us, or are thinking about it, write to us with your question and we will answer you.</p>
                <a className="fx-dc-btn" href={`${PAGE.contact}#accounts`}><span>Ask about our accounts</span></a>
              </div>}
        </div>
      </section>

      <section className="pgr-regs" id="registrations" aria-labelledby="tr-n">
        <div className="h2-wrap">
          <h2 id="tr-n" className="pg-h">Our registrations</h2>
          <table>
            <thead><tr><th scope="col">Registration</th><th scope="col">Number</th><th scope="col">What it means</th></tr></thead>
            <tbody>
              <tr><th scope="row">Change NGO</th><td>54/2023 BK4</td><td>Our registration as an organisation.</td></tr>
              {CERTS.map(c => <tr key={c}><th scope="row">{c}</th><td className={NUMBERS[c] ? undefined : 'ask'}>{NUMBERS[c] ?? 'On request'}</td><td>{CERT_NOTES[c]}</td></tr>)}
            </tbody>
          </table>
        </div>
      </section>
    </Page>
  )
}
