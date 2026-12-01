import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Two pages: the home page (index.html) and the About page (about.html).
export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: { main: 'index.html', about: 'about.html' } } },
})
