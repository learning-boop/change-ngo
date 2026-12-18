import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import Contact from './v2/Contact'
import Gallery from './v2/Gallery'
import GetInvolved from './v2/GetInvolved'
import Give from './v2/Give'
import { Credits, Privacy, Terms } from './v2/Legal'
import Press from './v2/Press'
import SiteMap from './v2/SiteMap'
import './v2/home.css'
import './v2/home-f.css'
import './v2/home-motion.css'
import './v2/home-f-bw.css'
import './v2/home-cn.css'
import './v2/donate.css'   // the donate and join forms
import './v2/pages.css'

// The smaller pages. Each .html file says which one it is: <div id="root" data-page="give">.
const PAGES: Record<string, ComponentType> = { 'get-involved': GetInvolved, give: Give, contact: Contact, gallery: Gallery, press: Press, privacy: Privacy, terms: Terms, credits: Credits, sitemap: SiteMap }
const root = document.getElementById('root')!
const Now = PAGES[root.dataset.page!]
createRoot(root).render(<StrictMode><Now /></StrictMode>)
