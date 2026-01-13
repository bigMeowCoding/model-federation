import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { federation } from '@module-federation/vite'
import topLevelAwait from 'vite-plugin-top-level-await'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'remoteB',
      filename: 'remoteEntry.js',
      exposes: {
        './mfeApp': './src/mfeApp.tsx',
      },
      shared: ['react', 'react-dom'],
    }),
    topLevelAwait({
      promiseExportName: "__tla",
      promiseImportName: i => `__tla_${i}`
    }),
  ],
  server: {
    port: 5175,
    origin: 'http://localhost:5175'
  },
  build: {
    target: 'chrome89'
  }
})

