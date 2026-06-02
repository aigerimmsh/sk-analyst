import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const isGHPages = process.env.GITHUB_PAGES === 'true'

export default defineConfig({
  base: isGHPages ? '/sk-analyst/' : '/',
  plugins: [react()],
  server: {
    port: 3000,
  },
  optimizeDeps: {
    include: ['pdfjs-dist', 'mammoth'],
  },
})
