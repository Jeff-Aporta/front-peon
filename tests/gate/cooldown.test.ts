// cooldown.test.ts — el cooldown de las pruebas NO se salta por ninguna via (regla dura del autor).
//
//   W-COO-01  el atajo por bandera se RECHAZA: mensaje claro, salida 2 y ninguna prueba corrida.
//   W-COO-02  el atajo por variable se RECHAZA: mensaje claro, salida 2 y ninguna prueba corrida.
//   W-COO-03  la variable de suelta se RECHAZA.
//   W-COO-04  sin intento, la puerta deja pasar (el cooldown normal sigue vigente).
//   W-COO-05  cada bateria importa la puerta PRIMERO: el atajo no entra por la puerta de al lado.
//   W-COO-06  la bateria real (`test:health`) RECHAZA el atajo y no corre pruebas.
//   W-COO-07  el repo no enseña a saltarse el cooldown (scripts y documentacion incluidos).
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';
import { detectarSaltoCooldown, MENSAJE_COOLDOWN } from '../../scripts/gate/cooldown-regla.mjs';

const RAIZ = Deno.cwd();
const PUERTA = join('scripts', 'gate', 'cooldown-puerta.mjs');
const BATERIAS = ['scripts/gate/run-test-all.mjs', 'scripts/gate/test-health.mjs', 'scripts/gate/e2e/run.ts', 'scripts/gate/gate-cooldown.mjs'];
/** Sin red no se puede cargar el modulo comun de pruebas: la prueba se salta (no es un rojo). */
const SIN_RED = /module not found|failed to fetch|error: import|network error|unable to resolve|dns error/i;
/** El atajo por bandera (prohibido: la puerta lo rechaza con salida 2). */
const BANDERA = '--sin-cooldown';
/** El atajo por variable (prohibido: la puerta lo rechaza con salida 2). */
const VARIABLE = 'TEST_COOLDOWN';
/** La variable de suelta (prohibida: la puerta la rechaza con salida 2). */
const SUELTA = 'COOLDOWN_SUELTA';

/** Corre un hijo de Deno en la raiz del repo y devuelve su codigo de salida y su salida. */
const correrHijo = (fichero: string, args: string[], env: Record<string, string> = {}) => {
  const r = spawnSync(Deno.execPath(), ['run', '-A', '--config', join(RAIZ, 'deno.json'), fichero, ...args], { cwd: RAIZ, env: { ...Deno.env.toObject(), ...env }, encoding: 'utf8' });
  return { code: r.status ?? -1, salida: `${r.stdout ?? ''}${r.stderr ?? ''}` };
};

/** Formas prohibidas de saltarse el cooldown: nombrarlas aqui es PROHIBIRLAS, no enseñarlas. */
const BYPASS = /--sin-cooldown|TEST_COOLDOWN\s*=\s*['"]?0|COOLDOWN_SUELTA|until\W{1,5}=?\s*-1|cooldown forzado|\brm\b[^`]*cooldown[\w-]*\.(?:json|sqlite)/i;
/** Una linea que lo nombra para prohibirlo no lo enseña. */
const FORBIDS = /nunca|jam[aá]s|prohib|no se |rechaz|NO usa/i;
/** Carpetas que no se barren: artefactos, dependencias y el arbol de git. */
const SALTAR_CARPETAS = new Set(['node_modules', '.git', 'dist', '.tmp', '.tmp-scss', 'coverage', '.deno']);
/** Extensiones que pueden enseñar el atajo. */
const EXTENSIONES = new Set(['.md', '.mjs', '.ts', '.js', '.sh']);

/** Ficheros de texto del repo (relativos a la raiz). */
const ficheros = (dir: string, acc: string[] = []): string[] => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SALTAR_CARPETAS.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) ficheros(p, acc);
    else if (EXTENSIONES.has(extname(p))) acc.push(relative(RAIZ, p).split(sep).join('/'));
  }
  return acc;
};

/** Lineas que ENSEÑAN el atajo (lo nombran sin prohibirlo). */
const enseña = (texto: string): number[] => texto.split('\n').flatMap((linea, i, todas) => (BYPASS.test(linea) && !FORBIDS.test(`${todas[i - 1] ?? ''}\n${linea}`) ? [i + 1] : []));

