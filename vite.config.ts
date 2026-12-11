import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Pages are visited without ".html" (/about). Vercel does this with cleanUrls in vercel.json;
    this does the same on the local dev and preview servers. */
const cleanUrls = (): Plugin => {
  const rewrite = (req: { url?: string }, _res: unknown, next: () => void) => {
    if (req.url && /^\/about\/?(\?|#|$)/.test(req.url)) req.url = req.url.replace(/^\/about\/?/, '/about.html')
    next()
  }
  return {
    name: 'clean-urls',
    configureServer(server) { server.middlewares.use(rewrite) },
    configurePreviewServer(server) { server.middlewares.use(rewrite) },
  }
}

// Two pages: the home page (index.html) and the About page (about.html, visited as /about).
export default defineConfig({
  plugins: [react(), cleanUrls()],
  build: { rollupOptions: { input: { main: 'index.html', about: 'about.html' } } },
})
