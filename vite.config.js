import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build:single` produces one self-contained HTML file (handy for sharing a demo).
export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === 'single' && viteSingleFile()],
  // Forward API calls to Spring Boot during development, so no CORS setup is needed.
  server: { proxy: { '/api': 'http://localhost:8080' } },
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
}));
