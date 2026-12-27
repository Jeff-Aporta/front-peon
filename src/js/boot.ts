// @contexto INDICE.md · skills/iswc-foundation/SKILL.md · ../IDENTIDAD-VISUAL.md (solo modo claro)
/**
 * boot.ts — tema y paleta ANTES del primer pintado. Script plano (IIFE), síncrono en <head>.
 *
 * Peón en Marcha es SIEMPRE modo claro (proyecto comercial y accesibilidad, decisión del autor): no se lee `?s=`,
 * ni la config persistente del kit, ni el tema del sistema. La paleta es siempre la de la marca (`peon`).
 */
(function () {
  const raiz = document.documentElement;
  // Base de los iconos de la app: la carpeta src/assets/iconify/, resuelta desde la raíz del repo (el script
  // vive en dist/cdn/boot.js). La declara el arranque para que el registrador del kit no la fije a otra ruta.
  const script = document.currentScript;
  const base = script instanceof HTMLScriptElement ? new URL('../../', script.src) : new URL('./', document.baseURI);
  raiz.dataset.icons = new URL('src/assets/iconify/', base).href;
  const wearBrand = (): void => {
    if (raiz.dataset.theme !== 'light') raiz.dataset.theme = 'light';
    if (raiz.dataset.palette !== 'peon') raiz.dataset.palette = 'peon';
    if ('panda' in raiz.dataset) delete raiz.dataset.panda;
    if (raiz.classList.contains('theme-dark')) raiz.classList.remove('theme-dark');
    if (!raiz.classList.contains('theme-light')) raiz.classList.add('theme-light');
  };
  wearBrand();
  // El loader del kit aplica las preferencias guardadas (`iswc:app-cfg`), que en GitHub Pages comparten todas las apps
  // del mismo dominio: lo que alguien eligió en otra app no puede cambiar la marca de esta. Corre antes de pintar.
  new MutationObserver(wearBrand).observe(raiz, { attributes: true, attributeFilter: ['data-theme', 'data-palette', 'data-panda', 'class'] });
  // El arranque (el loader del kit) es un modulo: si el CDN no responde, su evaluacion no termina y el modulo del
  // arranque de la pagina (que espera al loader) no llega a armarse. Este script es plano y corre al parsear, asi que
  // la pagina se revela a los 6 s aunque el kit no llegue (mejor una pagina vacia que un blanco).
  setTimeout(() => {
    if (raiz.hasAttribute('data-app-ready')) return;
    raiz.setAttribute('data-app-ready', '');
  }, 6000);
})();
