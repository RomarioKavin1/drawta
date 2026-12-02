import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const path = (p: string): string => fileURLToPath(new URL(p, import.meta.url));

/** Dev only: the real client against a mock server. `npm run harness`, http://localhost:5199 */
export default defineConfig({
  root: path('./dev/harness'),
  plugins: [react()],
  resolve: { alias: { '@devvit/web/client': path('./dev/harness/devvit-client.ts') } },
  server: { port: 5199, strictPort: true, fs: { allow: [path('.')] } },
});
