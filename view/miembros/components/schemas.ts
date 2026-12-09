// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de la vista «Miembros» (el árbol de la organización).
 */

/** Un nodo del árbol de miembros (persona o grupo). */
export type Nodo = { id: string; parent: string | null; name: string; rol: string; activo: boolean; registros: number; creados: number; creado: string; yo: boolean };
