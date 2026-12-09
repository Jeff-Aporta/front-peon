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
