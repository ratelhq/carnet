import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base is /carnet/ so the build works from https://<user>.github.io/carnet/
export default defineConfig({
  base: '/carnet/',
  plugins: [react()],
})
