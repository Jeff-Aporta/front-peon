// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * run.ts — runner e2e (`deno task test:e2e`): asegura el servidor, fija `E2E_BASE_URL` y corre
 * `tests/e2e/*.test.ts` con el sistema común de pruebas del kit (una por una, cooldown, cada archivo
 * en su proceso: comparten navegador y almacenamiento, en paralelo se pisan).
 *   E2E_FILES=a,b        solo los archivos cuyo nombre contenga alguna subcadena
 *   E2E_HEADLESS=false   navegador visible
 *   PEON_API_DIR=<dir>   levanta la API REAL de esa carpeta (datos temporales) y la exporta como `API_BASE`
 * Sin archivos e2e todavía: verde con total 0 (la app recién creada no trae pruebas).
 *
 * REGLA DURA: el cooldown no se salta jamás: la puerta `cooldown-puerta.mjs` (importada la primera)
 * rechaza el atajo, con mensaje claro y código de salida 2.
 */
import '../cooldown-puerta.mjs';
import { join } from 'node:path';
import { archivosDePrueba, codigoSalida, correrPruebas, opcionesDeArgv, resumirReporte } from '@iswc/pruebas';
import { asegurarServidor } from './servidor.ts';
import { arrancarApi } from './api-real.ts';
import { apiFolder } from './api-prueba.ts';

const raiz = Deno.cwd();
const filtro = (Deno.env.get('E2E_FILES') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const archivos = archivosDePrueba(join(raiz, 'tests', 'e2e')).filter((f) => !filtro.length || filtro.some((s) => f.includes(s)));

// API real (la de `api-peon`): se levanta SIEMPRE. `apiFolder` la busca donde esté (la hermana `../api-peon`
// o, en un worktree, la del clon principal): sin API no hay e2e que valen, y el runner sale en ROJO.
const dirApi = apiFolder(raiz);
const api = await arrancarApi(dirApi);
Deno.env.set('API_BASE', api.base);

const servidor = await asegurarServidor(raiz);
Deno.env.set('E2E_BASE_URL', servidor.base);
let codigo = 1;
try {
  const reporte = await correrPruebas({ archivos, raiz, aislar: { comando: [Deno.execPath(), 'run', '-A', '--no-check', '--config', join(raiz, 'deno.json')] }, ...opcionesDeArgv(), sinCooldown: false });
  console.log(resumirReporte(reporte));
  codigo = codigoSalida(reporte);
} finally {
  await servidor.apagar();
  await api?.apagar();
}
Deno.exit(codigo);
