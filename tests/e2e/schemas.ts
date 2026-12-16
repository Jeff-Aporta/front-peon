// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de las pruebas e2e (la ventana que las pruebas estiran y el API de pruebas).
 *
 * Lo que cuelga de `window` se declara con `var` (no con `interface Window`): la regla del autor
 * (11-dic-2026) es `type`, nunca `interface`, y un `type Window` choca con el de la librería.
 */

/** La búsqueda profunda (atraviesa shadow roots): la inyecta la prueba para esperar por piezas del kit. */
export type BuscadorProfundo = (sel: string) => Element | null;

/** El clic real (al botón interno del componente del kit, que es el que ve la persona). */
export type ClicReal = (sel: string) => boolean;

declare global {
  var __peonDeep: BuscadorProfundo | undefined;
  var __peonClic: ClicReal | undefined;
}
