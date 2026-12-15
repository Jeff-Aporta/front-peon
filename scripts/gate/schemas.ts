// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS del gate: la API real de pruebas y el informe de las pruebas.
 *
 * Los tipos viven aquí (y solo aquí): `api-real.ts` y `sin-saltadas.ts` usan los suyos.
 */
import { z } from 'zod';

/** La API real de pruebas: la base donde escucha y cómo se apaga. */
export type ApiReal = { base: string; apagar: () => Promise<void> };

/** El papel del runner que pide la API (cada uno usa su puerto: no se pisan). */
export type PapelApi = 'e2e' | 'salud';

/** El resultado de una prueba (lo que devuelve el runner del kit). */
export const ResultadoPruebaSchema = z.object({
  archivo: z.string(),
  nombre: z.string(),
  ok: z.boolean(),
  saltada: z.string().optional(),
  error: z.string().optional(),
});
export type ResultadoPrueba = z.infer<typeof ResultadoPruebaSchema>;

/** El resumen del informe de pruebas (lo que devuelve el runner del kit). */
export const ResumenPruebasSchema = z.object({
  total: z.number(),
  ok: z.number(),
  rojos: z.number(),
  avisos: z.number(),
  saltadas: z.number(),
  cooldown: z.number(),
  durationMs: z.number(),
});
export type ResumenPruebas = z.infer<typeof ResumenPruebasSchema>;

/** El informe de pruebas (lo que devuelve el runner del kit): el resumen y los resultados. */
export const ReportePruebasSchema = z.object({
  resumen: ResumenPruebasSchema,
  resultados: z.array(ResultadoPruebaSchema),
});
export type ReportePruebas = z.infer<typeof ReportePruebasSchema>;
