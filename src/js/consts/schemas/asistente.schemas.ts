// @contexto specs/foundation/30-asistente-y-plugin.md · D:/VPS/specs/ecosistema-plugins-crm.md (F5)
/**
 * asistente.schemas.ts — las formas de los datos del chat con el asistente y del plugin del CRM.
 *
 * Regla de la app: los tipos salen de aquí (`z.infer`); lo que viene de fuera (API, plugin) se PARSEA con
 * estos schemas, nunca con `as`.
 *
 * Tres grupos:
 *   1. El pin del plugin del CRM (repo + SHA de 40 hex + prefijo + ruta publicada del monorepo).
 *   2. Los datos del API de peon (`chat`, `chat/hilos`): líneas, hilos, widgets y adjuntos.
 *   3. El contrato del plugin (`crm-chat-*` en modo `cliente`): el mensaje que se pinta y lo que sale del
 *      compositor. Son las MISMAS formas que usa el CRM (su `Mensaje` y su `EnvioChatCliente`): peon no las
 *      inventa, las copia para poder parsearlas (el plugin no expone sus tipos al consumidor).
 */
import { z } from '../../base/zod.js';

/* ── 1. El pin del plugin del CRM ─────────────────────────────────────────── */

/**
 * El plugin del CRM: `loadPlugin` del loader de iswc-base (capa 2 del kit) enruta a la app por
 * repo + SHA + prefijo. El SHA es FIJO (40 hex, nunca una rama): el CRM es un monorepo, así que su
 * `dist/cdn/` vive en `front-crm/dist/cdn/` y esa es la `ruta` que se le pasa.
 */
export const PluginCrmSchema = z.object({
  /** Identificador de la app (minúsculas, dígitos y guiones): `crm`. */
  app: z.string().regex(/^[a-z][a-z0-9-]*$/),
  /** `dueño/repo` del repo de GitHub donde vive la app. */
  repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  /** Commit de 40 hex (nunca `main`, ni un SHA corto). */
  sha: z.string().regex(/^[0-9a-f]{40}$/),
  /** Prefijo de los tags de la app (con guion final): `crm-`. */
  prefijo: z.string().regex(/^[a-z][a-z0-9]*-$/),
  /** Carpeta publicada del `dist/cdn/` dentro del repo (el CRM es un monorepo). */
  ruta: z.string().min(1),
});
export type PluginCrm = z.infer<typeof PluginCrmSchema>;

/** Los tags del chat del CRM que peon monta (la vista `cliente` del manifiesto del CRM). */
export const TAGS_CHAT_CRM = [
  'crm-chat-conversacion',
  'crm-chat-mensaje',
  'crm-chat-compositor',
  'crm-chat-adjuntos',
  'crm-chat-presentador',
] as const;

/* ── 2. Los datos del API de peon ──────────────────────────────────────────── */

/** Un adjunto que se sube con un mensaje (el archivo vive en el API; aquí solo su referencia). */
export const AdjuntoSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  tipo: z.string(),
  tamano: z.number(),
});
export type Adjunto = z.infer<typeof AdjuntoSchema>;

/** El widget de «grilling» del asistente (opciones, texto libre o feedback). */
export const WidgetSchema = z.object({
  tipo: z.enum(['opciones', 'texto', 'feedback']),
  pregunta: z.string(),
  opciones: z.array(z.string()).optional(),
  multiple: z.boolean().optional(),
  placeholder: z.string().optional(),
});
export type Widget = z.infer<typeof WidgetSchema>;

/** Una línea del chat: la escribió la persona (`usuario`) o el asistente (`vps`). */
export const LineaSchema = z.object({
  id: z.number(),
  autor: z.enum(['usuario', 'vps']),
  texto: z.string(),
  creado: z.string(),
  hilo: z.string().optional(),
  widget: WidgetSchema.nullish(),
  adjuntos: z.array(AdjuntoSchema).optional(),
});
export type Linea = z.infer<typeof LineaSchema>;

