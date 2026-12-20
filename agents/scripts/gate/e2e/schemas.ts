// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS del gate e2e (el harness y el servidor de pruebas).
 *
 * Los tipos viven aquí (y solo aquí): `harness.ts` y `servidor.ts` importan el suyo.
 *
 * El gate NO tiene tipos de modelo: las pruebas son deterministas, sin IA de pago.
 */
import { z } from 'zod';
import type { Page } from '@browserbasehq/stagehand';

// ── harness.ts ────────────────────────────────────────────────────────────────

/**
 * La página del navegador: la de Stagehand (la clase `Page`), tal cual la usa el gate.
 *
 * Antes el harness declaraba su propia interfaz mínima y la página de Stagehand se tenía que convertir con un
 * cast doble: la interfaz mentía (sobre todo en `on`, que entrega un evento CDP y no un mensaje de consola).
 * Ahora se usa el tipo real: lo que el harness llama es lo que la librería ofrece.
 */
export type Pagina = Page;

/** Un argumento del evento de consola de CDP (`Runtime.consoleAPICalled`): el valor y su descripción. */
export const ArgConsolaSchema = z.object({
  type: z.string().optional(),
  value: z.unknown().optional(),
  description: z.string().optional(),
});

/** Un argumento del evento de consola de CDP (validado). */
export type ArgConsola = z.infer<typeof ArgConsolaSchema>;

// ── servidor.ts ──────────────────────────────────────────────────────────────

/** El servidor de pruebas: la base donde está la app y cómo se apaga. */
export type Servidor = { base: string; apagar: () => Promise<void> };

/** El API real de pruebas: la base donde escucha y cómo se apaga. */
export type ApiReal = { base: string; apagar: () => Promise<void> };

