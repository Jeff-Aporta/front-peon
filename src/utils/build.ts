// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * build.ts — `deno task build` (después de `build:scss`): el conversor del kit `construirApp`, al MISMO SHA que el pin
 * (`deno task pin` mueve esta URL con el resto). `src/js/**` y `view/**` → `dist/cdn/*.min.mjs` con splitting, `boot.ts`
 * en IIFE, `?v=`, `deps.json`, registrador `peonLoader.min.mjs` y bloque `iswc:precarga` de cada HTML.
 * Guía: skills/iswc-foundation/references/02-deno-y-build.md del kit.
 */
import { join } from 'node:path';
import { stop } from 'esbuild';
import { construirApp, vigilarApp } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@09c03466c68fe6b57255eee086aca5759cfc73ac/dist/cdn/build/construir-app.ts';
import { KIT_TAGS, mapaRutas, PREFIJO, SHELL_CRITICO, tagsArranque } from '../js/kit-tags.ts';

const fuente = (rel: string) => (rel.startsWith('js/') ? `src/${rel}` : rel).replace(/\.js$/, '.ts');
const opts = {
  raiz: join(import.meta.dirname!, '..', '..'),
  prefijo: PREFIJO,
  planos: ['src/js/boot.ts'],
  tags: Object.fromEntries(Object.entries(mapaRutas()).map(([t, r]) => [t, fuente(r)])),
  // Contrato de plugin (iswc-plugin/v1): otras apps cargan los `peon-*` con `iswcLoader.loadPlugin({ app: 'peon', repo, sha })`
  // (dist/cdn/plugin.json + peonLoader.min.mjs). Repo público: jsDelivr lo sirve por SHA.
  plugin: { app: 'peon', repo: 'Jeff-Aporta/front-peon', titulo: 'Peón en Marcha' },
  html: [{ archivo: 'index.html', kit: [...SHELL_CRITICO], app: tagsArranque() }, { archivo: 'view/demo/index.html', kit: [...KIT_TAGS], app: ['view/demo/components/peon-galeria.ts'] }],
};
await construirApp(opts);
if (Deno.args.includes('--watch')) await vigilarApp(opts, () => new Deno.Command(Deno.execPath(), { args: ['task', 'build:scss'], cwd: opts.raiz }).output());
else await stop();
