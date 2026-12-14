import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

function inventory(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
    f.isDirectory()
      ? inventory(join(dir, f.name))
      : ['/' + relative('public', join(dir, f.name)).replaceAll('\\', '/')],
  )
}
export default defineConfig({
  base: '/',
  plugins: [react(), tailwind()],
  define: { __ASSETS__: JSON.stringify(inventory('public')) },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/three/build/three.core')) return 'three-core'
          if (id.includes('/three/build/')) return 'three'
          if (id.includes('/three-stdlib/')) return 'three-addons'
          if (id.includes('/node_modules/postprocessing/')) return 'effects'
        },
      },
    },
  },
})
