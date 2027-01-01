import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// "./" keeps every link relative, so the page works under any address, including GitHub Pages.
export default defineConfig({ base: './', plugins: [react()] })
