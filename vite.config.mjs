import { fileURLToPath, pathToFileURL, URL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

const devprepRoot = fileURLToPath(new URL('./devprep', import.meta.url))

// Serves the DevPrep React app (devprep/, its own Vite setup and dependencies) at /devprep on this same dev server,
// so `npm run dev` is one server on one port. Dev only: production builds both apps into dist/.
function devprepDev() {
  return {
    name: 'devprep-dev',
    apply: 'serve',
    async configureServer(server) {
      if (!existsSync(`${devprepRoot}/node_modules/vite`)) {
        throw new Error(
          "DevPrep's dependencies are not installed. Run `npm --prefix devprep ci` (or a plain `npm install`, whose postinstall does it), then start the dev server again."
        )
      }

      // Same as DevPrep's own `predev`: generate public/content/content.json from the Markdown files.
      execFileSync(process.execPath, ['scripts/build-content.mjs'], { cwd: devprepRoot, stdio: 'inherit' })

      const { createServer } = await import(
        pathToFileURL(`${devprepRoot}/node_modules/vite/dist/node/index.js`).href
      )
      const devprep = await createServer({
        root: devprepRoot,
        configFile: `${devprepRoot}/vite.config.ts`,
        // Hot reload shares this server's port: Vite routes HMR sockets by base path (/ vs /devprep/).
        server: { middlewareMode: true, hmr: { server: server.httpServer } },
        appType: 'spa'
      })

      server.middlewares.use((req, res, next) =>
        req.url === '/devprep' || req.url.startsWith('/devprep/') || req.url.startsWith('/devprep?')
          ? devprep.middlewares(req, res, next)
          : next()
      )
      server.httpServer?.once('close', () => devprep.close())
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  // Tailwind only reaches the files its stylesheet names with @source (see src/assets/css/theme3.css).
  plugins: [vue(), tailwindcss(), devprepDev()],
  // devprep/ is a separate React app with its own build; keep Vite's dep scan to the portfolio only.
  optimizeDeps: {
    entries: ['index.html']
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
