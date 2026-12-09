// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de la vista «Líder» (el equipo y su actividad).
 */

/** Lo que la vista del líder pinta: el equipo, lo reciente y cuántos están conectados. */
export type Equipo = {
  miembros: { ref: string; nombre: string; rol: string; activo: boolean; registros: number; hoy: number; ultimoIngreso: string | null }[];
  recientes: { ref: string; nombre: string; puesto: string | null; estado: string; por: string; creado: string }[];
  conectados: number;
};
