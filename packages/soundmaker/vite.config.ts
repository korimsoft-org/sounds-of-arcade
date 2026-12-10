import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  // Relative asset paths let the build run from any folder, such as a preview under /soundmaker/ or a Tauri web view.
  base: './',
  plugins: [react()],
});
