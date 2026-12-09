// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de la vista «Perfiles» (la cuenta, el captcha y la auditoría).
 */

/** Lo que devuelve el registro de una cuenta nueva (la clave temporal y el enlace de WhatsApp). */
export type Creado = { cedula: string; claveTemporal: string; mensaje: string; whatsappUrl: string };

/** Un mensaje enviado por WhatsApp (y su estado). */
export type Mensaje = { id: number; destino: string; whatsapp: string; estado: string; creado: string; enviado: string | null };

/** El captcha del registro (la imagen y su cédula). */
export type Captcha = { id: string; imagen: string; creado: string; cedula: string };

/** Un evento de la auditoría de la cuenta. */
export type Evento = { id: number; actorNombre: string; texto: string; objeto: string | null; ip: string | null; creado: string };
