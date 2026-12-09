// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS del gate e2e (el harness, el servidor de pruebas y el modelo de MiniMax).
 *
 * Los tipos viven aquí (y solo aquí): `harness.ts`, `servidor.ts` y `minimax.ts` importan el suyo.
 */
import { z } from 'zod';
import type { Page } from '@browserbasehq/stagehand';
import type { DevTokenSchema } from './minimax.ts';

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

// ── minimax.ts ────────────────────────────────────────────────────────────────

/** Las credenciales de MiniMax (lo que dice `dev-token.json`). */
export type CredencialesMiniMax = z.infer<typeof DevTokenSchema>['minimax'];

/** Un bloque de contenido de la respuesta del modelo (texto, imagen o datos). */
export const BloqueSchema = z.object({
  type: z.string().optional(),
  text: z.string().optional(),
  mimeType: z.string().optional(),
  data: z.string().optional(),
  content: z.array(z.unknown()).optional(),
  input: z.unknown().optional(),
});

/** Un bloque de contenido de la respuesta del modelo (validado). */
export type Bloque = z.infer<typeof BloqueSchema>;

/** Los parámetros que Stagehand pasa al generador del modelo. */
export const GeneradorParamsSchema = z.object({
  systemPrompt: z.string().optional(),
  messages: z.array(z.object({
    role: z.string().optional(),
    content: z.unknown().optional(),
  })).optional(),
  responseFormat: z.object({ schema: z.unknown().optional() }).optional(),
  temperature: z.number().optional(),
});

/** Los parámetros que Stagehand pasa al generador del modelo (validados). */
export type GeneradorParams = z.infer<typeof GeneradorParamsSchema>;

/** La respuesta de MiniMax (`POST /chat/completions`): lo que el gate lee de ella. */
export const RespuestaMiniMaxSchema = z.object({
  base_resp: z.object({ status_msg: z.string().optional() }).optional(),
  error: z.object({ message: z.string().optional() }).optional(),
  choices: z.array(z.object({
    message: z.object({ content: z.string().optional() }).optional(),
  })).optional(),
  usage: z.object({
    prompt_tokens: z.number().optional(),
    completion_tokens: z.number().optional(),
    total_tokens: z.number().optional(),
  }).optional(),
}).catch({});
