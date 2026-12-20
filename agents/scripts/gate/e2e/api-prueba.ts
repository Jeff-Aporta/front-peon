// @contexto HANDOFF.md §3 (gate del front: e2e con sesión) · api-peon/main.ts
/**
 * api-prueba.ts — API de prueba para los e2e CON SESIÓN.
 *
 * Levanta el servidor real (`api-peon`) en un puerto propio, con una base de datos TEMPORAL y la
 * fuente de puestos «replica» (determinista, sin red): así el front puede entrar, registrar personas
 * y ver el puesto «verificado» sin tocar la Registraduría ni los datos de nadie.
 *
 *   DATA_DIR=<carpeta temporal>   PUERTO=8198   ADMIN_CLAVE=prueba-e2e   FUENTE_PUESTO=replica
 *
 * El proceso se apaga al final (`apagar()`) y la carpeta temporal se borra.
 *
 * El directorio de trabajo del proceso es `api-peon/`: Deno toma la configuración (el mapa de
 * imports) del directorio desde el que se ejecuta, y el comando es `deno run -A <api-peon>/main.ts`
 * (con la ruta ABSOLUTA: la carpeta se busca también en un worktree, donde el hermano no está).
 */
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { z } from '../../../../src/js/base/zod.js';

/** Lo que contesta `GET /api/info`: se parsea con Zod (nada de `as` sobre datos de fuera). */
const InfoSchema = z.object({
  app: z.string(),
  version: z.string(),
  fuentePuesto: z.string(),
});
export type InfoApi = z.infer<typeof InfoSchema>;

/** Puerto de la API de prueba (8800-8849 = APIs del kit; 8198 = el de esta app). */
export const PUERTO_PRUEBA = 8198;
/** Clave del administrador raíz de la API de prueba (solo vale dentro de la base temporal). */
export const CLAVE_ADMIN_PRUEBA = 'prueba-e2e';

export type ApiPrueba = { /** Base que usa el front en las pruebas: `http://localhost:8198/api`. */ base: string; /** Carpeta temporal con la base de datos de la prueba. */ datos: string; /** Apaga la API y borra la carpeta temporal. */ apagar: () => Promise<void>; };

/**
 * La carpeta de la API de prueba: el hermano del repo (`../api-peon`).
 *
 * En un WORKTREE (el sistema de agentes trabaja en `…/worktrees/<encargo>`) ese hermano no está: la API
 * vive junto al CLON PRINCIPAL, que es donde está el `.git` común (`git rev-parse --git-common-dir`).
 * Sin esto, el gate en un worktree moría siempre con «No such cwd …/worktrees/api-peon» y el encargo se
 * quedaba en rojo para siempre.
 */
export function apiFolder(root: string): string {
  const requested = Deno.env.get('PEON_API_DIR');
  if (requested) return requested;
  const sibling = resolve(root, '..', 'api-peon');
  if (exists(mainTs(sibling))) return sibling;
  const common = gitCommon(root);
  if (common) {
    const beside = resolve(dirname(common), '..', 'api-peon');
    if (exists(mainTs(beside))) return beside;
  }
  return sibling;
}

/** La ruta del `main.ts` de la API (o `null` si ahí no está). */
function mainTs(folder: string): string {
  return resolve(folder, 'main.ts');
}

/** ¿Existe el fichero? */
function exists(path: string): boolean {
  try {
    return Deno.statSync(path).isFile;
  } catch {
    return false;
  }
}

/** El `.git` COMÚN del repo (en un worktree, el del clon principal); `null` si no es un repo. */
function gitCommon(root: string): string | null {
  try {
    const p = new Deno.Command('git', {
      args: ['rev-parse', '--git-common-dir'],
      cwd: root,
      stdout: 'piped',
      stderr: 'null',
    }).outputSync();
    if (!p.success) return null;
    const raw = new TextDecoder().decode(p.stdout).trim();
    if (!raw) return null;
    return raw.startsWith('/') ? raw : resolve(root, raw);
  } catch {
    return null;
  }
}

/**
 * El puerto de la API de prueba: el de la app (8198) si está libre; si no, uno libre de la convención
 * del kit (8800-8849 = APIs).
 *
 * El puerto era fijo: dos réplicas del mismo repo a la vez (el orquestador y un agente) lo compartían y
 * la segunda acababa hablando con la API de la OTRA (misma base temporal, datos mezclados). Con un
 * puerto libre cada réplica va con la suya.
 */
