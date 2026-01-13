import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { federation } from '@module-federation/vite'
import topLevelAwait from 'vite-plugin-top-level-await'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'host',
      remotes: {
        remote: {
          type: 'module',
          name: 'remote',
          entry: 'http://localhost:5174/remoteEntry.js',
          entryGlobalName: 'remote',
          shareScope: 'default',
        },
        remoteB: {
          type: 'module',
          name: 'remoteB',
          entry: 'http://localhost:5175/remoteEntry.js',
          entryGlobalName: 'remoteB',
          shareScope: 'default',
        },
      },
      filename: 'remoteEntry.js',
      shared: ['react', 'react-dom'],
      hostInitInjectLocation: 'html',
    }),
    topLevelAwait({
      promiseExportName: "__tla",
      promiseImportName: i => `__tla_${i}`
    }),
  ],
  server: {
    port: 5173,
    origin: 'http://localhost:5173'
  },
  build: {
    target: 'chrome89'
  }
})
