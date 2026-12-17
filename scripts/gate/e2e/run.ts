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
import { apiFolder } from './api-prueba.ts';

/**
 * El primer puerto a partir de `desde` donde NADIE está escuchando (convención del kit: 8850+ = front e2e).
 * Con `Deno.connect` se mira el puerto de verdad: un `fetch` fallaría igual si el puerto lo tiene un
 * proceso que no habla HTTP (y ese también está ocupado).
 */
export async function freeStaticPort(desde: number): Promise<number> {
  for (let puerto = desde; puerto < desde + 50; puerto++) {
    if (!(await portInUse(puerto))) return puerto;
  }
  return desde;
}

/** ¿Hay alguien escuchando en ese puerto? */
async function portInUse(puerto: number): Promise<boolean> {
  try {
    const conexion = await Deno.connect({ hostname: '127.0.0.1', port: puerto });
    conexion.close();
    return true;
  } catch {
    return false;
  }
}

const raiz = Deno.cwd();
const filtro = (Deno.env.get('E2E_FILES') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const archivos = archivosDePrueba(join(raiz, 'tests', 'e2e')).filter((f) => !filtro.length || filtro.some((s) => f.includes(s)));

// API real (la de `api-peon`): se levanta SIEMPRE. `apiFolder` la busca donde esté (la hermana `../api-peon`
// o, en un worktree, la del clon principal): sin API no hay e2e que valen, y el runner sale en ROJO.
const dirApi = apiFolder(raiz);
const api = await arrancarApi(dirApi);
Deno.env.set('API_BASE', api.base);

// El servidor estático tiene que ser el NUESTRO (medido el 17-dic-2026): si el runner reutiliza el de
// OTRO árbol (otro agente con su gate corriendo), ese árbol puede reconstruir su `dist/` en mitad de la
// corrida —el build borra los chunks con hash y cambia los `?v=` del index.html— o apagar su servidor:
// los assets que pide el index.html dejan de existir (404) -> la app no arranca (`data-app-ready` no
// aparece) y se queda sin CSS -> el e2e falla sin que el repo esté roto (17-dic-2026: W-CAT-09 y W-CAT-10
// en ROJO, y el fichero siguiente muerto en su `antes()`). Por eso se busca un puerto donde NADIE
// escuche: el servidor propio sirve SIEMPRE este árbol. `E2E_PORT` es el puerto por DÓNDE se empieza a
// buscar (el ajeno se queda vivo: no es nuestro); si está libre, se usa ese.
Deno.env.set('E2E_PORT', String(await freeStaticPort(Number(Deno.env.get('E2E_PORT') ?? 8851))));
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
