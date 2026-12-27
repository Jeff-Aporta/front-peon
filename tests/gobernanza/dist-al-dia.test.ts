// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * dist-al-dia.test.ts — el `dist/` que se publica es el que sale de la fuente.
 *
 *   W-DIST-01  un build limpio en una carpeta temporal da el mismo `dist/` que el del repo (sin `build-stamp.json`)
 *
 * Si alguien cambia la fuente y no recompila (o publica un compilado viejo), esta prueba se pone en ROJA.
 */
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { definirPruebas } from '@iswc/pruebas';

const RAIZ = Deno.cwd();
const IGNORADOS = new Set(['dist/cdn/build-stamp.json']);

/** Todos los ficheros de una carpeta, con ruta relativa a `base` y barras normales. */
function listar(base: string, dir = base): string[] {
  const salida: string[] = [];
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) salida.push(...listar(base, ruta));
    else salida.push(ruta.slice(base.length + 1).split(sep).join('/'));
  }
  return salida.sort();
}

async function correr(args: string[], cwd: string): Promise<void> {
  const r = await new Deno.Command(Deno.execPath(), { args, cwd, stdout: 'null', stderr: 'piped' }).output();
  if (!r.success) throw new Error(`falló \`deno ${args.join(' ')}\`: ${new TextDecoder().decode(r.stderr).slice(-400)}`);
}

/** Copia la fuente (lo versionado y lo nuevo sin ignorar, nunca `dist/`) a una carpeta temporal. */
async function copiarFuente(destino: string): Promise<void> {
  const git = await new Deno.Command('git', { args: ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], cwd: RAIZ, stdout: 'piped' }).output();
  const rutas = new TextDecoder().decode(git.stdout).split('\0').filter((r) => r && !r.startsWith('dist/'));
  for (const ruta of rutas) {
    mkdirSync(join(destino, dirname(ruta)), { recursive: true });
    copyFileSync(join(RAIZ, ruta), join(destino, ruta));
  }
}

export default definirPruebas([
  {
    nombre: 'dist W-DIST-01 el dist del repo es el de un build limpio de la fuente',
    categoria: 'what',
    async correr({ expect }) {
      const temporal = mkdtempSync(join(tmpdir(), 'peon-dist-'));
      try {
        await copiarFuente(temporal);
        await correr(['run', '-A', 'scripts/build/build-scss.mjs'], temporal);
        await correr(['run', '-A', 'src/utils/build.ts'], temporal);
        const limpio = listar(join(temporal, 'dist')).map((r) => `dist/${r}`).filter((r) => !IGNORADOS.has(r));
        const repo = listar(join(RAIZ, 'dist')).map((r) => `dist/${r}`).filter((r) => !IGNORADOS.has(r));
        const faltan = limpio.filter((r) => !repo.includes(r));
        const sobran = repo.filter((r) => !limpio.includes(r));
        const distintos = limpio.filter((r) => repo.includes(r) && readFileSync(join(temporal, r)).compare(readFileSync(join(RAIZ, r))) !== 0);
        const detalle = [...faltan.map((r) => `falta ${r}`), ...sobran.map((r) => `sobra ${r}`), ...distintos.map((r) => `distinto ${r}`)];
        expect(`el dist coincide con el build limpio (${limpio.length} ficheros)`, detalle.length === 0, `${detalle.length} diferencias: ${detalle.slice(0, 8).join(' · ')}. Corre \`deno task build\` y sube el dist.`);
      } finally {
        rmSync(temporal, { recursive: true, force: true });
      }
    },
  },
]);
