import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  // The web edition shares the skill's licensed fonts with the Blender edition.
  server: { fs: { allow: [fileURLToPath(new URL('..', import.meta.url))] } }
});
