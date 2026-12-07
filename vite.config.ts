import { copyFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * GitHub Pages serves a project repo from /<repo>/, so built asset URLs need
 * that prefix. Change REPO to your repository name, or set it to '' if this is
 * published from <user>.github.io or a custom domain. The dev server always
 * stays on /.
 */
const REPO = 'papertrail'

/**
 * Pages has no SPA fallback: a request for /repo/builder returns its own 404.
 * Shipping the built index as 404.html lets the router take over that URL.
 */
function pagesFallback(): Plugin {
  return {
    name: 'pages-404-fallback',
    apply: 'build',
    async closeBundle() {
      const dist = fileURLToPath(new URL('./dist', import.meta.url))
      await copyFile(resolve(dist, 'index.html'), resolve(dist, '404.html'))
    },
  }
}

export default defineConfig(({ command }) => ({
  base: command === 'build' ? (REPO ? `/${REPO}/` : '/') : '/',
  plugins: [react(), pagesFallback()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
}))
