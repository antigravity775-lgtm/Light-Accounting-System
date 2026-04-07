import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Vite 8 (Rolldown) requires manualChunks as a function
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-router')) return 'vendor-react';
            if (id.includes('react-dom'))   return 'vendor-react';
            if (id.includes('/react/'))     return 'vendor-react';
            if (id.includes('recharts'))    return 'vendor-charts';
            if (id.includes('@supabase'))   return 'vendor-supabase';
            if (id.includes('decimal.js'))  return 'vendor-decimal';
            if (id.includes('date-fns'))    return 'vendor-datefns';
          }
        },
      },
    },
    sourcemap: false,
  },
})


