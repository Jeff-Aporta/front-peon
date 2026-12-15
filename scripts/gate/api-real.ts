// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * api-real.ts — la API REAL de pruebas (`api-peon`): dónde está, cómo se levanta y cómo se apaga.
 *
 * El runner la levanta SIEMPRE (no hay que decirla): sin API no hay e2e que valen, y una puerta que no
 * se puede probar es un fallo, no un verde. Si la API no está a mano, el runner sale en ROJO.
 *
 *   PEON_API_DIR=/ruta/a/api-peon deno task test:e2e    # otra copia de la API (por defecto, la hermana)
 *
 * Dónde está (en orden):
 *   1. `PEON_API_DIR` (explícita; si no existe → error).
 *   2. La hermana canónica `../api-peon` (la familia `peon-en-marcha`).
 *   3. La hermana del checkout principal (git): en un worktree `../api-peon` no existe, pero la API
 *      sigue al lado del checkout principal.
 *
 * CREDENCIALES: son de PRUEBA, no hay ningún secreto real. La clave la siembra el propio API
 * (`ADMIN_CLAVE`) y el administrador raíz lo crea `api-peon/src/seed.ts` (cédula 1094955981).
 */
import { join } from 'node:path';
import type { ApiReal, PapelApi } from './schemas.ts';

/** La clave del administrador de PRUEBAS (la misma que se le pasa a la API al sembrar). */
export const CLAVE_ADMIN = 'e2e-clave-1234';
/** La cédula del administrador de PRUEBAS que siembra la API (`api-peon/src/seed.ts`). */
export const CEDULA_ADMIN = '1094955981';
/** La marca que declara, en su cabecera, un archivo de pruebas que necesita la API real. */
export const MARCA_API = '@necesita-api';

/** El nombre de la carpeta de la API (la familia `peon-en-marcha`). */
const NOMBRE_API = 'api-peon';

/** El primer puerto de la convención del kit para las APIs de pruebas (8800-8849 = APIs). */
const PUERTO_MINIMO = 8800;
/** El último puerto de la convención del kit para las APIs de pruebas (8800-8849 = APIs). */
const PUERTO_MAXIMO = 8849;

/** El puerto de la API de pruebas: uno por runner (así no se pisan). */
export function puertoApi(papel: PapelApi = 'e2e'): number {
  const base = Number(Deno.env.get('E2E_API_PUERTO') ?? 8810);
  if (papel === 'e2e') return base;
  return Number(Deno.env.get('E2E_API_PUERTO_SALUD') ?? base + 1);
}

/** ¿Está ahí la API? (una carpeta con su `main.ts`). */
function esApi(dir: string): boolean {
  try {
    return Deno.statSync(join(dir, 'main.ts')).isFile;
  } catch {
    return false;
  }
}

/** La salida de un comando (o `null` si no se pudo correr). */
async function salidaDe(cmd: Deno.Command): Promise<string | null> {
  try {
    const r = await cmd.output();
    if (!r.success) return null;
    return new TextDecoder().decode(r.stdout).trim();
  } catch {
    return null;
  }
}

/** Las carpetas donde git dice que vive este repo (el checkout principal y sus worktrees). */
async function carpetasDeGit(raiz: string): Promise<string[]> {
  const bases: string[] = [];
  const comun = await salidaDe(new Deno.Command('git', {
    args: ['-C', raiz, 'rev-parse', '--path-format=absolute', '--git-common-dir'],
    stdout: 'piped',
    stderr: 'null',
  }));
  if (comun) bases.push(join(comun, '..'));
  const lista = await salidaDe(new Deno.Command('git', {
    args: ['-C', raiz, 'worktree', 'list', '--porcelain'],
    stdout: 'piped',
    stderr: 'null',
  }));
  if (lista) {
    for (const linea of lista.split('\n')) {
      if (!linea.startsWith('worktree ')) continue;
      bases.push(join(linea.slice('worktree '.length), '..'));
    }
  }
  return bases;
}

/**
 * Dónde está la API de pruebas. Lanza si no la encuentra: el runner debe fallar en rojo, no saltarse.
 */
export async function resolverDirApi(raiz: string): Promise<string> {
  const explicita = Deno.env.get('PEON_API_DIR');
  if (explicita) {
    if (!esApi(explicita)) throw new Error(`[api] PEON_API_DIR=${explicita} no es la API (falta main.ts)`);
    return explicita;
  }
  const candidatas: string[] = [join(raiz, '..', NOMBRE_API)];
  for (const base of await carpetasDeGit(raiz)) candidatas.push(join(base, NOMBRE_API));
  for (const dir of candidatas) {
    if (esApi(dir)) return dir;
  }
  throw new Error(`[api] no se encuentra la API (${NOMBRE_API}): no está en ${candidatas.join(' ni ')}. Pon PEON_API_DIR=<ruta> (la API es el repo hermano ${NOMBRE_API}).`);
}

/** ¿Responde ya el API en esa base? */
export async function apiViva(base: string): Promise<boolean> {
  try {
    const r = await fetch(`${base}/info`, { signal: AbortSignal.timeout(1500) });
    await r.body?.cancel();
    return r.status < 500;
  } catch {
    return false;
  }
}

/** ¿El API de esa base acepta las credenciales de PRUEBA? (si no, es otro API: no se puede reusar). */
export async function credencialesOk(base: string): Promise<boolean> {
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
 * Levanta la API real de `dir` y espera a que responda. Devuelve la base (`http://127.0.0.1:<puerto>/api`)
 * y el apagado (mata el proceso y borra los datos temporales).
 * Si ya hay una API de PRUEBAS en el puerto (acepta las credenciales de prueba), la reusa.
 */
export async function arrancarApi(dir: string, puerto = puertoApi('e2e')): Promise<ApiReal> {
  const base0 = `http://127.0.0.1:${puerto}/api`;
  if (await apiViva(base0) && await credencialesOk(base0)) {
    console.log(`[api] el API de pruebas ya está en ${base0} (lo reuso; no lo apago al final)`);
    return { base: base0, apagar: async () => {} };
  }
  // Puerto libre: el primero de la convención del kit que no conteste nadie.
  let libre = puerto;
  for (let p = Math.max(puerto, PUERTO_MINIMO); p <= PUERTO_MAXIMO; p++) {
    if (await apiViva(`http://127.0.0.1:${p}/api`)) continue;
    libre = p;
    break;
  }
  const datos = await Deno.makeTempDir({ prefix: 'peon-api-datos-' });
  const cmd = new Deno.Command(Deno.execPath(), {
    args: ['run', '-A', 'main.ts'],
    cwd: dir,
    env: {
      PUERTO: String(libre),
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
  const apagar = async (): Promise<void> => {
    try {
      hijo.kill('SIGTERM');
      await hijo.status;
    } catch { /* ya estaba parado */ }
    await Deno.remove(datos, { recursive: true }).catch(() => {});
  };
  const base = `http://127.0.0.1:${libre}/api`;
  const fin = Date.now() + 40_000;
  while (Date.now() < fin) {
    if (await apiViva(base)) {
      console.log(`[api] API real arriba en ${base} (datos en ${datos})`);
      if (!(await credencialesOk(base))) {
        await apagar();
        throw new Error(`[api] la API de ${base} no acepta las credenciales de PRUEBA (cédula ${CEDULA_ADMIN}): el admin no se sembró`);
      }
      return { base, apagar };
    }
    if (terminó) {
      await apagar();
      throw new Error(`[api] la API real no arrancó (se paró sola; mira sus logs)`);
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  await apagar();
  throw new Error(`[api] la API real no respondió en ${base}`);
}
