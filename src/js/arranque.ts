// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * arranque.ts — el arranque de la página de la app: carga los componentes del kit y de la app y la revela.
 *
 * La página se revela (`data-app-ready`) cuando sus componentes están listos, o a los 6 s pase lo que pase.
 * Si el loader del kit no llega, se avisa y la página se revela igual (mejor una página vacía que un blanco).
 */
import { KIT_TAGS, tagsArranque } from './kit-tags.ts';

type Cargador = { load(...tags: string[]): Promise<unknown> };

const raiz = document.documentElement;
const revelar = () => raiz.setAttribute('data-app-ready', '');
const limite = setTimeout(() => {
  console.warn('[peon] el arranque excedió 6 s; se revela la página');
  revelar();
}, 6000);

try {
  const cargador = (globalThis as { iswcLoader?: Cargador }).iswcLoader;
  if (!cargador) throw new Error('falta iswcLoader');
  await cargador.load(...KIT_TAGS, ...tagsArranque());
} catch (e) {
  console.warn('[peon] arranque', e);
} finally {
  clearTimeout(limite);
  revelar();
}
