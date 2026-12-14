// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// schemas-rutas.test.ts — guardián de las rutas de los tipos: no hay carpetas `schemas/` y ningún import
// apunta a `schemas/<x>.schemas.ts`.
//
// Los tipos y los schemas viven en UN solo fichero `schemas.ts` por area (decision del autor, 11-dic-2026):
// `src/js/consts/schemas.ts`, `src/js/core/schemas.ts`, `src/js/components/peon/schemas.ts`,
// `view/<vista>/components/schemas.ts`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';

const RAIZ = Deno.cwd();
const IGNORAR = new Set(['node_modules', '.git', 'dist', 'vendor', '.tmp', '.tmp-scss', 'entregables']);

/** Todos los ficheros del repo (sin las carpetas que no son código). */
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
    nombre: 'schemas: no queda ninguna carpeta `schemas/` en el repo',
    categoria: 'what',
    correr({ expect }) {
      const carpetas: string[] = [];
      for (const f of ficheros(RAIZ)) {
        const rel = relative(RAIZ, f);
        if (rel.split('/').includes('schemas')) carpetas.push(rel);
      }
      expect('ninguna carpeta schemas/', carpetas.length === 0, carpetas.join(', '));
    },
  },
  {
    nombre: 'schemas: ningún import apunta a `schemas/<x>.schemas.ts`',
    categoria: 'what',
    correr({ expect }) {
      const malos: string[] = [];
      const patron = /from\s+['"][^'"]*\/schemas\/[^'"]*\.schemas\.(ts|js|mjs)['"]/;
      for (const f of ficheros(RAIZ)) {
        if (!/\.(ts|tsx|mjs|js)$/.test(f)) continue;
        if (!statSync(f).isFile()) continue;
        if (readFileSync(f, 'utf8').match(patron)) malos.push(relative(RAIZ, f));
      }
      expect('ningún import a schemas/<x>.schemas.ts', malos.length === 0, malos.join(', '));
    },
  },
]);
