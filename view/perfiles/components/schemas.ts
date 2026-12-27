// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de la vista «Perfiles» (la cuenta, el captcha y la auditoría): salen de lo que el API
 * publica en sus operaciones, así que si el API cambia una, el `check` del front falla aquí.
 */
import type { SalidaDe } from '../../../src/js/core/schemas.js';

/** Lo que devuelve el registro de una cuenta nueva (la clave temporal y el enlace de WhatsApp). */
export type Creado = SalidaDe<'peon.perfiles.crear'>;

/** Un mensaje enviado por WhatsApp (y su estado). */
export type Mensaje = SalidaDe<'peon.mensajes.listar'>[number];

/** El captcha del registro (la imagen y su cédula). */
export type Captcha = SalidaDe<'peon.captchas.listar'>[number];

/** Un evento de la auditoría de la cuenta. */
export type Evento = SalidaDe<'peon.bitacora.listar'>[number];
