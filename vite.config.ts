import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // Chemins relatifs : le site est servi sous /ho-ho-hacked/ sur GitHub Pages.
  base: './',
  plugins: [vue()],
})
