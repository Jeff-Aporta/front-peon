// @contexto specs/foundation/30-asistente-y-plugin.md · D:/VPS/specs/ecosistema-plugins-crm.md (F5)
/**
 * plugin-crm.ts — el chat de peon es el del CRM, cargado como PLUGIN del loader de iswc-base.
 *
 * `iswcLoader.loadPlugin({ app, repo, sha, prefijo, ruta, tags })` (capa 2 del kit) enruta a la app que
 * publica el prefijo: importa SU registrador (`crmLoader.min.mjs`) en el SHA pedido y registra SUS tags.
 * El kit no conoce los ficheros del CRM: solo lo enruta. Aquí no hay ninguna ruta local: todo sale de
 * `repo@sha` por CDN.
 *
 * El SHA es FIJO (40 hex). `9264cfdd5eef083657167c49c9de7413f8043e54` es el último commit de `front-crm`
 * documentado como VERDE (`ESTADO-CONSOLIDADO-29NOV.md`: 101/101; el commit posterior `1ba5944` es del
 * API de pagos y no está certificado). Cuando el CRM cierre otra tanda en verde, se sube aquí el SHA (y
 * el `specs/foundation/30-asistente-y-plugin.md` lo anota).
 *
 * El CRM es un monorepo: su `dist/cdn/` vive en `front-crm/dist/cdn/`, así que `ruta` dice dónde está.
 *
 * El repo del CRM es PRIVADO: hoy jsDelivr no lo sirve y la carga falla. Por eso el chat tiene una
 * DEGRADACIÓN (ver `peon-asistente`): si el plugin no llega, el asistente sigue funcionando con su
 * propio pintado. Cuando el CRM publique su `dist/cdn/` en un origen accesible, la misma pieza aparece
 * sin tocar el código del host.
 */
import { TAGS_CHAT_CRM } from '../consts/schemas/asistente.schemas.js';
import { PluginCrmSchema } from '../consts/schemas/asistente.schemas.js';
import type { PluginCrm } from '../consts/schemas/asistente.schemas.js';

/** El pin del plugin del chat (repo + SHA fijo + prefijo + ruta del monorepo). */
export const PLUGIN_CRM: PluginCrm = PluginCrmSchema.parse({
  app: 'crm',
  repo: 'Jeff-Aporta/crm',
  sha: '9264cfdd5eef083657167c49c9de7413f8043e54',
  prefijo: 'crm-',
  ruta: 'front-crm/dist/cdn/',
});

/** El loader del kit, tal como lo deja en `globalThis`. */
type Loader = { loadPlugin?: (o: unknown) => Promise<unknown> };

/**
 * Pide el plugin del chat del CRM al loader del kit. Devuelve `true` si quedó cargado (sus tags
 * registrados y disponibles), `false` si no se pudo (repo privado sin `host` público, sin red, o un kit
 * viejo sin `loadPlugin`). NUNCA lanza: el chat tiene su propia degradación.
 */
export async function cargarPluginChat(): Promise<boolean> {
  const loader = (globalThis as { iswcLoader?: Loader }).iswcLoader;
  if (typeof loader?.loadPlugin !== 'function') return false;
  try {
    await loader.loadPlugin({
      app: PLUGIN_CRM.app,
      repo: PLUGIN_CRM.repo,
      sha: PLUGIN_CRM.sha,
      prefijo: PLUGIN_CRM.prefijo,
      ruta: PLUGIN_CRM.ruta,
      tags: [...TAGS_CHAT_CRM],
    });
    return true;
  } catch (e) {
    console.warn('[peon] el plugin de chat del CRM no está disponible; el asistente usa su propio pintado', e);
    return false;
  }
}
