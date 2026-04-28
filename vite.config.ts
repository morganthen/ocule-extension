import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { crx } from '@crxjs/vite-plugin'
import manifest from './manifest.json' with { type: 'json' }

const port = Number(process.env.PORT) || 5173

export default defineConfig({
  plugins: [react(), crx({ manifest })],
  server: {
    port,
    strictPort: true,
    hmr: { port },
  },
})
