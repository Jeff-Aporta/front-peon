// @contexto specs/foundation/30-asistente-y-plugin.md
/**
 * plugin.test.ts — el chat de peon es el del CRM, como plugin del loader de iswc-base (WHAT).
 *
 *   W-ASSI-09  el pin del plugin: repo, SHA de 40 hex, prefijo `crm-` y la ruta del monorepo
 *   W-ASSI-10  la app no tiene chat propio: ni en el registro ni en la galería
 *   W-ASSI-11  el anfitrión monta la conversación del CRM y pide el plugin
 */
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';
import { TAGS_CHAT_CRM } from '../../src/js/consts/schemas/asistente.schemas.js';
import { PLUGIN_CRM } from '../../src/js/core/plugin-crm.ts';
import { APP_TAGS, VIEW_TAGS } from '../../src/js/kit-tags.ts';

const raiz = new URL('../../', import.meta.url);
const leer = (rel: string): Promise<string | null> => Deno.readTextFile(new URL(rel, raiz)).catch(() => null);

export default definirPruebas([
  {
    nombre: 'plugin W-ASSI-09 el pin del chat del CRM es fijo (repo, SHA, prefijo y ruta del monorepo)',
    categoria: 'what',
    async correr({ expect }) {
      expect('la app es crm', PLUGIN_CRM.app === 'crm', PLUGIN_CRM.app);
      expect('el repo es Jeff-Aporta/crm', PLUGIN_CRM.repo === 'Jeff-Aporta/crm', PLUGIN_CRM.repo);
      expect('el sha es de 40 hex', /^[0-9a-f]{40}$/.test(PLUGIN_CRM.sha), PLUGIN_CRM.sha);
      expect('el prefijo es crm-', PLUGIN_CRM.prefijo === 'crm-', PLUGIN_CRM.prefijo);
      expect('la ruta es la del monorepo', PLUGIN_CRM.ruta === 'front-crm/dist/cdn/', PLUGIN_CRM.ruta);
      expect('los tags son del prefijo del CRM', TAGS_CHAT_CRM.every((t) => t.startsWith('crm-')), TAGS_CHAT_CRM.join(', '));
      expect('la conversación del CRM está en la lista', TAGS_CHAT_CRM.includes('crm-chat-conversacion'), TAGS_CHAT_CRM.join(', '));
    },
  },
  {
    nombre: 'plugin W-ASSI-10 la app no tiene chat propio: el registro y la galería nombran al anfitrión',
    categoria: 'what',
    async correr({ expect }) {
      const todos = [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()];
      expect('el anfitrión está en el registro', APP_TAGS.includes('peon-asistente'), APP_TAGS.join(', '));
      expect('no queda ningún peon-chat en el registro', !todos.some((t) => t.startsWith('peon-chat')), todos.join(', '));
      expect('la vista del asistente es peon-asistente-vps', VIEW_TAGS.chat.includes('peon-asistente-vps'), VIEW_TAGS.chat.join(', '));
      const galeria = JSON.parse((await leer('view/demo/manifest.json')) ?? '[]') as { tag: string }[];
      expect('la galería no lista ningún peon-chat', !galeria.some((m) => m.tag.startsWith('peon-chat')), galeria.map((m) => m.tag).join(', '));
      expect('la galería lista al anfitrión', galeria.some((m) => m.tag === 'peon-asistente'), galeria.map((m) => m.tag).join(', '));
      expect('la galería lista la vista del asistente', galeria.some((m) => m.tag === 'peon-asistente-vps'), galeria.map((m) => m.tag).join(', '));
    },
  },
  {
    nombre: 'plugin W-ASSI-11 el anfitrión monta la conversación del CRM y pide el plugin',
    categoria: 'what',
    async correr({ expect }) {
      const fuente = (await leer('src/js/components/peon/peon-asistente.ts')) ?? '';
      expect('el anfitrión pide el plugin del CRM', fuente.includes('cargarPluginChat'), 'no pide el plugin');
      expect('monta la conversación del CRM', fuente.includes('crm-chat-conversacion'), 'no monta la conversación');
      expect('monta la puerta de adjuntos del CRM', fuente.includes('crm-chat-adjuntos'), 'no monta los adjuntos');
      expect('escucha el envío del CRM', fuente.includes('crm-chat-enviar'), 'no escucha el envío');
      expect('usa el modo cliente del CRM', fuente.includes("modo: 'cliente'"), 'no usa el modo cliente');
      expect('degrada a la superficie propia si el plugin no llega', fuente.includes('#plugin') && fuente.includes('#superficiePropia'), 'no hay degradación');
    },
  },
]);
