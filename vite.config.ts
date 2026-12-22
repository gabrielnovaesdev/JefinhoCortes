import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    cssMinify: true,
    assetsInlineLimit: 0,
    // 404.html is a page of its own: Vercel serves it, with status 404, for any address that does not exist.
    rollupOptions: { input: { main: 'index.html', notFound: '404.html', privacidade: 'privacidade/index.html' } },
  },
})
