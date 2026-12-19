// @contexto agents/specs/foundation/10-plataforma.md
// controles-iswc.test.ts — la UI de la app es DEL KIT: los HTML de la app no pueden llevar controles hechos a mano
// (<button>, <select>, <input>, <table>) cuando el kit tiene su equivalente (iswc-button, iswc-select,
// iswc-input, iswc-data-grid). Es la guarda que hizo falta para migrar la ventana de captura.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';

const RAIZ = Deno.cwd();
/** Un control NATIVO del HTML (el prefijo de un tag del kit no cuenta: es <iswc-button>, no <button>). */
const CONTROL_NATIVO = /<(button|select|input|table)\b/i;
/** Las carpetas donde vive el HTML de la app (lo demás es artefacto del build). */
const CARPETAS_HTML = ['src', 'view'];
const SALTAR = new Set(['node_modules', 'dist', '.git', '.tmp', '.tmp-scss', 'coverage']);

/** Los HTML de la app (los de la fuente, no los del build). */
function htmlDeLaApp(): string[] {
  const out: string[] = [];
  const recorrer = (dir: string): void => {
    for (const nombre of readdirSync(dir)) {
      if (SALTAR.has(nombre)) continue;
      const ruta = join(dir, nombre);
      if (statSync(ruta).isDirectory()) {
        recorrer(ruta);
        continue;
      }
      if (nombre.toLowerCase().endsWith('.html')) out.push(relative(RAIZ, ruta));
    }
  };
  recorrer(RAIZ);
  return out.sort();
}

/** El SHA del kit que declara la app (la única fuente: src/js/iswc.ts). */
function appPin(): string {
  const text = readFileSync(join(RAIZ, 'src', 'js', 'iswc.ts'), 'utf8');
  return text.match(/is-webcomponents@([0-9a-f]{40})/)?.[1] ?? '';
}

export default definirPruebas([
  {
    nombre: 'the app HTML has no handmade control (the kit has the equivalent)',
    categoria: 'what',
    correr({ expect }) {
      const fallos: string[] = [];
      for (const ruta of htmlDeLaApp()) {
        const texto = readFileSync(join(RAIZ, ruta), 'utf8');
        const control = texto.match(CONTROL_NATIVO)?.[1] ?? '';
        if (control) fallos.push(`${ruta}: <${control}>`);
      }
      expect('no <button>, <select>, <input> nor <table> in the app HTML', fallos.length === 0, fallos.join(' | '));
    },
  },
  {
    nombre: 'the loose pages use the kit controls (capture window and bookmarklet page)',
    categoria: 'what',
    correr({ expect }) {
      const captura = readFileSync(join(RAIZ, 'captura.html'), 'utf8');
      expect('the capture window uses iswc-select', captura.includes('<iswc-select'));
      expect('the capture window uses iswc-button', captura.includes('<iswc-button'));
      expect('the capture window creates iswc-option', captura.includes('createElement("iswc-option")'));
      const marcador = readFileSync(join(RAIZ, 'src', 'assets', 'marcador.html'), 'utf8');
      expect('the bookmarklet page uses iswc-textarea', marcador.includes('<iswc-textarea'));
      expect('the bookmarklet page uses iswc-button', marcador.includes('<iswc-button'));
    },
  },
  {
    nombre: 'the loose pages ask the kit with the SAME SHA the app declares',
    categoria: 'what',
    correr({ expect }) {
      const pin = appPin();
      expect('the app declares a 40 hex SHA', /^[0-9a-f]{40}$/.test(pin), pin);
      for (const ruta of ['captura.html', 'src/assets/marcador.html']) {
        const texto = readFileSync(join(RAIZ, ruta), 'utf8');
        const shas = [...texto.matchAll(/is-webcomponents@([0-9a-f]{40})/g)].map((m) => m[1]);
        expect(`${ruta} asks the kit with the app SHA`, shas.length > 0 && shas.every((s) => s === pin), shas.join(','));
      }
    },
  },
]);