/** Un hilo (una conversación) del usuario: «general», «noticia:12», «pagina:inicio»… */
export const HiloSchema = z.object({
  id: z.number(),
  clave: z.string(),
  titulo: z.string(),
  ultimo: z.string().nullable(),
  mensajes: z.number(),
  actualizado: z.string(),
});
export type Hilo = z.infer<typeof HiloSchema>;

/** Lo que devuelve `GET chat`: las líneas de un hilo y si hay más. */
export const ChatSchema = z.object({
  canal: z.boolean(),
  hayMas: z.boolean(),
  lineas: z.array(LineaSchema),
});
export type Chat = z.infer<typeof ChatSchema>;

/** Lo que devuelve `POST chat`: si salió el mensaje y las líneas nuevas (la del usuario y la respuesta). */
export const EnvioChatSchema = z.object({
  enviado: z.boolean(),
  lineas: z.array(LineaSchema),
});
export type EnvioChat = z.infer<typeof EnvioChatSchema>;

/* ── 3. El contrato del plugin (modo `cliente`) ────────────────────────────── */

/**
 * El mensaje que peon le pasa a `<crm-chat-conversacion modo="cliente">`. Es la forma del CRM
 * (`Mensaje`): el `id` es texto, `direccion` decide de qué lado se pinta y `origen` quién lo mandó.
 */
export const MensajeCrmSchema = z.object({
  id: z.string(),
  direccion: z.enum(['entrante', 'saliente']),
  origen: z.enum(['cliente', 'usuario', 'bot']),
  iusuario: z.string().nullable().default(null),
  rol: z.string().nullish(),
  autor: z.string().nullish(),
  tipo: z.string().default('texto'),
  texto: z.string().nullable().default(null),
  contenido: z.unknown().nullable().default(null),
  ireply: z.string().nullable().default(null),
  estado: z.string().default('enviado'),
  error: z.string().nullable().default(null),
  fh: z.string(),
});
export type MensajeCrm = z.infer<typeof MensajeCrmSchema>;

/** Un archivo que se espera en el campo: se manda al API como datos en base64 (nunca una ruta local). */
export const PendienteSchema = z.object({
  nombre: z.string(),
  tipo: z.string(),
  tamano: z.number(),
  datos: z.string(),
  /** Es una nota de voz (se transcribe en vivo mientras se graba). */
  voz: z.boolean().optional(),
});
export type Pendiente = z.infer<typeof PendienteSchema>;

/** El adjunto que el compositor del CRM entrega en modo cliente: los bytes viven en el `blob`. */
export const AdjuntoCrmSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  mime: z.string(),
  bytes: z.number(),
  tipo: z.string(),
  duracion: z.number(),
  /** Los bytes del archivo (locales): el anfitrión decide si los sube. */
  blob: z.instanceof(Blob).optional(),
});
export type AdjuntoCrm = z.infer<typeof AdjuntoCrmSchema>;

/** Lo que emite el compositor del CRM en modo cliente: `{ texto, adjuntos, cita }`. */
export const EnvioChatCrmSchema = z.object({
  texto: z.string(),
  adjuntos: z.array(AdjuntoCrmSchema),
  cita: z.string().nullable(),
});
export type EnvioChatCrm = z.infer<typeof EnvioChatCrmSchema>;

/** Lo que emite el compositor del CRM al cerrar una grabación: la nota, con sus bytes. */
export const NotaChatCrmSchema = z.object({
  nombre: z.string(),
  mime: z.string(),
  bytes: z.number(),
  duracion: z.number(),
});
export type NotaChatCrm = z.infer<typeof NotaChatCrmSchema>;

/* ── 4. El reporte de errores ──────────────────────────────────────────────── */

/** El cuerpo de `POST errores/reportar` (plugin `errores` de DER). */
export const ReporteErrorSchema = z.object({
  titulo: z.string().max(200).optional(),
  descripcion: z.string().max(20000),
  severidad: z.enum(['baja', 'media', 'alta']).optional(),
});
export type ReporteError = z.infer<typeof ReporteErrorSchema>;