async function puertoLibre(preferido: number): Promise<number> {
  if (await libre(preferido)) return preferido;
  for (let p = 8800; p <= 8849; p++) {
    if (await libre(p)) return p;
  }
  const l = Deno.listen({ hostname: '127.0.0.1', port: 0 });
  const addr = l.addr as Deno.NetAddr;
  l.close();
  return addr.port;
}

/** ¿Está libre el puerto? (se abre y se cierra: si otro proceso lo tiene, salta error). */
async function libre(puerto: number): Promise<boolean> {
  try {
    const l = Deno.listen({ hostname: '127.0.0.1', port: puerto });
    l.close();
    return true;
  } catch {
    return false;
  }
}

/**
 * Levanta la API de prueba y espera a que conteste.
 * @param opciones.raiz raíz de la app (por defecto, el directorio de trabajo).
 * @param opciones.puerto puerto de la API (por defecto, 8198 si está libre; si no, uno libre).
 */
export async function arrancarApiPrueba(opciones: { raiz?: string; puerto?: number } = {}): Promise<ApiPrueba> {
  const raiz = opciones.raiz ?? Deno.cwd();
  const folder = apiFolder(raiz);
  const puerto = opciones.puerto ?? await puertoLibre(PUERTO_PRUEBA);
  const datos = await Deno.makeTempDir({ prefix: 'peon-e2e-' });

  const proceso = new Deno.Command(Deno.execPath(), {
    args: ['run', '-A', resolve(folder, 'main.ts')],
    cwd: folder,
    env: {
      ...Deno.env.toObject(),
      DATA_DIR: datos,
      PUERTO: String(puerto),
      ADMIN_CLAVE: CLAVE_ADMIN_PRUEBA,
      FUENTE_PUESTO: 'replica',
      HOST: '0.0.0.0',
    },
    stdout: 'null',
    stderr: 'piped',
  }).spawn();

  // Las últimas líneas de error del servidor: si la API no levanta, el motivo sale en el mensaje.
  const errores: string[] = [];
  const leerErrores = (async () => {
    const dec = new TextDecoder();
    const lector = proceso.stderr.getReader();
    try {
      for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        const line = dec.decode(value).trim();
        if (!line) continue;
        errores.push(line);
        if (errores.length > 20) errores.shift();
      }
    } catch {
      /* el proceso se cerró */
    }
  })();

  // Red de seguridad: si el archivo de pruebas se muere sin pasar por `apagar()`, la API no se queda.
  const alSalir = (): void => {
    try {
      proceso.kill('SIGKILL');
    } catch { /* ya terminó */ }
  };
  process.once('exit', alSalir);

  const apagar = async (): Promise<void> => {
    process.off('exit', alSalir);
    try {
      proceso.kill('SIGTERM');
    } catch { /* ya terminó */ }
    await proceso.status;
    await leerErrores.catch(() => undefined);
    try {
      await Deno.remove(datos, { recursive: true });
    } catch { /* ya no está */ }
  };

  let info: InfoApi;
  try {
    info = await esperarInfo(`http://127.0.0.1:${puerto}/api/info`, 30_000, () => errores.join(' | '));
  } catch (e) {
    await apagar();
    throw e;
  }
  if (info.fuentePuesto !== 'replica') {
    await apagar();
    throw new Error(`api-prueba: la fuente de puestos es "${info.fuentePuesto}" y debe ser "replica"`);
  }

  return {
    base: `http://localhost:${puerto}/api`,
    datos,
    apagar,
  };
}

/** Espera a que `GET /api/info` conteste y devuelva la forma esperada. */
async function esperarInfo(url: string, timeoutMs: number, detalle: () => string): Promise<InfoApi> {
  const fin = Date.now() + timeoutMs;
  let last = 'sin respuesta';
  while (Date.now() < fin) {
    const ctl = new AbortController();
    const limite = setTimeout(() => ctl.abort(), 2_000);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (r.ok) {
        const body: unknown = await r.json();
        const p = InfoSchema.safeParse(body);
        if (p.success) return p.data;
        last = `forma inesperada: ${JSON.stringify(body).slice(0, 200)}`;
      } else {
        last = `HTTP ${r.status}`;
      }
    } catch (e) {
      last = e instanceof Error ? e.message : String(e);
    } finally {
      clearTimeout(limite);
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`api-prueba: la API no respondió en ${timeoutMs} ms (${last}) · ${detalle()}`);
}
