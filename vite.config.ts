import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer'; // Importing visualizer for bundle analysis

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    visualizer({ open: true }) // Optional: Opens the bundle analysis report in your browser
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Chunking node_modules dependencies
          if (id.includes('node_modules')) {
            return id.split('node_modules/')[1].split('/')[0]; // Split vendor packages into chunks
          }
        }
      }
    },
    chunkSizeWarningLimit: 1000 // Set a higher chunk size warning limit if needed
  }
});
