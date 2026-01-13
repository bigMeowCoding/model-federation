import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { federation } from '@module-federation/vite'
import topLevelAwait from 'vite-plugin-top-level-await'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'remote',
      filename: 'remoteEntry.js',
      exposes: {
        './RemoteButton': './src/RemoteButton.tsx',
        './utils': './src/utils.ts',
        './App': './src/App.tsx',
        './RemoteInfo': './src/RemoteInfo.tsx',
        './mfeApp': './src/mfeApp.tsx',
      },
      shared: ['react', 'react-dom'],
    }),
    topLevelAwait({
      // The export name of top-level await promise for each chunk module
      promiseExportName: "__tla",
      // The function to generate import names of top-level await promise in each chunk module
      promiseImportName: i => `__tla_${i}`
    }),
  ],
  server: {
    port: 5174,
    origin: 'http://localhost:5174'
  },
  build: {
    target: 'chrome89'
  }
})
