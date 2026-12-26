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

/** Lo que el espía ve de un `EventSource` de la app: su dirección y los avisos que llegaron. */
export type FuenteEspiada = { url: string; eventos: Record<string, number>; errores: number };

/** Lo que el espía ve de un `WebSocket` de la app. */
export type SocketEspiado = { url: string; mensajes: number };

/** Los canales en vivo que la app ha abierto. */
export type Canales = { fuentes: FuenteEspiada[]; sockets: SocketEspiado[] };

declare global {
  var __peonDeep: BuscadorProfundo | undefined;
  var __peonClic: ClicReal | undefined;
  /** Los canales en vivo que la app ha abierto (los apunta el espía de la prueba). */
  var __peonCanales: Canales | undefined;
  /** Corta los canales en vivo (como cuando se cae la conexión). */
  var __peonCortar: (() => number) | undefined;
}
