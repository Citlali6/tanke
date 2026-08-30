import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1600,
    // Windows: a browser tab holding dist/models/*.glb open makes emptyOutDir
    // throw EPERM. Clean dist manually (rm -rf dist) with the app closed.
    emptyOutDir: false,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei', '@react-three/postprocessing', 'postprocessing'],
        },
      },
    },
  },
  assetsInclude: ['**/*.glb'],
})
