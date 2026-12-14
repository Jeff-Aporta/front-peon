// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// vendor-cdn.test.ts — guardián del consumo del kit: el front NO tiene carpeta `vendor` y las herramientas
// del kit se consumen por CDN con pin (los alias `@iswc/*` del `deno.json`).
//
// Decisión del autor (13-dic-2026): un repo, UNA carpeta `vendor` (como mucho) y SOLO con lo que no se puede
// consumir por CDN. En este front no queda ninguna: el kit (runtime y herramientas) va por CDN con SHA fijo.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';
import { DenoJsonSchema } from './schemas.ts';

const RAIZ = Deno.cwd();
const IGNORAR = new Set(['node_modules', '.git', 'dist', '.tmp', '.tmp-scss', 'entregables']);

/** Carpetas del repo cuyo nombre empieza por `vendor` (las de código de terceros). */
function carpetasVendor(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORAR.has(e.name)) continue;
    const p = join(dir, e.name);
    if (!e.isDirectory()) continue;
    if (e.name.startsWith('vendor')) out.push(relative(RAIZ, p));
    carpetasVendor(p, out);
  }
  return out;
}

/** Todos los ficheros del repo con código (para buscar imports a copias locales). */
function ficheros(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.') continue;
    if (IGNORAR.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) ficheros(p, out);
    else out.push(p);
  }
  return out;
}

export default definirPruebas([
  {
    nombre: 'vendor: el front no tiene carpeta `vendor` (el kit va por CDN)',
    categoria: 'what',
    correr({ expect }) {
      const carpetas = carpetasVendor(RAIZ);
      expect('ninguna carpeta vendor*', carpetas.length === 0, carpetas.join(', '));
    },
  },
  {
    nombre: 'vendor: las herramientas del kit se consumen por CDN con pin (alias `@iswc/*`)',
    categoria: 'what',
    correr({ expect }) {
      const deno = DenoJsonSchema.parse(JSON.parse(readFileSync(join(RAIZ, 'deno.json'), 'utf8')));
      const aliases = Object.entries(deno.imports).filter(([k]) => k.startsWith('@iswc/') && !k.startsWith('@iswc/component') && !k.startsWith('@iswc/loader'));
      expect('hay alias @iswc/* de herramientas', aliases.length > 0);
      const malos = aliases.filter(([, url]) => !/^https:\/\/cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/is-webcomponents@[0-9a-f]{40}\//.test(url));
      expect('los alias apuntan al CDN del kit con SHA de 40 hex', malos.length === 0, malos.map(([k]) => k).join(', '));
    },
  },
  {
    nombre: 'vendor: ningún import apunta a una copia local del kit',
    categoria: 'what',
    correr({ expect }) {
      const malos: string[] = [];
      const patron = /from\s+['"][^'"]*vendor\/[^'"]+['"]/;
      for (const f of ficheros(RAIZ)) {
        if (!/\.(ts|tsx|mjs|js)$/.test(f)) continue;
        if (!statSync(f).isFile()) continue;
        if (readFileSync(f, 'utf8').match(patron)) malos.push(relative(RAIZ, f));
      }
      expect('ningún import a una copia local del kit', malos.length === 0, malos.join(', '));
    },
  },
]);
