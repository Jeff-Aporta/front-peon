// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * api-real.ts — la API REAL (`api-peon`) para los e2e de sesión.
 *
 *   PEON_API_DIR=/ruta/a/api-peon deno task test:e2e
 *
 * Levanta la API de verdad (el mismo `main.ts` que se despliega) en un puerto libre de pruebas (8800-8849, la
 * convención del kit), con sus datos en una carpeta temporal (nunca la del VPS) y con una clave de administrador
 * FIJA de pruebas. Así las pruebas de sesión (entrar, perfil, salir) hablan con el API real y no con un doble.
 *
 * El administrador que siembra la API (cédula `1094955981`, ver `api-peon/src/seed.ts`) es el que usan las pruebas:
 * su clave sale de `ADMIN_CLAVE`, que aquí se fija para que sea reproducible.
 */

import type { ApiReal } from './schemas.js';

/** La clave del administrador de pruebas (la misma que se le pasa a la API al sembrar). */
export const CLAVE_ADMIN = 'e2e-clave-1234';
/** La cédula del administrador que siembra la API (`api-peon/src/seed.ts`). */
export const CEDULA_ADMIN = '1094955981';

/**
 * El puerto por defecto de la API de pruebas (8800-8849 = APIs, según la convención del kit).
 *
 * `E2E_API_PUERTO` lo puede poner cada réplica: dos réplicas del mismo repo a la vez NO pueden usar el
 * mismo puerto (la segunda no lo puede tomar y sus e2e mueren por el entorno, no por el repo).
 */
export function puertoApi(): number {
  return Number(Deno.env.get('E2E_API_PUERTO') ?? 8810);
}

/** El primer puerto libre de la convención del kit (8800-8849 = APIs). */
export async function puertoLibre(desde: number): Promise<number> {
  for (let p = Math.max(desde, 8800); p <= 8849; p++) {
    if (!(await viva(`http://127.0.0.1:${p}/api`))) return p;
  }
  return desde;
}

/** ¿Responde ya el API en esa base? */
async function viva(base: string): Promise<boolean> {
  try {
    const r = await fetch(`${base}/info`, { signal: AbortSignal.timeout(1500) });
    await r.body?.cancel();
    return r.status < 500;
  } catch {
    return false;
  }
}

/** ¿El API de esa base acepta las credenciales DE PRUEBA? (si no, es otro API: no se puede reusar). */
async function credencialesOk(base: string): Promise<boolean> {
  try {
    const r = await fetch(`${base}/sesion`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cedula: CEDULA_ADMIN, clave: CLAVE_ADMIN }),
      signal: AbortSignal.timeout(3000),
    });
    await r.body?.cancel();
    return r.ok;
  } catch {
    return false;
  }
}

/**
 * Levanta la API real de `dir` y espera a que responda. Devuelve la base (`http://127.0.0.1:<puerto>/api`) y el
 * apagado (mata el proceso y borra los datos temporales).
 */
export async function arrancarApi(dir: string, puerto = puertoApi()): Promise<ApiReal> {
  const base = `http://127.0.0.1:${puerto}/api`;
  if (await viva(base) && await credencialesOk(base)) {
    console.log(`[e2e] el API de pruebas ya está en ${base} (lo reuso; no lo apago al final)`);
    return { base, apagar: async () => {} };
  }
  // El puerto pedido puede estar ocupado por OTRO API (otra réplica del mismo repo): se busca uno libre
  // de la convención del kit. Sin esto, la API no puede arrancar y las e2e mueren por el entorno.
  const libre = await puertoLibre(puerto);
  if (libre !== puerto) {
    console.log(`[e2e] el puerto ${puerto} está ocupado: la API de pruebas va al ${libre}`);
    puerto = libre;
  }
  const baseApi = `http://127.0.0.1:${puerto}/api`;
  const datos = await Deno.makeTempDir({ prefix: 'peon-e2e-datos-' });
  const cmd = new Deno.Command(Deno.execPath(), {
    args: ['run', '-A', 'main.ts'],
    cwd: dir,
    env: {
      PUERTO: String(puerto),
      HOST: '127.0.0.1',
      DATA_DIR: datos,
      ADMIN_CLAVE: CLAVE_ADMIN,
      JWT_SECRET: 'secreto-solo-para-las-pruebas-e2e-0123456789-abcdef',
      PEPPER: 'pepper-solo-para-las-pruebas-e2e-0123456789',
      FUENTE_PUESTO: 'manual',
    },
    stdout: 'null',
    stderr: 'inherit',
  });
  const hijo = cmd.spawn();
  let terminó = false;
  void hijo.status.then(() => {
    terminó = true;
  });
  const fin = Date.now() + 40_000;
  while (Date.now() < fin) {
    if (await viva(baseApi)) {
      console.log(`[e2e] API real arriba en ${baseApi} (datos en ${datos})`);
      return {
        base: baseApi,
        apagar: async () => {
          try {
            hijo.kill('SIGTERM');
            await hijo.status;
          } catch { /* ya estaba parado */ }
          await Deno.remove(datos, { recursive: true }).catch(() => {});
        },
      };
    }
    if (terminó) throw new Error(`[e2e] la API real no arrancó (se paró sola; mira sus logs)`);
    await new Promise((r) => setTimeout(r, 300));
  }
  try {
    hijo.kill('SIGTERM');
  } catch { /* nada */ }
  await Deno.remove(datos, { recursive: true }).catch(() => {});
  throw new Error(`[e2e] la API real no respondió en ${baseApi}`);
}
