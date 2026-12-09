// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de las pruebas de puestos (el catálogo de mentira con el que se prueba).
 */

/** Un puesto del catálogo oficial (la misma forma que sirve la API). */
export type PuestoCatalogo = {
  codigo: string;
  nombre: string;
  municipio: string;
  departamento: string | null;
  direccion: string | null;
  lat: number | null;
  lon: number | null;
  fuente: string;
};
