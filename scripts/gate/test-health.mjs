// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// test-health.mjs — pruebas de salud: TODO `tests/` menos `tests/e2e` (eso lo corre test:e2e).
// Sistema comun del kit: recorre la carpeta, toma solo los *.test.ts, importa la lista que cada uno
// exporta por defecto (`definirPruebas`) y corre las pruebas UNA POR UNA, con cooldown (x600: un
// verde reciente no se repite; un rojo corre siempre). Un id repetido entre archivos aborta la corrida.
//   deno task test:health [--solo=a,b] [--categoria=what|how]
// REGLA DURA: el cooldown no se salta jamas: la puerta `cooldown-puerta.mjs` (importada la primera)
// rechaza el atajo, con mensaje claro y codigo de salida 2.
import "./cooldown-puerta.mjs";
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { codigoSalida, correrCarpeta, opcionesDeArgv, resumirReporte } from '@iswc/pruebas';
import { apiFolder } from './e2e/api-prueba.ts';
import { arrancarApi } from './e2e/api-real.ts';

const raiz = Deno.cwd();
// La API real, como en test:e2e: la prueba de los tipos publicados la necesita y sin ella se saltaba.
const api = Deno.env.get('API_BASE') ? null : await arrancarApi(apiFolder(raiz));
if (api) Deno.env.set('API_BASE', api.base);
// Cada archivo en su proceso: varios instalan DOM, localStorage o fetch globales.
const reporte = await correrCarpeta({
  carpeta: join(raiz, 'tests'),
  excluir: ['e2e'],
  raiz,
  aislar: { comando: [Deno.execPath(), 'run', '-A', '--no-check', '--config', join(raiz, 'deno.json')] },
  ...opcionesDeArgv(),
  // El atajo jamas se pide al motor de pruebas (la puerta ya lo habria rechazado).
  sinCooldown: false,
});
await api?.apagar();
console.log(resumirReporte(reporte));
mkdirSync(join(raiz, '.tmp'), { recursive: true });
writeFileSync(join(raiz, '.tmp', 'test-health.json'), JSON.stringify(reporte, null, 2));
Deno.exit(codigoSalida(reporte));
