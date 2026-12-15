// @contexto INDICE.md · skills/iswc-foundation/SKILL.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * sin-saltadas.test.ts — el GUARDIÁN del gate: no puede haber un verde por no haber probado nada.
 *
 *   - el guardián (`scripts/gate/sin-saltadas.ts`) pone el runner en ROJO si hubo pruebas saltadas;
 *   - los dos runners lo usan (el de e2e y el de salud);
 *   - ningún archivo de pruebas se puede saltar (la puerta de escape no vuelve).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';
import { veredictoSaltadas } from '../../scripts/gate/sin-saltadas.ts';

const RAIZ = Deno.cwd();
const leer = (rel: string) => readFileSync(join(RAIZ, rel), 'utf8');

/** La llamada que se salta una prueba (se arma por partes: este archivo no se marca a sí mismo). */
const LLAMADA_SALTAR = ['salt', 'ar('].join('');

/** Los archivos de pruebas del repo (los `.test.ts` de `tests/`, en rutas relativas). */
function archivosDePruebas(): string[] {
  const salida: string[] = [];
  const caminar = (dir: string): void => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.')) continue;
      const ruta = join(dir, e.name);
      if (e.isDirectory()) {
        caminar(ruta);
        continue;
      }
      if (e.name.endsWith('.test.ts')) salida.push(relative(RAIZ, ruta));
    }
  };
  caminar(join(RAIZ, 'tests'));
  return salida;
}

/** Un informe de pruebas con una prueba saltada (lo que el runner del kit entrega). */
const INFORME_CON_SALTADA = {
  resumen: { total: 2, ok: 2, rojos: 0, avisos: 0, saltadas: 1, cooldown: 0, durationMs: 12 },
  resultados: [
    { archivo: 'tests/e2e/1x.sesion.test.ts', nombre: 'sesión W-CAT-05', ok: true, saltada: 'el API no está a mano' },
    { archivo: 'tests/e2e/1x.sesion.test.ts', nombre: 'sesión W-CAT-06', ok: true },
  ],
};

/** El mismo informe, sin ninguna saltada. */
const INFORME_LIMPIO = {
  resumen: { total: 1, ok: 1, rojos: 0, avisos: 0, saltadas: 0, cooldown: 0, durationMs: 12 },
  resultados: [
    { archivo: 'tests/e2e/1x.sesion.test.ts', nombre: 'sesión W-CAT-06', ok: true },
  ],
};

export default definirPruebas([
  {
    nombre: 'gate: una prueba saltada pone el runner en rojo (no hay verde por no haber probado)',
    categoria: 'what',
    correr({ expect }) {
      const conSaltada = veredictoSaltadas(INFORME_CON_SALTADA);
      expect('el runner sale en rojo', conSaltada.codigo === 1, String(conSaltada.codigo));
      expect('dice qué prueba se saltó', conSaltada.motivos.some((m) => m.includes('sesión W-CAT-05')), conSaltada.motivos.join(' | '));
      const limpio = veredictoSaltadas(INFORME_LIMPIO);
      expect('sin saltadas, el runner sigue verde', limpio.codigo === 0, String(limpio.codigo));
      expect('sin saltadas, no hay motivos', limpio.motivos.length === 0, limpio.motivos.join(' | '));
    },
  },
  {
    nombre: 'gate: los dos runners pasan su informe por el guardián (0 saltadas o rojo)',
    categoria: 'what',
    correr({ expect }) {
      for (const runner of ['scripts/gate/e2e/run.ts', 'scripts/gate/test-health.mjs']) {
        const fuente = leer(runner);
        expect(`${runner} usa el guardián de las saltadas`, fuente.includes('veredictoSaltadas'));
        expect(`${runner} sale con el código del guardián`, fuente.includes('veredicto.codigo'));
      }
    },
  },
  {
    nombre: 'gate: ningún archivo de pruebas se puede saltar (la puerta de escape no vuelve)',
    categoria: 'what',
    correr({ expect }) {
      const marcados = archivosDePruebas().filter((f) => leer(f).includes(LLAMADA_SALTAR));
      expect('ningún archivo de pruebas se salta', marcados.length === 0, marcados.join(' | '));
    },
  },
]);
