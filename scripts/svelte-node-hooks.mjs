// Lets plain Node import this package's built entry (dist/index.js), which
// re-exports .svelte components. Node has no .svelte loader, so this hook
// compiles each .svelte file for the server (generate: 'server'), exactly as a
// SvelteKit SSR render would. Used only by `npm run config-surface`
// (the dawn-config-surface release guard), via `node --import`.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { compile } from 'svelte/compiler';

registerHooks({
  load(url, context, nextLoad) {
    if (!url.startsWith('file:') || !url.endsWith('.svelte')) return nextLoad(url, context);
    const filename = fileURLToPath(url);
    const { js } = compile(readFileSync(filename, 'utf8'), { filename, generate: 'server' });
    return { format: 'module', source: js.code, shortCircuit: true };
  },
});
