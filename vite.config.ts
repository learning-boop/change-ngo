import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Every page besides the home page: one .html file each, visited without ".html".
    A new page also needs a line in public/sitemap.xml. */
const PAGES = ['about', 'get-involved', 'give', 'contact', 'gallery', 'press', 'people', 'awards', 'partners', 'transparency', 'guidelines', 'privacy', 'terms', 'credits', 'sitemap']
const clean = new RegExp(`^/(${PAGES.join('|')})/?(?=\\?|#|$)`)

/** Pages are visited without ".html" (/about). Vercel does this with cleanUrls in vercel.json;
    this does the same on the local dev and preview servers. */
const cleanUrls = (): Plugin => {
  const rewrite = (req: { url?: string }, _res: unknown, next: () => void) => {
    if (req.url) req.url = req.url.replace(clean, '/$1.html')
    next()
  }
  return {
    name: 'clean-urls',
    configureServer(server) { server.middlewares.use(rewrite) },
    configurePreviewServer(server) { server.middlewares.use(rewrite) },
  }
}

export default defineConfig({
  plugins: [react(), cleanUrls()],
  build: { rollupOptions: { input: { main: 'index.html', ...Object.fromEntries(PAGES.map(p => [p, `${p}.html`])) } } },
})