export default definirPruebas([
  {
    nombre: 'W-COO-01 el atajo por bandera se RECHAZA: mensaje claro, salida 2 y ninguna prueba corrida',
    categoria: 'what',
    correr({ expect }) {
      const r = correrHijo(PUERTA, [BANDERA]);
      expect('la puerta sale con codigo 2 (no 0)', r.code === 2, `codigo=${r.code}`);
      expect('el mensaje es claro', r.salida.includes('no se salta'), r.salida.slice(0, 300));
      expect('no se corrio ninguna prueba', !r.salida.includes('[pruebas] total='), r.salida.slice(0, 300));
    },
  },
  {
    nombre: 'W-COO-02 el atajo por variable se RECHAZA: mensaje claro, salida 2 y ninguna prueba corrida',
    categoria: 'what',
    correr({ expect }) {
      const r = correrHijo(PUERTA, [], { [VARIABLE]: '0' });
      expect('la puerta sale con codigo 2 (no 0)', r.code === 2, `codigo=${r.code}`);
      expect('el mensaje es claro', r.salida.includes('no se salta'), r.salida.slice(0, 300));
      expect('no se corrio ninguna prueba', !r.salida.includes('[pruebas] total='), r.salida.slice(0, 300));
    },
  },
  {
    nombre: 'W-COO-03 la variable de suelta se RECHAZA',
    categoria: 'what',
    correr({ expect }) {
      const r = correrHijo(PUERTA, [], { [SUELTA]: '1' });
      expect('la puerta sale con codigo 2 (no 0)', r.code === 2, `codigo=${r.code}`);
      expect('el mensaje es claro', r.salida.includes('no se salta'), r.salida.slice(0, 300));
    },
  },
  {
    nombre: 'W-COO-04 sin intento de salto la puerta deja pasar (el cooldown normal sigue vigente)',
    categoria: 'what',
    correr({ expect }) {
      const r = correrHijo(PUERTA, []);
      expect('la puerta sale con codigo 0', r.code === 0, `codigo=${r.code}`);
      expect('no hay mensaje de rechazo', !r.salida.includes('no se salta'), r.salida.slice(0, 300));
      expect('sin intento no hay salto', detectarSaltoCooldown({ argv: ['deno', 'run'], env: {} }) === null);
    },
  },
  {
    nombre: 'W-COO-05 cada bateria importa la puerta PRIMERO (el atajo no entra por la puerta de al lado)',
    categoria: 'what',
    correr({ expect }) {
      for (const b of BATERIAS) {
        const texto = readFileSync(join(RAIZ, b), 'utf8');
        const primero = texto.split('\n').find((l) => l.trimStart().startsWith('import ')) ?? '';
        expect(`${b} importa la puerta la primera`, primero.includes('cooldown-puerta.mjs'), `primera importacion: ${primero.trim()}`);
      }
    },
  },
  {
    nombre: 'W-COO-06 la bateria real (test:health) RECHAZA el atajo y no corre pruebas',
    categoria: 'what',
    correr({ expect, saltar }) {
      // El filtro deja la corrida vacia si la puerta fallara: el atajo jamas llega a las pruebas.
      const r = correrHijo(join('scripts', 'gate', 'test-health.mjs'), ['--solo=__sin_cooldown__', BANDERA]);
      if (SIN_RED.test(r.salida) && !r.salida.includes('no se salta')) saltar('sin red: no se puede cargar el modulo comun de pruebas');
      expect('la bateria sale con codigo 2 (no 0)', r.code === 2, `codigo=${r.code}`);
      expect('el mensaje es claro', r.salida.includes('no se salta'), r.salida.slice(0, 300));
      expect('no se corrio ninguna prueba', !r.salida.includes('[pruebas] total='), r.salida.slice(0, 300));
    },
  },
  {
    nombre: 'W-COO-07 el repo no enseña a saltarse el cooldown (scripts y documentacion incluidos)',
    categoria: 'what',
    factorCooldown: 0.1,
    correr({ expect }) {
      const todos = ficheros(RAIZ);
      const malos = todos.flatMap((f) => enseña(readFileSync(join(RAIZ, f), 'utf8')).map((n) => `${f}:${n}`));
      expect(`el repo no enseña el atajo (${todos.length} ficheros revisados)`, malos.length === 0, malos.join('\n'));
    },
  },
]);
