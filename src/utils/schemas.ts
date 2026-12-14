// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los tipos y los schemas de `src/utils` (el build).
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */
import { z } from '../js/base/zod.js';

/**
 * Grafo de módulos del kit al pin: `tags` (tag → cierre de módulos), `core` (módulos del core) y `v` (versiones).
 * El kit lo publica partido (`deps.json` es el índice de categorías y `deps/<cat>.json` las partes); el build
 * lo une y se lo pasa al conversor (`construirApp`).
 */
export const GrafoKitSchema = z.object({
  sha: z.string().default(''),
  tags: z.record(z.string(), z.array(z.string())).default({}),
  core: z.record(z.string(), z.array(z.string())).default({}),
  v: z.record(z.string(), z.string()).default({}),
});
export type GrafoKit = z.infer<typeof GrafoKitSchema>;

/** Índice del grafo publicado: `categorias` es tag → categoría. */
export const IndiceGrafoSchema = z.object({
  sha: z.string().default(''),
  categorias: z.record(z.string(), z.string()).default({}),
});
export type IndiceGrafo = z.infer<typeof IndiceGrafoSchema>;
