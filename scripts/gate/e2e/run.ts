// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * run.ts — runner e2e (`deno task test:e2e`): asegura el servidor, levanta la API REAL de pruebas y corre
 * `tests/e2e/*.test.ts` con el sistema común de pruebas del kit (una por una, cooldown, cada archivo
 * en su proceso: comparten navegador y almacenamiento, en paralelo se pisan).
 *   E2E_FILES=a,b        solo los archivos cuyo nombre contenga alguna subcadena
 *   E2E_HEADLESS=false   navegador visible
 *   PEON_API_DIR=<dir>   otra copia de la API (por defecto, la hermana `../api-peon`)
 *
 * La API se levanta SIEMPRE (datos temporales y credenciales de PRUEBA): sin ella no se pueden probar
 * las pruebas de sesión, y una puerta que no se puede probar es un fallo, no un verde. Si la API no
 * está a mano, el runner sale en ROJO. Y si alguna prueba acaba SALTADA, el runner también sale en
 * ROJO: el gate exige 0 saltadas.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { archivosDePrueba, codigoSalida, correrPruebas, opcionesDeArgv, resumirReporte } from '@iswc/pruebas';
import { asegurarServidor } from './servidor.ts';
import { arrancarApi, puertoApi, resolverDirApi } from '../api-real.ts';
import { numeroDeSaltadas, veredictoSaltadas } from '../sin-saltadas.ts';

const raiz = Deno.cwd();
const filtro = (Deno.env.get('E2E_FILES') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const archivos = archivosDePrueba(join(raiz, 'tests', 'e2e')).filter((f) => !filtro.length || filtro.some((s) => f.includes(s)));

let codigo = 1;
try {
  // API real de pruebas: la levanta el runner (datos temporales, credenciales de PRUEBA).
  const dirApi = await resolverDirApi(raiz);
  const api = await arrancarApi(dirApi, puertoApi('e2e'));
  Deno.env.set('API_BASE', api.base);
  const servidor = await asegurarServidor(raiz);
  Deno.env.set('E2E_BASE_URL', servidor.base);
  try {
    const reporte = await correrPruebas({ archivos, raiz, aislar: { comando: [Deno.execPath(), 'run', '-A', '--no-check', '--config', join(raiz, 'deno.json')] }, ...opcionesDeArgv() });
    console.log(resumirReporte(reporte));
    codigo = codigoSalida(reporte);
    // El guardián: 0 saltadas. Una e2e que no se pudo probar es un fallo, no un verde.
    const veredicto = veredictoSaltadas(reporte);
    if (veredicto.motivos.length) {
      for (const motivo of veredicto.motivos) console.error(`[e2e] ${motivo}`);
      codigo = veredicto.codigo;
    }
    mkdirSync(join(raiz, '.tmp'), { recursive: true });
    writeFileSync(join(raiz, '.tmp', 'test-e2e.json'), JSON.stringify(reporte, null, 2));
    console.log(`[e2e] total=${reporte.resumen.total} saltadas=${numeroDeSaltadas(reporte)} (el gate exige 0)`);
  } finally {
    await servidor.apagar();
    await api.apagar();
  }
} catch (e) {
  console.error(`[e2e] la puerta e2e no se pudo abrir: ${e instanceof Error ? e.message : String(e)}`);
}
Deno.exit(codigo);
