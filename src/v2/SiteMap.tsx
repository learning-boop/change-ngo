import { ABOUT_PAGE, HOME, PAGE } from '../shared'
import { FOOT_WORK, MENU, at, type MenuItem } from './Home'
import { Page, PageHead } from './Page'

/* Every page and section in one list. It is built from the top menu and the footer, so it stays right by itself. */
const menu = (label: string) => MENU.find(m => m.label === label)!
/** About us: its single pages in one list, then each group of pages as a list of its own. */
const ABOUT = menu('About us').tree!
const COLS: [string, string, MenuItem[]][] = [
  ['About us', ABOUT_PAGE, [...ABOUT.filter(g => !g[2].length).map(([l, h]): MenuItem => [l, h]), ['Questions', `${ABOUT_PAGE}#faq`]]],
  ...ABOUT.filter(g => g[2].length),
  ...FOOT_WORK.map(([name, , to, items]): [string, string, MenuItem[]] => [name, to, items]),
  ['Inspiration', '#inspiration', [['Stories that inspire us', '#inspiration'], ['Stories of change', '#stories']]],
  ['Change network', '#districts', menu('Change network').items!],
  ['Give for change', PAGE.give, menu('Give for change').items!],
  ['Get involved', PAGE.involved, menu('Get involved').items!],
  ['Media & gallery', PAGE.gallery, menu('Media & gallery').items!],
  ['Contact us', PAGE.contact, [['Write to us', `${PAGE.contact}#general`], ['Partnership enquiries', `${PAGE.contact}#partnership`], ['Volunteer enquiries', `${PAGE.contact}#volunteer`], ['Donations & receipts', `${PAGE.contact}#donation`]]],
  ['This website', HOME, [['Home', HOME], ['Guidelines', PAGE.guidelines], ['Privacy policy', PAGE.privacy], ['Terms of use', PAGE.terms], ['Credits & copyright', PAGE.credits]]],
]

export default function SiteMap() {
  return (
    <Page>
      <PageHead here="Sitemap" title="Find your" mark="way around"><p className="pg-lede">Every page and section of this website, in one place.</p></PageHead>
      <section className="pg-map" aria-label="All pages">
        <div className="h2-wrap pg-map-in">
          {COLS.map(([name, to, items]) => (
            <div key={name}>
              <h2><a href={at(HOME, to)}>{name}</a></h2>
              <ul>{items.map(([l, h]) => <li key={l}>{typeof h === 'string' ? <a href={at(HOME, h)}>{l}</a> : <button type="button" aria-haspopup="dialog" onClick={h}>{l}</button>}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
    </Page>
  )
}
