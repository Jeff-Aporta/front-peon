// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/consts`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */
import { z } from '../base/zod.js';
import type { Cliente, ConfigCliente, Controller } from '@peon/peon';

// ── lo que llega del API ──────────────────────────────────────────────────────

export const UsuarioSchema = z.object({
  cedula: z.string(),
  ref: z.string(),
  nombre: z.string(),
  whatsapp: z.string(),
  rol: z.enum(['ADMIN', 'LIDER', 'REGISTRADOR', 'LECTURA']),
  rolNombre: z.string(),
  lider: z.string().nullable(),
  claveTemporal: z.boolean(),
  permisos: z.record(z.string(), z.boolean()),
  alcance: z.string(),
  escribe: z.boolean(),
});
export type Usuario = z.infer<typeof UsuarioSchema>;

/** Entrada del menú lateral (catálogo declarativo en `core/catalogos.ts`). */
/** `publica`: se ve sin sesión (app abierta). */
export type Pestana = { id: string; titulo: string; icono: string; publica?: boolean };
/** `visible(null)` = sin sesión. `ir`: atajo del menú que abre otra vista en una pestaña (no tiene tag propio). */
export type Vista = { id: string; titulo: string; icono: string; tag: string; pestanas: Pestana[]; visible: (u: Usuario | null) => boolean; ir?: { vista: string; pestana: string }; seccion?: string };

export type Puesto = { codigo: string; nombre: string; municipio: string; departamento: string | null; direccion: string | null; lat: number | null; lon: number | null; fuente: string };

/**
 * El puesto ESCRITO A MANO (lo que la persona trae de la Registraduría): «POST personas» y «POST personas/{ref}/puesto».
 * Lo escribe el bloque de consulta asistida (core/puesto-manual.ts).
 */
export const PuestoManualSchema = z.object({
  nombre: z.string(),
  direccion: z.string(),
  municipio: z.string(),
  departamento: z.string(),
  mesa: z.string(),
});
export type PuestoManual = z.infer<typeof PuestoManualSchema>;

/**
 * Puesto del CATÁLOGO OFICIAL («GET /api/puestos»). El `codigo` es lo que se manda como `puestoCodigo`: si llega,
 * la API toma el puesto del catálogo y queda verificado.
 * Las filas del servidor se parsean una por una (las que no sirvan se descartan): el catálogo manda, el front no inventa.
 */
export const PuestoCatalogoSchema = z.object({
  codigo: z.union([z.string(), z.number()]).transform((v) => String(v)),
  nombre: z.string(),
  municipio: z.string().catch(''),
  departamento: z.string().nullable().catch(null),
  direccion: z.string().nullable().catch(null),
  lat: z.number().nullable().catch(null),
  lon: z.number().nullable().catch(null),
  fuente: z.string().catch(''),
});
export type PuestoCatalogo = z.infer<typeof PuestoCatalogoSchema>;

/** Municipio con puestos en el catálogo oficial («GET /api/puestos/municipios»). */
export const PuestoMunicipioSchema = z.object({
  municipio: z.string(),
  departamento: z.string().nullable().catch(null),
  total: z.number().catch(0),
});
export type PuestoMunicipio = z.infer<typeof PuestoMunicipioSchema>;
export type ResultadoPuesto = { estado: 'verificado' | 'pendiente' | 'error'; puesto: Puesto | null; mesa: string | null; desdeCache: boolean; aviso: string | null; captcha: string | null; yaRegistrada?: boolean };

/**
 * El aviso «puesto» que llega por el WebSocket: el servidor terminó de buscar el puesto de una cédula y lo
 * empuja (el front no tiene que estar preguntando).
 */
