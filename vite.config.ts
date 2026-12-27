import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative paths, so it works at username.github.io/any-repo-name and on Vercel.
  base: './',
  plugins: [react(), tailwindcss()],
})
