// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * run.ts — runner e2e (`deno task test:e2e`): asegura el servidor, fija `E2E_BASE_URL` y corre
 * `tests/e2e/*.test.ts` con el sistema común de pruebas del kit (una por una, cooldown, cada archivo
 * en su proceso: comparten navegador y almacenamiento, en paralelo se pisan).
 *   E2E_FILES=a,b        solo los archivos cuyo nombre contenga alguna subcadena
 *   E2E_HEADLESS=false   navegador visible
 *   PEON_API_DIR=<dir>   levanta la API REAL de esa carpeta (datos temporales) y la exporta como `API_BASE`
 * Sin archivos e2e todavía: verde con total 0 (la app recién creada no trae pruebas).
 */
import { join } from 'node:path';
import { archivosDePrueba, codigoSalida, correrPruebas, opcionesDeArgv, resumirReporte } from '@iswc/pruebas';
import { asegurarServidor } from './servidor.ts';
import { arrancarApi } from './api-real.ts';

const raiz = Deno.cwd();
const filtro = (Deno.env.get('E2E_FILES') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const archivos = archivosDePrueba(join(raiz, 'tests', 'e2e')).filter((f) => !filtro.length || filtro.some((s) => f.includes(s)));

// API real (la de `api-peon`): si se dice dónde está (`PEON_API_DIR`), se levanta y las pruebas habla con ella.
const dirApi = Deno.env.get('PEON_API_DIR');
const api = dirApi ? await arrancarApi(dirApi) : null;
if (api) Deno.env.set('API_BASE', api.base);

const servidor = await asegurarServidor(raiz);
Deno.env.set('E2E_BASE_URL', servidor.base);
let codigo = 1;
try {
  const reporte = await correrPruebas({ archivos, raiz, aislar: { comando: [Deno.execPath(), 'run', '-A', '--no-check', '--config', join(raiz, 'deno.json')] }, ...opcionesDeArgv() });
  console.log(resumirReporte(reporte));
  codigo = codigoSalida(reporte);
} finally {
  await servidor.apagar();
  await api?.apagar();
}
Deno.exit(codigo);
