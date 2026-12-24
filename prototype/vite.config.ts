import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [vue()],
  define: {
    __ATELIER_DATA__: mode === 'atelier'
      ? JSON.stringify(JSON.parse(readFileSync(new URL('./.atelier/profiles.json', import.meta.url), 'utf8')))
      : JSON.stringify({ profiles: [], breaches: {} }),
  },
  build: { outDir: mode === 'atelier' ? 'dist-atelier' : 'dist' },
}))
