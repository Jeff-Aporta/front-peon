// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * build.ts — `deno task build` (después de `build:scss`): el conversor del kit `construirApp`, al MISMO SHA que el pin
 * (`deno task pin` mueve esta URL con el resto). `src/js/**` y `view/**` → `dist/cdn/*.min.mjs` con splitting, `boot.ts`
 * en IIFE, `?v=`, `deps.json`, registrador `peonLoader.min.mjs` y bloque `iswc:precarga` de cada HTML.
 * Guía: skills/iswc-foundation/references/02-deno-y-build.md del kit.
 */
import { join } from 'node:path';
import { stop } from 'esbuild';
import { construirApp, vigilarApp } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@05eda8e3f00f94c94798c449da2f6b82c59a2c6b/dist/cdn/build/construir-app.ts';
import { KIT_TAGS, mapaRutas, PREFIJO, SHELL_CRITICO, tagsArranque } from '../js/kit-tags.ts';
import type { GrafoKit } from './schemas.ts';
import { GrafoKitSchema, IndiceGrafoSchema } from './schemas.ts';

const fuente = (rel: string) => (rel.startsWith('js/') ? `src/${rel}` : rel).replace(/\.js$/, '.ts');
const raiz = join(import.meta.dirname!, '..', '..');
// El módulo que cada página carga al arrancar; con `app`, `boot.js` lo precarga con todo su cierre.
const MODULO_ARRANQUE = 'src/js/arranque.ts';

/**
 * El grafo de módulos del kit al PIN (`dist/cdn/deps.json` del kit: un índice de categorías y `deps/<cat>.json` por
 * categoría). Se baja del CDN del pin (el repo NO vendoriza nada: `AGENTS.md`) y se une igual que hace el kit
 * (`unirDeps`): `tags` (tag → cierre), `core` (módulos del core) y `v` (versiones).
 */
const cdnKit = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@05eda8e3f00f94c94798c449da2f6b82c59a2c6b/dist/cdn/';

const bajarJson = async (rel: string): Promise<unknown> => {
  const r = await fetch(`${cdnKit}${rel}`, { signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`build: ${cdnKit}${rel} → ${r.status} (¿pin anterior a F7?)`);
  return await r.json();
};

const grafoDelKit = async (): Promise<GrafoKit> => {
  const indice = IndiceGrafoSchema.parse(await bajarJson('deps.json'));
  const unido: GrafoKit = { sha: indice.sha, tags: {}, core: {}, v: {} };
  for (const cat of [...new Set([...Object.values(indice.categorias), 'core'])].sort()) {
    const parte = GrafoKitSchema.parse(await bajarJson(`deps/${cat}.json`));
    Object.assign(unido.tags, parte.tags);
    Object.assign(unido.core, parte.core);
    Object.assign(unido.v, parte.v);
  }
  return unido;
};

const grafo = await grafoDelKit();
await Deno.mkdir(join(raiz, '.tmp'), { recursive: true });
await Deno.writeTextFile(join(raiz, '.tmp', 'kit-deps.json'), `${JSON.stringify(grafo)}\n`);

/**
 * Los tags del kit que el PIN publica (los de interfaz viven ahora en la LIB `iswc-ui-kit`: el loader los enruta en
 * runtime, el kit no los precarga). Se leen del grafo del pin (el mismo que usa el conversor): precargar solo lo
 * que el pin tiene evita que el build necesite el registro de plugins del CDN (y que falle sin red).
 */
const publicados = new Set(Object.keys(grafo.tags));
const delPin = (tags: readonly string[]): string[] => (publicados.size === 0 ? [...tags] : tags.filter((t) => publicados.has(t)));

const opts = {
  raiz,
  prefijo: PREFIJO,
  planos: ['src/js/boot.ts', 'src/js/captura.ts', 'src/js/marcador.ts'],
  tags: Object.fromEntries(Object.entries(mapaRutas()).map(([t, r]) => [t, fuente(r)])),
  depsKit: join('.tmp', 'kit-deps.json'),
  html: [
    { archivo: 'index.html', kit: delPin(SHELL_CRITICO), app: [...tagsArranque(), MODULO_ARRANQUE] },
    { archivo: 'view/demo/index.html', kit: delPin(KIT_TAGS), app: ['view/demo/components/peon-galeria.ts'] },
  ],
};
await construirApp(opts);
if (Deno.args.includes('--watch')) await vigilarApp(opts, () => new Deno.Command(Deno.execPath(), { args: ['task', 'build:scss'], cwd: opts.raiz }).output());
else await stop();
