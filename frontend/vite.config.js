import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  build: {
    // Spring Boot serves whatever lands here
    outDir: '../src/main/resources/static',
    emptyOutDir: true,
  },
  server: {
    // `npm run dev` talks to the Spring backend running on 8080
    proxy: { '/api': 'http://localhost:8080' },
  },
  test: { environment: 'node' },
});
