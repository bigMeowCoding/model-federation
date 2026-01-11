import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { federation } from '@module-federation/vite'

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
      },
      filename: 'remoteEntry.js',
      shared: ['react', 'react-dom'],
      hostInitInjectLocation: 'html',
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
