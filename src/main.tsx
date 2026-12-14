import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Home from './v2/Home'
import './v2/home.css'
import './v2/home-f.css'
import './v2/home-motion.css'   // animations and hover effects
import './v2/home-f-bw.css'   // black & white shades; remove this line for the red and cream version
import './v2/home-cn.css'   // colours of the main Change NGO home page; remove for black & white with gold
import './v2/donate.css'   // the donate form

// Version 2 home page: editorial style from the client's third mockup (src/v2/Home.tsx + home-f.css).
// Earlier version-2 designs are kept: model E (src/v2/HomeE.tsx with home-e.css, and the themes home-bw.css / home-sepia.css).
// Version 1 is kept in git as the tag "v1" (src/App.tsx + src/styles.css).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Home />
  </StrictMode>
)
