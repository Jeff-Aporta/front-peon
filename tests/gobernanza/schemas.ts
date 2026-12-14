// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de las pruebas de gobernanza (el manifiesto que sirve el API).
 */
import { z } from 'zod';

/** El manifiesto de controllers que sirve el API (`GET /api/public-controllers`). */
export const ManifiestoSchema = z.object({
  version: z.string(),
  modulos: z.array(z.object({
    nombre: z.string(),
    tipos: z.string().optional(),
  })),
});

/** El manifiesto de controllers que sirve el API (validado). */
export type Manifiesto = z.infer<typeof ManifiestoSchema>;

/** La parte del `deno.json` que declara el mapa de imports (los alias del kit y de sus herramientas). */
export const DenoJsonSchema = z.object({
  imports: z.record(z.string(), z.string()).default({}),
});
export type DenoJson = z.infer<typeof DenoJsonSchema>;
