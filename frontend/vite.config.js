import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,

    // forward the chatbot API requests to the backend server (from Vite to Express)
    proxy: {
      '/api/chat': {
        target: 'http://127.0.0.1:5001',
        // makes backend think the request is coming from the same origin (localhost:5173) instead of localhost:5001
        changeOrigin: true
      }
    }
  },
  preview: {
    host: '0.0.0.0',
    port: 4173
  }
});

