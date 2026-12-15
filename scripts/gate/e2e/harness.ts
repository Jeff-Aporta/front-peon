// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * harness.ts — Stagehand estándar de las apps iswc (UI como caja negra, DETERMINISTA).
 *
 * El gate no usa `act()`/`extract()` (LLM): opera la página con utilidades que atraviesan shadow
 * roots, porque el locator de Stagehand no los atraviesa. Lo que no es UI (API, datos) se verifica
 * con los controladores de cliente de la app, nunca con `fetch` a mano.
 *
 * Uso en `tests/e2e/<NN>.<tema>.test.ts`:
 *
 *   import { definirPruebas } from '@iswc/pruebas';
 *   import { abrir, enSombra } from '../../scripts/gate/e2e/harness.ts';
 *   let s: Awaited<ReturnType<typeof abrir>>;
 *   export default definirPruebas([
 *     { nombre: 'bienvenida W-CAT-02 título', categoria: 'what', async correr({ expect }) {
 *       expect('candidato', String(await enSombra(s.page, ['peon-app', 'peon-inicio', '.nombre'], 'text')).length > 0);
 *       expect('sin errores de consola', s.errores().length === 0, s.errores().join(' | '));
 *     } },
 *   ], { antes: async () => { s = await abrir('index.html'); }, despues: async () => { await s?.cerrar(); } });
 *
 * Reglas: cada prueba afirma algo o se salta con motivo (nunca un verde vacío); se limpia lo que se
 * crea; credenciales fuera del repo (falta = salto con motivo).
 */
import { localBrowser, Stagehand } from '@browserbasehq/stagehand';
import { crearGeneradorMiniMax } from './minimax.ts';
import { ArgConsolaSchema } from './schemas.js';
import type { CredencialesMiniMax, Pagina } from './schemas.js';

/**
 * La ventana de una prueba e2e (el kit da 30 s por defecto: demasiado justo para un navegador que además
 * habla con el API y baja el módulo de los controllers). Con 90 s hay margen de sobra en una máquina
 * cargada; la prueba sigue affirmations dura (nada se salta ni se acorta).
 */
export const TIMEOUT_E2E = 90_000;

/**
 * Navegador del sistema: Stagehand buscaría el Chrome del usuario si no se le da ruta (regla: siempre Edge).
 * En el VPS no hay Edge: se acepta el Chrome del sistema (o el que se indique con `E2E_BROWSER`).
 */
const RUTAS_EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/microsoft-edge',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];
const rutaEdge = (): string | undefined => {
  const pedida = Deno.env.get('E2E_BROWSER');
  if (pedida) return pedida;
  return RUTAS_EDGE.find((r) => { try { return Deno.statSync(r).isFile; } catch { return false; } });
};

/**
 * Abre la ruta (relativa a la raíz de la app) y espera a que el arranque marque `data-app-ready`.
 * `llm`: credenciales de `credencialesMiniMax()` para usar `stagehand.act()`/`extract()` (fuera del gate).
 */
export async function abrir(ruta = 'index.html', opciones: { llm?: CredencialesMiniMax } = {}) {
  const base = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
  const browser = await localBrowser.launch({ headless: Deno.env.get('E2E_HEADLESS') !== 'false', executablePath: rutaEdge() });
  // Stagehand 4.1 exige adjuntar el navegador antes de usar su contexto. Sin modelo por defecto: el gate
  // no usa act()/extract(); con `llm`, el modelo es MiniMax con la clave de dev-token.json.
  const stagehand = await Stagehand.create({
    browser,
    ...(opciones.llm ? { model: { generate: crearGeneradorMiniMax(opciones.llm) }, domSettleTimeoutMs: 600 } : {}),
  } as Parameters<typeof Stagehand.create>[0]);
  const [page] = await browser.context.pages();
  if (!page) throw new Error('harness: el navegador no abrió página');
  const errores: string[] = [];
  // Stagehand entrega el evento CDP de la consola (`Runtime.consoleAPICalled`): el tipo va en `params.type` y el
  // texto en los `args` (cada uno con su `value` o su `description`). Antes se leía `m.type()`/`m.text()`, que ese
  // evento no tiene: los errores de consola se perdían y las pruebas «sin errores de consola» pasaban en vacío.
  void page.on('console', (evento) => {
    if (evento.params['type'] !== 'error') return;
    errores.push(textoConsola(evento.params['args']));
  });
  await page.goto(new URL(ruta, base).href, { waitUntil: 'load' });
  // La app marca `data-app-ready` al terminar el arranque (o a los 6 s por su watchdog).
  await esperar(page, () => document.documentElement.hasAttribute('data-app-ready'), 15_000);
  return {
    page,
    stagehand,
    errores: () => [...errores],
    cerrar: async () => {
      await stagehand.close?.().catch(() => {});
      await browser.close().catch(() => {});
    },
  };
}

/** El texto de un error de consola: los argumentos del evento CDP, uno por línea. */
function textoConsola(args: unknown): string {
  const lista = Array.isArray(args) ? args : [];
  const partes: string[] = [];
  for (const bruto of lista) {
    const arg = ArgConsolaSchema.safeParse(bruto);
    if (!arg.success) continue;
    if (arg.data.value !== undefined) partes.push(String(arg.data.value));
    else if (arg.data.description) partes.push(arg.data.description);
  }
  return partes.join(' ') || 'error de consola';
}

/** Sondea `cond` en la página hasta que sea verdadera (timeout en ms). */
export async function esperar(page: Pagina, cond: () => boolean, timeoutMs = 10_000): Promise<void> {
  const fin = Date.now() + timeoutMs;
  while (Date.now() < fin) {
    if (await page.evaluate((c: string) => Boolean(new Function(`return (${c})()`)()), cond.toString())) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`harness: no se cumplió en ${timeoutMs} ms: ${cond.toString().slice(0, 120)}`);
}

/**
 * Atraviesa shadow roots: `ruta` = selectores encadenados (cada uno dentro del shadow del anterior).
 * `que`: 'text' (textContent recortado) | 'existe' | 'click' (dispara click en el elemento).
 */
export function enSombra(page: Pagina, ruta: string[], que: 'text' | 'existe' | 'click' = 'existe'): Promise<string | boolean | null> {
  return page.evaluate(({ ruta, que }) => {
    let nodo: Element | null = null;
    let raiz: ParentNode = document;
    for (const sel of ruta) {
      nodo = raiz.querySelector(sel);
      if (!nodo) return que === 'existe' ? false : null;
      raiz = nodo.shadowRoot ?? nodo;
    }
    if (que === 'click') {
      if (nodo instanceof HTMLElement) nodo.click();
      return true;
    }
    return que === 'text' ? (nodo?.textContent ?? '').trim() : true;
  }, { ruta, que });
}
