import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // css: true lets a test read the theme colours from index.css.
  test: { environment: 'node', css: true, include: ['tests/**/*.test.ts'] },
})
