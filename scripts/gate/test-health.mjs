// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// test-health.mjs — pruebas de salud: TODO `tests/` menos `tests/e2e` (eso lo corre test:e2e).
// Sistema comun del kit: recorre la carpeta, toma solo los *.test.ts, importa la lista que cada uno
// exporta por defecto (`definirPruebas`) y corre las pruebas UNA POR UNA, con cooldown (x600: un
// verde reciente no se repite; un rojo corre siempre). Un id repetido entre archivos aborta la corrida.
//   deno task test:health [--solo=a,b] [--categoria=what|how]
// `--sin-cooldown` es SOLO de diagnostico (repite lo ya verde para destapar falsos verdes): PROHIBIDO en el gate.
//
// La API real de pruebas se levanta SOLO si alguna prueba la necesita: el archivo lo declara en su
// cabecera con la marca `@necesita-api`. Si hace falta y no se puede levantar, el runner sale en ROJO
// (una puerta que no se puede probar es un fallo, no un verde).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { archivosDePrueba, codigoSalida, correrPruebas, opcionesDeArgv, resumirReporte } from '@iswc/pruebas';
import { MARCA_API, arrancarApi, puertoApi, resolverDirApi } from './api-real.ts';
import { numeroDeSaltadas, veredictoSaltadas } from './sin-saltadas.ts';

const raiz = Deno.cwd();
const carpeta = join(raiz, 'tests');
// Cada archivo en su proceso: varios instalan DOM, localStorage o fetch globales.
const archivos = archivosDePrueba(carpeta, ['e2e']);
// La API solo se levanta si alguna prueba la necesita (lo declara en su cabecera).
const necesitaApi = archivos.some((f) => readFileSync(f, 'utf8').includes(MARCA_API));
let api = null;
let codigo = 1;
try {
  if (necesitaApi) {
    const dirApi = await resolverDirApi(raiz);
    api = await arrancarApi(dirApi, puertoApi('salud'));
    Deno.env.set('API_BASE', api.base);
  }
  const reporte = await correrPruebas({
    archivos,
    raiz,
    aislar: { comando: [Deno.execPath(), 'run', '-A', '--no-check', '--config', join(raiz, 'deno.json')] },
    ...opcionesDeArgv(),
  });
  console.log(resumirReporte(reporte));
  // El guardián: una puerta que no se pudo probar es un fallo, no un verde.
  const veredicto = veredictoSaltadas(reporte);
  for (const motivo of veredicto.motivos) console.error(`[salud] ${motivo}`);
  mkdirSync(join(raiz, '.tmp'), { recursive: true });
  writeFileSync(join(raiz, '.tmp', 'test-health.json'), JSON.stringify(reporte, null, 2));
  console.log(`[salud] total=${reporte.resumen.total} saltadas=${numeroDeSaltadas(reporte)}`);
  codigo = veredicto.codigo || codigoSalida(reporte);
} catch (e) {
  console.error(`[salud] las pruebas de salud no se pudieron correr: ${e instanceof Error ? e.message : String(e)}`);
} finally {
  await api?.apagar();
}
Deno.exit(codigo);