export const PuestoEncontradoSchema = z.object({
  cedula: z.string().optional(),
  ref: z.string().optional(),
  estado: z.enum(['verificado', 'pendiente', 'error']).catch('pendiente'),
  puesto: PuestoCatalogoSchema.nullable().catch(null),
  mesa: z.string().nullable().catch(null),
  aviso: z.string().nullable().catch(null),
});
export type PuestoEncontrado = z.infer<typeof PuestoEncontradoSchema>;
export type PersonaFila = { ref: string; cedula: string | null; cedula_visible: string; completo: boolean; nombres: string; apellidos: string; celular: string | null; email: string | null; direccion: string | null; municipio: string | null; barrio: string | null; puesto: string | null; puesto_codigo: string | null; mesa: string | null; puesto_estado: 'verificado' | 'pendiente' | 'error'; consentimiento: boolean; registrado_por_nombre: string; creado: string; actualizado: string | null; puestoDetalle?: Puesto | null };
export type Miembro = { ref: string; cedula: string | null; cedula_visible: string; nombre: string; whatsapp: string | null; rol: string; activo: boolean; clave_temporal: boolean; creado: string; ultimo_ingreso: string | null; liderNombre: string | null; registros: number };
export type Actividad = { id: number; accion: string; texto: string; creado: string; ip: string | null; agente: string | null };
export type FichaMiembro = Miembro & { puesto: Puesto | null; mesa: string | null; puestoEstado: string; ubicacion: { lat: number; lon: number; municipio: string } | null; equipo: { ref: string; nombre: string; rol: string; registros: number }[]; actividad: Actividad[] };
export type PerfilAdmin = Miembro & { lider: string | null; permisos: Record<string, boolean>; creado_por: string | null; mensajeDisponible: boolean };
export type Catalogo = { permisos: { clave: string; texto: string }[]; roles: { clave: string; nombre: string; alcance: string; escribe: boolean }[] };

/** Noticias y páginas de la campaña (`GET /api/noticias`): Markdown con HTML y componentes iswc-*. */
export type CategoriaNoticia = 'noticia' | 'biografia' | 'trayectoria' | 'tutorial' | 'privacidad';
/** `tipo`: propia · adaptada (de otro medio, cita `fuente` y `enlace_original`) · enlace (abre la original). */
export type NoticiaFila = { id: number; categoria: CategoriaNoticia; titulo: string; resumen: string | null; imagen: string | null; tipo?: 'propia' | 'adaptada' | 'enlace'; fuente?: string | null; enlace_original?: string | null; estado: 'borrador' | 'publicada' | 'archivada'; destacada: boolean; orden: number; autor: string | null; creado: string; actualizado: string | null; publicada: string | null; adelanto: string };
export type Noticia = Omit<NoticiaFila, 'adelanto'> & { cuerpo_md: string };

/** Campana (plugin `notificaciones` de DER): bandeja de la sesión y contador. */
export type Notificacion = { id: string; iusuario: string; iactor: string | null; actor: string | null; titulo: string; texto: string | null; tipo: string; enlace: string | null; leida: string | null; fhcre: string };
export type Bandeja = { items: Notificacion[]; noLeidas: number };

/** Contexto con que se abre el chat desde otra pantalla (noticia y fragmento citado, o la vista). */
export const ContextoChatSchema = z.object({
  tipo: z.string(),
  id: z.union([z.string(), z.number()]).nullable().default(null),
  titulo: z.string().nullable().default(null),
  fragmento: z.string().nullable().default(null),
  pantalla: z.string().nullable().default(null),
  /** Elementos visibles en pantalla cuando se invocó el asistente (página, índice del fragmento y texto). */
  visibles: z.array(z.object({ pagina: z.string(), indice: z.string(), texto: z.string() })).optional(),
});
export type ContextoChat = z.infer<typeof ContextoChatSchema>;

/**
 * Las `props` de cada componente y los tipos auxiliares de la base.
 *
 * Regla: los tipos salen de `z.infer<>`; no hay `type`/`interface` sueltos fuera de los `schemas.ts`.
 * Datos que vienen de fuera (API, URL, almacenamiento) se PARSEAN con su schema (`safeParse`).
 */

