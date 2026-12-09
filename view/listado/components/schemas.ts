// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de la vista «Listado» (la rejilla de puestos).
 */

/** La rejilla del kit (`iswc-data-grid`) con lo que la vista le pasa. */
export type Grid = HTMLElement & { columns: unknown[]; rows: unknown[]; hooks?: unknown };
