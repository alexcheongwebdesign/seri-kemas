import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// PAGES_BASE is set by the GitHub Pages workflow (e.g. /seri-kemas/). Locally the site serves from /.
export default defineConfig({
  base: process.env.PAGES_BASE || '/',
  plugins: [react()],
})
