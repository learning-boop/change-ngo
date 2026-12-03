import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Home from './v2/Home'
import './v2/home.css'

// Version 2 home page (black & white). Version 1 is kept in git as the tag "v1" (src/App.tsx + src/styles.css).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Home />
  </StrictMode>
)
