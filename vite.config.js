import { defineConfig } from 'vite';
import { canvaServer } from './canva-server.js';

export default defineConfig({ plugins: [canvaServer()] });
