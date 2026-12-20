import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

// "npm run tablet" arranca con https para que la cámara funcione desde la tablet en la wifi de casa.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'tablet' ? [basicSsl()] : [],
  server: { port: 5173 },
}));
