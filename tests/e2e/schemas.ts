// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de las pruebas e2e (la ventana que las pruebas estiran y el API de pruebas).
 */

declare global {
  interface Window {
    /** Búsqueda profunda (atraviesa shadow roots): la inyecta la prueba para poder esperar por piezas del kit. */
    __peonDeep?: (sel: string) => Element | null;
    /** Clic real (al botón interno del componente del kit, que es el que ve la persona). */
    __peonClic?: (sel: string) => boolean;
  }
}
