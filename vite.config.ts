import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'preview-static-routes',
      configurePreviewServer(server) {
        const output = resolve(server.config.root, server.config.build.outDir)
        server.middlewares.use((request, response, next) => {
          if (!request.headers.accept?.includes('text/html')) return next()
          const path = new URL(request.url ?? '/', 'http://localhost').pathname
          if (existsSync(resolve(output, '.' + path))) return next()
          response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
          response.end(readFileSync(resolve(output, '404.html')))
        })
      },
    },
  ],
})