/** `<peon-app>`: el shell. `activo` = vista visible; `colapsado` = panel solo con iconos. */
export const PeonAppPropsSchema = z.object({
  activo: z.string().default('inicio'),
  colapsado: z.boolean().default(false),
  cajon: z.boolean().default(false),
});
export type PeonAppProps = z.infer<typeof PeonAppPropsSchema>;

/** `<peon-acceso>`: login (`entrar`) o cambio obligatorio de la clave temporal (`cambiar`). */
export const PeonAccesoPropsSchema = z.object({
  modo: z.enum(['entrar', 'cambiar']).default('entrar'),
});
export type PeonAccesoProps = z.infer<typeof PeonAccesoPropsSchema>;

/** `<peon-ficha-persona>`: ficha (diálogo) de una persona por su `ref` opaco. */
export const PeonFichaPersonaPropsSchema = z.object({
  ref: z.string().default(''),
  abierta: z.boolean().default(false),
  /** Dentro de un split panel (lista | ficha): sin diálogo; sin `ref` muestra «elige un registro». */
  embebida: z.boolean().default(false),
});
export type PeonFichaPersonaProps = z.infer<typeof PeonFichaPersonaPropsSchema>;

/** Vistas (`peon-inicio`, `peon-registro`, …): la pestaña activa. Vacío = la primera del catálogo. */
export const VistaPropsSchema = z.object({
  pestana: z.string().default(''),
});
export type VistaProps = z.infer<typeof VistaPropsSchema>;

/** `<peon-chat>`: chat con el VPS reutilizable (vista, cajón o embebido). `contexto` = noticia/fragmento/pantalla citados. */
export const PeonChatPropsSchema = z.object({
  contexto: ContextoChatSchema.nullable().default(null),
  compacto: z.boolean().default(false),
  /** Hilo fijo (contexto de la conversación): «general», «noticia:12», «pagina:inicio». Vacío = se deduce del contexto. */
  hilo: z.string().default(''),
  /** Título del hilo (se guarda en la lista de chats). */
  hiloTitulo: z.string().nullable().default(null),
});
export type PeonChatProps = z.infer<typeof PeonChatPropsSchema>;

/**
 * `<peon-asistente>`: el anfitrión del chat con el asistente (vista, cajón o embebido).
 * `contexto` = noticia/fragmento/pantalla citados.
 *
 * Es el chat de peon con la conversación pintada por el plugin `crm-chat-*` del CRM (F5): las mismas
 * `props` que el chat propio, que queda sustituido por este.
 */
export const PeonAsistentePropsSchema = z.object({
  contexto: ContextoChatSchema.nullable().default(null),
  compacto: z.boolean().default(false),
  /** Hilo fijo (contexto de la conversación): «general», «noticia:12», «pagina:inicio». Vacío = se deduce del contexto. */
  hilo: z.string().default(''),
  /** Título del hilo (se guarda en la lista de chats). */
  hiloTitulo: z.string().nullable().default(null),
});
export type PeonAsistenteProps = z.infer<typeof PeonAsistentePropsSchema>;

/** `<peon-campana>`: campana con contador (en el panel). `compacta` = solo el ícono (panel colapsado). */
export const PeonCampanaPropsSchema = z.object({
  compacta: z.boolean().default(false),
  /** En la barra inferior móvil: ícono con rótulo corto debajo y la lista abre hacia arriba, a todo el ancho. */
  barra: z.boolean().default(false),
});
export type PeonCampanaProps = z.infer<typeof PeonCampanaPropsSchema>;

/** `<peon-noticia>`: lector de una noticia/página por `id`, con menú contextual «Enviar al VPS para editar». */
export const PeonNoticiaPropsSchema = z.object({
  id: z.number().default(0),
  categoria: z.string().default(''),
  sinTitulo: z.boolean().default(false),
});
export type PeonNoticiaProps = z.infer<typeof PeonNoticiaPropsSchema>;

/** Base (`componente.ts`): atributos e hijos del helper `el()`. */
export type Atributos = Record<string, unknown>;
export type Hijos = Array<Node | string | null | undefined> | Node | string | null | undefined;

