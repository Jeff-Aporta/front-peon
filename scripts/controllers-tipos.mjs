// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * controllers-tipos.mjs — baja los TIPOS que sirve el API (`GET {api}/public-controllers`) y los deja en `src/types/`.
 *
 *   deno task controllers:tipos            # contra la API local (o la de API_BASE)
 *   API_BASE=https://api.miapp.com/api deno task controllers:tipos
 *
 * Qué hace:
 *   1. Lee el manifiesto (`GET {api}/public-controllers`): la versión y los módulos con sus `.d.ts`.
 *   2. Baja cada `.d.ts` y lo escribe en `src/types/<modulo>.d.ts` (copia literal: el servidor dice «NO EDITAR»).
 *   3. Declara el mapa de imports `@peon/<modulo>` → ese fichero, para que `deno check` tipée contra el API.
 *
 * El front NO vendoriza el cliente de DER: sólo guarda los tipos que publica su propio API (los `.d.ts` los
 * genera el servidor). La prueba `tests/gobernanza/controllers-tipos.test.ts` avisa si quedan viejos.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';

const RAIZ = join(import.meta.dirname, '..');
const API = (process.env.API_BASE ?? 'http://127.0.0.1:8098/api').replace(/\/+$/, '');
const DESTINO = join(RAIZ, 'src', 'types');

/** El manifiesto del API (la versión y los módulos). */
async function manifiesto() {
  const r = await fetch(`${API}/public-controllers`);
  if (!r.ok) throw new Error(`el API no sirvió el manifiesto (${r.status}): ${API}/public-controllers`);
  return await r.json();
}

/** El `.d.ts` de un módulo (la URL del manifiesto es relativa a la base del API). */
async function tiposDe(url) {
  const r = await fetch(`${API}/${url.replace(/^\/+/, '')}`);
  if (!r.ok) throw new Error(`el API no sirvió los tipos (${r.status}): ${url}`);
  return await r.text();
}

/** El mapa de imports del front (para declarar `@peon/<modulo>`). */
function declarar(modulos) {
  const ruta = join(RAIZ, 'deno.json');
  const config = JSON.parse(readFileSync(ruta, 'utf8'));
  for (const modulo of modulos) {
    config.imports[`@peon/${modulo}`] = `./src/types/${modulo}.d.ts`;
  }
  writeFileSync(ruta, `${JSON.stringify(config)}\n`);
}

const m = await manifiesto();
const modulos = (m.modulos ?? []).map((x) => x.nombre);
mkdirSync(DESTINO, { recursive: true });
for (const modulo of m.modulos ?? []) {
  if (!modulo.tipos) {
    console.log(`[controllers:tipos] el módulo «${modulo.nombre}» no publica tipos`);
    continue;
  }
  const texto = await tiposDe(modulo.tipos);
  writeFileSync(join(DESTINO, `${modulo.nombre}.d.ts`), texto);
  console.log(`[controllers:tipos] ${modulo.nombre} → src/types/${modulo.nombre}.d.ts (${texto.length} bytes)`);
}
declarar(modulos);
console.log(`[controllers:tipos] manifiesto ${m.version?.slice(0, 16) ?? '?'} · módulos: ${modulos.join(', ') || 'ninguno'}`);
