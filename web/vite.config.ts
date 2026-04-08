import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// GitHub Pages project site: https://<user>.github.io/<repo>/
// Set VITE_BASE_PATH=/repo-name/ in CI, or use '/' for custom domain / user site
const base = process.env.VITE_BASE_PATH ?? '/'

export default defineConfig({
  plugins: [vue()],
  base,
})
