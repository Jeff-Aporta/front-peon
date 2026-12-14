// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * build.ts — `deno task build` (después de `build:scss`): el conversor del kit `construirApp`, al MISMO SHA que el pin
 * (`deno task pin` mueve esta URL con el resto). `src/js/**` y `view/**` → `dist/cdn/*.min.mjs` con splitting, `boot.ts`
 * en IIFE, `?v=`, `deps.json`, registrador `peonLoader.min.mjs` y bloque `iswc:precarga` de cada HTML.
 * Guía: skills/iswc-foundation/references/02-deno-y-build.md del kit.
 */
import { join } from 'node:path';
import { stop } from 'esbuild';
import { construirApp, vigilarApp } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@98749424976db2982553b4ffde37e7f9519c5d9b/dist/cdn/build/construir-app.ts';
import { KIT_TAGS, mapaRutas, PREFIJO, SHELL_CRITICO, tagsArranque } from '../js/kit-tags.ts';

const fuente = (rel: string) => (rel.startsWith('js/') ? `src/${rel}` : rel).replace(/\.js$/, '.ts');
const raiz = join(import.meta.dirname!, '..', '..');

/**
 * Los tags del kit que el PIN publica (los de interfaz viven ahora en la LIB `iswc-ui-kit`: el loader los enruta en
 * runtime, el kit no los precarga). Se leen del grafo vendorizado (`src/vendor/iswc-base/deps.json`): precargar solo lo
 * que el pin tiene evita que el build necesite el registro de plugins del CDN (y que falle sin red).
 */
const tagsDelPin = (): Set<string> => {
  try {
    const grafo = JSON.parse(Deno.readTextFileSync(join(raiz, 'src', 'vendor', 'iswc-base', 'deps.json'))) as { tags?: Record<string, unknown> };
    return new Set(Object.keys(grafo.tags ?? {}));
  } catch {
    return new Set();
  }
};
const publicados = tagsDelPin();
const delPin = (tags: readonly string[]): string[] => (publicados.size === 0 ? [...tags] : tags.filter((t) => publicados.has(t)));

const opts = {
  raiz,
  prefijo: PREFIJO,
  planos: ['src/js/boot.ts'],
  tags: Object.fromEntries(Object.entries(mapaRutas()).map(([t, r]) => [t, fuente(r)])),
  html: [
    { archivo: 'index.html', kit: delPin(SHELL_CRITICO), app: tagsArranque() },
    { archivo: 'view/demo/index.html', kit: delPin(KIT_TAGS), app: ['view/demo/components/peon-galeria.ts'] },
  ],
};
await construirApp(opts);
if (Deno.args.includes('--watch')) await vigilarApp(opts, () => new Deno.Command(Deno.execPath(), { args: ['task', 'build:scss'], cwd: opts.raiz }).output());
else await stop();
