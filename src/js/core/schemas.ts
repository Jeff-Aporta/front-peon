// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de `core/` (los tipos que usan los módulos de la app).
 *
 * Los tipos viven aquí (y solo aquí): la lógica importa el tipo (`import type { … } from "./schemas.js"`), nunca lo
 * declara. Los que son datos de la API (puestos, personas, noticias) están en `consts/schemas.ts`; aquí
 * están los del núcleo: los bloques que monta la UI, las piezas de red, el socket y los ayudantes.
 */

import type { PuestoManual, Cliente, DefModulo } from '../consts/schemas.js';
import { z } from '../base/zod.js';

// ── puesto-manual.ts ──────────────────────────────────────────────────────────

/** El bloque del puesto escrito a mano: lo que devuelve (el puesto escrito y el código del catálogo). */
export type BloquePuestoManual = { /** El nodo del bloque (va dentro del shadow del componente que lo usa). */ nodo: HTMLElement; /** El puesto escrito (o `null` si no hay nada escrito). */ leer(): PuestoManual | null; /** El código del puesto elegido en el catálogo oficial (o `null` si no se eligió ninguno). */ leerCodigo(): string | null; /** Limpia lo escrito y lo elegido (se llama tras guardar). */ limpiar(): void; /** Compara lo que hay escrito con el puesto que dice la fuente oficial. Si **no** coincide, deja un aviso con la ubicación que encontró la Registraduría y un botón «Reemplazar» para dejar el dato oficial. */ compararConOficial(oficial: PuestoOficial | null, mesa: string | null): void; /** Escribe el puesto oficial en los campos (reemplaza lo que había) y lo deja elegido del catálogo. */ reemplazarPorOficial(oficial: PuestoOficial, mesa: string | null): void; };

/** El autocompletado del kit (`iswc-combobox`): un input con lista. */
export type Combo = HTMLElement & { value: string; open: boolean };

// ── piezas-redes.ts ───────────────────────────────────────────────────────────

/** El formato de la pieza que se comparte en redes (cuadrada o historia). */
export type FormatoPieza = 'cuadrada' | 'historia';

/** La plantilla de la pieza (el titular o la cita). */
export type Plantilla = 'titular' | 'cita';

/** Los datos que se pintan en la pieza (lo que sale de la noticia). */
export type DatosPieza = { titular: string; fuente: string; imagen: string | null; logo: string | null; foto: string | null };

// ── publicidad.ts ─────────────────────────────────────────────────────────────

/** Un banner de publicidad: el formato que se pinta y su ayuda. */
export type FormatoBanner = { id: string; titulo: string; ancho: number; alto: number; ayuda: string };

// ── puestos.ts ────────────────────────────────────────────────────────────────

/** Lo que se compara con el catálogo para proponer un puesto. */
export type DatosPuesto = { nombre?: string; municipio?: string };

/** El puesto oficial contra el que se compara lo que escribió la persona (el que dice la página de la Registraduría). */
export type PuestoOficial = { codigo: string; nombre: string; municipio: string; departamento?: string | null; direccion?: string | null; };

// ── carrusel.ts ───────────────────────────────────────────────────────────────

/** Una sección del carrusel de la vista de inicio. */
export type Seccion = { id: string; titulo: string; icono: string; texto?: string };

// ── ws.ts ─────────────────────────────────────────────────────────────────────

/** El cliente del socket: los avisos que oyen, y si está conectado. */
export type ClienteSocket = { alRecibir(tipo: string, fn: (datos: Record<string, unknown>) => void): () => void; pedir(datos: Record<string, unknown>): void; cerrar(): void; readonly conectado: boolean; };

/** Lo que el cliente necesita para conectar. */
export type OpcionesCliente = { /** La URL del socket (`ws://` o `wss://`). */ url: string; /** Pide un pase de un solo uso: la sesion NO puede ir en la direccion (queda en los registros). */ pase: () => Promise<string | null>; /** Se llama cuando el socket se abre. */ alAbrir?: (() => void) | undefined; /** Se llama cuando se pierde la conexion. */ alCerrar?: (() => void) | undefined; };

/** Lo que responde `POST ws/pase`: el pase de un solo uso y cuanto vale. */
export const ZPaseSchema = z.object({ pase: z.string(), segundos: z.number() });
export type Pase = z.infer<typeof ZPaseSchema>;

// ── pestanas.ts ───────────────────────────────────────────────────────────────

/** La fábrica de una pestaña: recibe el nombre y devuelve el nodo que la pinta. */
export type Fabrica = (pestana: string) => Node;

// ── pagina.ts ─────────────────────────────────────────────────────────────────

/** Un fragmento de la página editable (un bloque con su formato). */
export type Fragmento = { indice: string; formato: 'md' | 'html'; contenido: string };

// ── api.ts ────────────────────────────────────────────────────────────────────

/** El cliente del módulo de la app y las rutas que publica (el módulo servido por el API). */
export type ClienteApp = { cliente: Cliente; def: DefModulo };

// ── md.ts ─────────────────────────────────────────────────────────────────────

/** La hidratación del markdown: se cancela cuando el contenido cambia. */
export type Hidratacion = { cancelar(): void };

// ── social.ts ─────────────────────────────────────────────────────────────────

/** El resumen de reacciones de un comentario. */
export type ResumenReacciones = { total: number; porReaccion: Record<string, number>; mia: string | null };

/** Un comentario de la red social de la app. */
export type Comentario = { indice: string; texto: string; creado: string | null; editado: boolean; autor: { ref: string | null; nombre: string; rol: string }; mio: boolean; respuestas: number; reacciones: ResumenReacciones };

/** Una página de comentarios. */
export type PaginaComentarios = { total: number; page: number; hayMas: boolean; comentarios: Comentario[] };

// ── voz.ts ────────────────────────────────────────────────────────────────────

/** El reconocimiento de voz del navegador (la parte de la que la app se vale). */
export type Reconocimiento = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: { resultIndex?: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };

// ── controllers.ts ────────────────────────────────────────────────────────────

/** El módulo de la app (el plugin con sus rutas) en el manifiesto del API. */
export type ModuloApp = typeof import("@peon/peon");

// ── puesto-texto.ts ───────────────────────────────────────────────────────────

/** El reconocedor de texto (la imagen): recibe la foto y el idioma y devuelve el texto leído. */
export type Reconocer = (img: File, idioma: string) => Promise<{ data: { text: string } }>;
