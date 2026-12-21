import { defineConfig } from 'vite';

const pages = process.env.GITHUB_PAGES === '1';

export default defineConfig({
  base: pages ? '/benton-1925-square/' : '/',
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
});
