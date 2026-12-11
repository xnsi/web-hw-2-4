import { defineConfig } from 'vite';

const proxy = { '/api': 'http://127.0.0.1:5001' };

export default defineConfig({
  server: { host: '0.0.0.0', port: 5000, strictPort: true, proxy },
  preview: { host: '0.0.0.0', port: 5002, strictPort: true, proxy },
});
