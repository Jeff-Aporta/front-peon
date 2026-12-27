// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * controllers.ts — los controllers de cliente que sirve el API (`GET {api}/public-controllers`).
 *
 * El API publica un manifiesto (su versión, el núcleo y un módulo por plugin y por las entidades de la app) y los
 * módulos llevan el hash de su contenido en el nombre: la URL ES la versión. El front importa ese módulo (una sola
 * URL, un solo `registry`) y usa SU cliente: así el front NO vendoriza el cliente de DER.
 *
 *   const mod = await moduloDe(api, "peon");
 *   const cliente = mod.crear({ baseUrl: api, token });
 *   const noticias = await cliente.call<NoticiaFila[]>("noticias", { categoria: "noticia" });
 *
 * El front carga el manifiesto y el módulo él mismo (son diez líneas del protocolo del runbook de DER: manifiesto →
 * módulo por su URL con hash). El kit (`iswc-base`) trae `cargarControllers`, pero su `conectar()` sólo devuelve el
 * cliente y esta app necesita también la `definicion` del módulo (sus rutas), que `conectar()` no expone.
 *
 * Los tipos del módulo son los que publica el API (su `.d.ts`, guardado en `src/types/`): ver
 * `consts/schemas.ts`. La regla completa: `agents/specs/foundation/80-public-controllers.md`.
 */
import { ZManifiestoSchema } from '../consts/schemas.js';
import type { Manifiesto } from '../consts/schemas.js';
import type { ModuloApp } from './schemas.js';

/** El módulo de la app (el plugin con sus rutas) en el manifiesto del API. */
export const MODULO_APP = "peon";


/** El manifiesto ya leído, por API. */
const manifiestos = new Map<string, Manifiesto>();

/**
 * El manifiesto del API: su versión, su núcleo y sus módulos (se relee en cada arranque).
 *
 * `limiteMs` es el tiempo para que el servidor CONTESTE, no para bajar el cuerpo: con una red lenta, un servidor vivo
 * tarda en mandar el manifiesto y no por eso está caído.
 */
export async function manifiestoDe(api: string, limiteMs?: number): Promise<Manifiesto> {
  const corte = new AbortController();
  const reloj = limiteMs === undefined ? undefined : setTimeout(() => corte.abort(), limiteMs);
  const r = await fetch(`${api}/public-controllers`, { headers: { accept: "application/json" }, signal: corte.signal })
    .finally(() => clearTimeout(reloj));
  if (!r.ok) throw new Error(`el API no sirvió el manifiesto (${r.status}): ${api}/public-controllers`);
  const manifiesto = ZManifiestoSchema.parse(await r.json());
  manifiestos.set(api, manifiesto);
  return manifiesto;
}

/**
 * El módulo del API (el que trae sus rutas y sus entidades), importado por su URL con hash: la URL ES la versión.
 *
 * El módulo importa el núcleo por su URL (una sola copia: un solo `registry`), así que el navegador lo carga una vez.
 */
export async function moduloDe(api: string, modulo: string): Promise<ModuloApp> {
  const manifiesto = manifiestos.get(api) ?? (await manifiestoDe(api));
  const info = manifiesto.modulos.find((m) => m.nombre === modulo);
  if (!info) throw new Error(`el API no publica el módulo «${modulo}»`);
  const mod: ModuloApp = await import(`${api}/${info.url.replace(/^\/+/, "")}`);
  // La marca de qué módulo se está usando (con su URL con hash): sirve para diagnóstico y para las pruebas.
  try {
    localStorage.setItem('peon:controllers', JSON.stringify({ api, modulo, url: info.url, version: manifiesto.version }));
  } catch { /* almacenamiento bloqueado */ }
  return mod;
}
