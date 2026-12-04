import { existsSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The entry is the conventional `index.html`, so the Vite dev server serves the
// app at `/`. For the production build we rename the emitted single file to
// `participant.html` — the offline deliverable name.
function emitAsParticipantHtml(): Plugin {
  return {
    name: 'emit-participant-html',
    apply: 'build',
    closeBundle() {
      const from = fileURLToPath(new URL('./dist/index.html', import.meta.url));
      const to = fileURLToPath(new URL('./dist/participant.html', import.meta.url));
      if (existsSync(from)) renameSync(from, to);
    },
  };
}

export default defineConfig({
  plugins: [tailwindcss(), svelte({ inspector: true }), viteSingleFile(), emitAsParticipantHtml()],
  // `$lib` is the shadcn-svelte CLI's import alias (see tsconfig.base.json).
  // Mirrored here so a freshly scaffolded platform component builds as-is.
  resolve: {
    alias: {
      $lib: fileURLToPath(new URL('../../packages/platform/src', import.meta.url)),
    },
  },

  server: { port: 5175, strictPort: true },
});
