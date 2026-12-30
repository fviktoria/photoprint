import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'
import type { Plugin } from 'vite'

const alias = { '@shared': resolve('src/shared') }

// Build only: the dev server needs inline scripts for hot reloading.
const contentSecurityPolicy = (): Plugin => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content: "default-src 'self'; img-src 'self' photo: data:; style-src 'self' 'unsafe-inline'"
      },
      injectTo: 'head-prepend'
    }
  ]
})

export default defineConfig({
  main: { resolve: { alias } },
  preload: {
    resolve: { alias },
    // Sandboxed preload scripts must be CommonJS.
    build: { rollupOptions: { output: { format: 'cjs', entryFileNames: '[name].cjs' } } }
  },
  renderer: { resolve: { alias }, plugins: [react(), tailwindcss(), contentSecurityPolicy()] }
})
