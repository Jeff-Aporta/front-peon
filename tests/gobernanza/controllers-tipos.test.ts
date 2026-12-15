// @contexto INDICE.md · skills/iswc-foundation/SKILL.md · agents/specs/foundation/80-public-controllers.md
// @necesita-api
// controllers-tipos.test.ts — el front consume los controllers que sirve su API (public-controllers).
//
//   W-CTRL-01  el front carga los módulos que sirve el API (el manifiesto y el módulo por su URL), no con un cliente propio
//   W-CTRL-02  los tipos que el front usa son los que sirve el API (los `.d.ts` guardados no están viejos)
//
// La marca `@necesita-api` le dice al runner de salud (`scripts/gate/test-health.mjs`) que levante la API
// real de pruebas antes de correr este archivo. Si la API no está a mano, la prueba FALLA (una puerta que
// no se puede probar es un fallo, no un verde: aquí no se salta nada).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';
import { ManifiestoSchema } from './schemas.js';
import type { Manifiesto } from './schemas.js';

const RAIZ = Deno.cwd();
const leer = (rel: string) => readFileSync(join(RAIZ, rel), 'utf8');

/** La base del API (la que levantó el runner). */
const api = (): string => (Deno.env.get('API_BASE') ?? 'http://127.0.0.1:8811/api').replace(/\/+$/, '');

/** El manifiesto del API (si no está a mano o no se entiende, la puerta está en rojo: FALLA). */
async function manifiesto(): Promise<Manifiesto> {
  const base = api();
  let crudo: unknown;
  try {
    const r = await fetch(`${base}/public-controllers`, { signal: AbortSignal.timeout(3000) });
    if (!r.ok) throw new Error(`respondió ${r.status}`);
    crudo = await r.json();
  } catch (e) {
    throw new Error(`el API real no está a mano (${base}: ${e instanceof Error ? e.message : String(e)}): el runner tiene que levantarlo (deno task test:health)`);
  }
  const datos = ManifiestoSchema.safeParse(crudo);
  if (!datos.success) throw new Error(`el manifiesto del API no se entiende: ${datos.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(' | ')}`);
  return datos.data;
}

export default definirPruebas([
  {
    nombre: 'controllers: el front carga los módulos que sirve el API (no lleva un cliente de DER propio)',
    categoria: 'what',
    correr({ expect }) {
      const fuente = leer('src/js/core/controllers.ts');
      const cargaElManifiesto = fuente.includes('public-controllers');
      const sinClientePropio = !/createClient|ClientController/.test(fuente);
      expect('el front carga los módulos que sirve el API (no lleva un cliente de DER propio)', cargaElManifiesto && sinClientePropio, `manifiesto: ${cargaElManifiesto} · sin cliente propio: ${sinClientePropio}`);
    },
  },
  {
    nombre: 'controllers: los tipos que usa el front son los que sirve el API',
    categoria: 'what',
    async correr({ expect }) {
      const m = await manifiesto();
      const problemas: string[] = [];
      for (const modulo of m.modulos) {
        if (!modulo.tipos) continue;
        const local = join(RAIZ, 'src', 'types', `${modulo.nombre}.d.ts`);
        let guardado = '';
        try {
          guardado = readFileSync(local, 'utf8');
        } catch {
          problemas.push(`falta src/types/${modulo.nombre}.d.ts (deno task controllers:tipos)`);
          continue;
        }
        const servido = await (await fetch(`${api()}/${modulo.tipos.replace(/^\/+/, '')}`)).text();
        if (guardado !== servido) problemas.push(`src/types/${modulo.nombre}.d.ts está viejo (deno task controllers:tipos)`);
      }
      expect('los tipos que usa el front son los que sirve el API', problemas.length === 0, problemas.join(' | '));
    },
  },
]);