/**
 * Los tipos de los controllers que sirve el API.
 *
 * Los tipos NO se escriben aquí: son los que publica el API (`GET {api}/public-controllers`, el `.d.ts` de cada
 * módulo). El front los guarda en `src/types/` (`deno task controllers:tipos`) y los importa por el mapa de
 * imports (`@peon/<módulo>`): así `deno check` tipa contra el API, sin una copia del cliente de DER.
 *
 * La copia local se vigila con `tests/gobernanza/controllers-tipos.test.ts` (si el API está a mano).
 */

export type { Cliente, ConfigCliente, Controller };

/** La configuración con la que el front conecta con un módulo: la base del API y el token de sesión. */
export type ConfigModulo = Pick<ConfigCliente, 'baseUrl' | 'token'>;

/** Una ruta del módulo que sirve el API: su método y su camino (con `{llave}` en los parámetros). */
export const ZRutaModuloSchema = z.object({
  method: z.string(),
  path: z.string(),
});

/** La definición del módulo que sirve el API: sus rutas (y lo que venga, sin estorbar). */
export const ZDefModuloSchema = z.looseObject({
  name: z.string(),
  irregularPaths: z.record(z.string(), ZRutaModuloSchema).optional(),
});
export type DefModulo = z.infer<typeof ZDefModuloSchema>;

/** Un módulo del manifiesto: su nombre y su URL (con el hash del contenido: la URL ES la versión). */
export const ZModuloManifiestoSchema = z.object({
  nombre: z.string(),
  url: z.string(),
  tipos: z.string().optional(),
});

/** El manifiesto del API (`GET {api}/public-controllers`): la versión y los módulos. */
export const ZManifiestoSchema = z.looseObject({
  version: z.string(),
  modulos: z.array(ZModuloManifiestoSchema),
});
export type Manifiesto = z.infer<typeof ZManifiestoSchema>;

/**
 * El playground `iswc-preview/v1` de cada componente (`<tag>.json`) y el índice de la
 * galería (`view/demo/manifest.json`). La forma canónica completa vive en el kit
 * (`@iswc/component-schemas`, pineado en deno.json; los guardianes validan contra ella); aquí va lo
 * que la galería usa en runtime, con `.passthrough()` para no romper campos extra.
 */

/** `attr:x` escribe el atributo · `prop:x` la propiedad JS · `props:x` mezcla `{ x }` en `.props`. */
export const ControlDemoSchema = z.object({
  control: z.enum(['select', 'text', 'boolean', 'number']),
  prop: z.string().regex(/^(?:(?:attr|prop|props):)?[\w-]+$/),
  label: z.string(),
  default: z.unknown().optional(),
  options: z.array(z.unknown()).optional(),
}).passthrough();
export type ControlDemo = z.infer<typeof ControlDemoSchema>;

export const BloqueDemoSchema = z.object({
  kind: z.enum(['demo', 'html', 'callout', 'code', 'table', 'lede']).optional(),
  html: z.union([z.string(), z.array(z.string())]).optional(),
  target: z.string().optional(),
  props: z.record(z.string(), z.unknown()).optional(),
  controls: z.array(ControlDemoSchema).optional(),
}).passthrough();
export type BloqueDemo = z.infer<typeof BloqueDemoSchema>;

/**
 * Marcador de candidato a iswc-base: componente general de la app (sin dominio) que se evalúa
 * periódicamente para subirlo al kit. Misma forma que `ReusoCandidatoSchema` del kit. Solo el nombre canónico
 * `iswc-base` (el histórico no se acepta: el codemod de nomenclatura del kit lo corrige con `--raiz=<app>`).
 */
