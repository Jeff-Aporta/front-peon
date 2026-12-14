// @contexto INDICE.md · skills/iswc-foundation/SKILL.md · agents/specs/foundation/80-public-controllers.md
// controllers-tipos.test.ts — el front consume los controllers que sirve su API (public-controllers).
//
//   W-CTRL-01  el front carga los módulos que sirve el API (el manifiesto y el módulo por su URL), no con un cliente propio
//   W-CTRL-02  los tipos que el front usa son los que sirve el API (los `.d.ts` guardados no están viejos)
//
// W-CTRL-02 necesita el API a mano: sin él se salta (no es un fallo del front).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';
import { ManifiestoSchema } from './schemas.js';
import type { Manifiesto } from './schemas.js';

const RAIZ = Deno.cwd();
const leer = (rel: string) => readFileSync(join(RAIZ, rel), 'utf8');

/** La base del API (la local por defecto). */
const api = (): string => (Deno.env.get('API_BASE') ?? 'http://127.0.0.1:8098/api').replace(/\/+$/, '');

/** El manifiesto del API (o `null` si no está a mano). */
async function manifiesto(): Promise<Manifiesto | null> {
  try {
    const r = await fetch(`${api()}/public-controllers`);
    if (!r.ok) return null;
    const crudo: unknown = await r.json();
    const datos = ManifiestoSchema.safeParse(crudo);
    return datos.success ? datos.data : null;
  } catch {
    return null;
  }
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
    async correr({ expect, saltar }) {
      const m = await manifiesto();
      if (!m) {
        saltar('el API no está a mano: no se puede comparar con los tipos servidos');
        return;
      }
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
