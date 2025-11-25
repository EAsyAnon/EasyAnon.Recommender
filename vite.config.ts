/**
 * Vite Build Configuration
 * 
 * This file configures the Vite build tool for the EasyAnon Recommender application.
 * 
 * Configuration includes:
 * - Vue plugin for single-file component support
 * - Build output directory (dist/)
 * - Rollup options for including jcf scripts in the build
 * - Path alias (@) for cleaner imports from src directory
 * 
 * The jcf (JavaScript Custom Forms) scripts are included as separate entry points
 * to ensure they are available in the built application.
 * 
 * @module vite.config
 */

import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      // Make sure our jcf scripts are included in the build
      input: {
        main: resolve(__dirname, 'index.html'),
        jcf: resolve(__dirname, 'src/assets/js/jcf.js'),
        jcfFile: resolve(__dirname, 'src/assets/js/jcf.file.js')
      }
    }
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