export const ReusoDemoSchema = z.object({
  candidato: z.literal('iswc-base'),
  motivo: z.string().trim().min(10),
  propuesta: z.string().regex(/^iswc-[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  cubre: z.string().regex(/^iswc-[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
}).strict();
export type ReusoDemo = z.infer<typeof ReusoDemoSchema>;

export const DefinicionDemoSchema = z.object({
  $schema: z.literal('iswc-preview/v1'),
  tag: z.string().regex(/^[a-z][a-z0-9]*-[a-z0-9-]+$/),
  category: z.string(),
  navTitle: z.string(),
  title: z.string(),
  storageKey: z.string(),
  sections: z.array(z.object({ id: z.string(), title: z.string().optional(), blocks: z.array(BloqueDemoSchema) }).passthrough()).min(1),
  reuso: ReusoDemoSchema.optional(),
}).passthrough();
export type DefinicionDemo = z.infer<typeof DefinicionDemoSchema>;

export const ManifestDemoSchema = z.array(z.object({ tag: z.string(), file: z.string().endsWith('.json') }));
export type ManifestDemo = z.infer<typeof ManifestDemoSchema>;

/** Lo que la galería usa del loader del kit. */
export type LoaderGaleria = { load: (...t: string[]) => Promise<unknown>; selfBase: string };
export type ConProps = HTMLElement & { props?: Record<string, unknown> };

/**
 * Lo que la app usa del loader del kit (`globalThis.iswcLoader`).
 * La forma canónica completa vive en el kit (`@iswc/loader-schemas`, pineado en deno.json);
 * aquí solo el subconjunto que la app llama, validado en runtime.
 */

const fn = <T>() => z.custom<T>((v) => typeof v === 'function');

export const LoaderAppSchema = z.object({
  registerApp: fn<(mapa: Record<string, string | { href: string; type?: 'module' | 'classic' }>, opts?: { installSheets?: boolean }) => unknown>(),
  load: fn<(...tags: string[]) => Promise<unknown>>(),
}).passthrough();
export type LoaderApp = z.infer<typeof LoaderAppSchema>;

/**
 * Lo que llega por el socket en vivo (Zod): el aviso del servidor.
 *
 * El canal en vivo es de la APP (no de un plugin de DER): el front no copia el cliente de nadie, habla con el
 * servidor de la app con su propio contrato. Lo que llega se parsea aquí (tipos con `z.infer<>`).
 */

/** El aviso que el servidor manda por el socket: su tipo y sus datos. */
export const ZAvisoSchema = z.looseObject({
  tipo: z.string().min(1).max(40),
  ts: z.string().max(40).optional(),
  datos: z.record(z.string(), z.unknown()).optional(),
});
export type Aviso = z.infer<typeof ZAvisoSchema>;

/* ── Los datos del chat con el asistente (API de peon) ──────────────────────── */

/**
 * Un adjunto que se sube con un mensaje (el archivo vive en el API; aquí solo su referencia).
 *
 * Antes vivían en `consts/schemas/asistente.schemas.ts` (carpeta que ya no existe: los tipos van en
 * este fichero o en el `schemas.ts` del área que los usa).
 */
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

/* ── El reporte de errores (plugin `errores` de DER) ────────────────────────── */

/** El cuerpo de `POST errores/reportar` (plugin `errores` de DER). */
export const ReporteErrorSchema = z.object({
  titulo: z.string().max(200).optional(),
  descripcion: z.string().max(20000),
  severidad: z.enum(['baja', 'media', 'alta']).optional(),
});
export type ReporteError = z.infer<typeof ReporteErrorSchema>;

/* ── El plugin del CRM (el chat de peon es el del CRM) ──────────────────────── */

/**
 * El plugin del CRM: `loadPlugin` del loader de iswc-base (capa 2 del kit) enruta a la app por
 * repo + SHA + prefijo. El SHA es FIJO (40 hex, nunca `main`, ni un SHA corto).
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

/** El adjunto que el compositor del CRM entrega en modo cliente: los bytes viven en el `blob`. */
export const AdjuntoCrmSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  mime: z.string(),
  bytes: z.number(),
  tipo: z.string(),
  duracion: z.number(),
  /** Los bytes del archivo (locales): el anfitrión decide si lo sube. */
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
