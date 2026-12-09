// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de los componentes transversales de `<peon-app>`.
 *
 * Los tipos viven aquí (y solo aquí): cada componente importa el suyo (`import type { … } from "./schemas.js"`).
 */

// ── peon-app.ts ───────────────────────────────────────────────────────────────

/** API pública de `<iswc-session-menu>` que usa el shell. */
export type MenuSesion = HTMLElement & { loading: boolean; error: string; reset(): void; show(): void; hide(): void };

// ── peon-chat.ts ──────────────────────────────────────────────────────────────

/** Un adjunto del mensaje (voz, foto o fichero). */
export type Adjunto = { id: string; nombre: string; tipo: string; tamano: number };

/** Widget de grilling del asistente (DISENO-ASISTENTE §4). */
export type Widget = { tipo: 'opciones'; pregunta: string; opciones: string[]; multiple?: boolean } | { tipo: 'texto'; pregunta: string; placeholder?: string } | { tipo: 'feedback'; pregunta: string };

/** Una línea del chat (un mensaje del usuario o del VPS). */
export type Linea = { id: number; autor: 'usuario' | 'vps'; texto: string; creado: string; hilo?: string; widget?: Widget | null; adjuntos?: Adjunto[] };

/** Un hilo de conversación. */
export type Hilo = { id: number; clave: string; titulo: string; ultimo: string | null; mensajes: number; actualizado: string };

/** Lo que está esperando el chat (una voz o un fichero por enviar). */
export type Pendiente = { nombre: string; tipo: string; tamano: number; datos: string; voz?: boolean };

/** La grabadora del kit (`iswc-media-recorder`): empieza y para. */
export type Grabadora = HTMLElement & { start(): Promise<void>; stop(): void };

// ── peon-ficha-persona.ts ─────────────────────────────────────────────────────

/** Un evento del historial de la persona (la auditoría). */
export type Evento = { id: number; accion: string; actor: string; detalle: unknown; creado: string };
