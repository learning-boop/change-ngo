import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import About from './v2/About'
import './v2/home.css'
import './v2/home-f.css'
import './v2/home-motion.css'
import './v2/home-f-bw.css'
import './v2/home-cn.css'
import './v2/donate.css'   // the donate form
import './v2/about.css'

// Version 2 About page (src/v2/About.tsx). The version 1 About page is kept in src/AboutPage.tsx.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <About />
  </StrictMode>
)
