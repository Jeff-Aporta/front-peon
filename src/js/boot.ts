// @contexto INDICE.md · skills/iswc-foundation/SKILL.md · ../IDENTIDAD-VISUAL.md (solo modo claro)
/**
 * boot.ts — tema y paleta ANTES del primer pintado. Script plano (IIFE), síncrono en <head>.
 *
 * Peón en Marcha es SIEMPRE modo claro (proyecto comercial y accesibilidad, decisión del autor): no se lee `?s=`,
 * ni la config persistente del kit, ni el tema del sistema. La paleta es siempre la de la marca (`peon`).
 */
(function () {
  const raiz = document.documentElement;
  raiz.dataset.theme = 'light';
  raiz.classList.remove('theme-dark');
  raiz.classList.add('theme-light');
  raiz.dataset.palette = 'peon';
  // El arranque (el loader del kit) es un modulo: si el CDN no responde, su evaluacion no termina y el modulo del
  // arranque de la pagina (que espera al loader) no llega a armarse. Este script es plano y corre al parsear, asi que
  // la pagina se revela a los 6 s aunque el kit no llegue (mejor una pagina vacia que un blanco).
  setTimeout(() => {
    if (raiz.hasAttribute('data-app-ready')) return;
    raiz.setAttribute('data-app-ready', '');
  }, 6000);
})();
