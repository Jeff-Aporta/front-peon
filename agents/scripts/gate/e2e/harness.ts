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
 *   import { abrir, enSombra } from '../../agents/scripts/gate/e2e/harness.ts';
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
 *
 * El DOM del kit vive en sombras ANIDAS (sesión → acceso → desplegable → formulario), así que el
 * `querySelector` normal no llega: `actuar()` busca en profundidad (y `dentro` acota la búsqueda a
 * la sombra de un componente). Los selectores son COMPUESTOS (sin combinadores): `matches()` no
 * atraviesa sombras, y lo que hace falta es «el primero que exista».
 */
import { localBrowser, Stagehand } from '@browserbasehq/stagehand';
import { ArgConsolaSchema } from './schemas.js';
import type { Pagina } from './schemas.js';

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
 * Las opciones de `abrir`.
 *
 * El gate es DETERMINISTA: sin modelo y sin IA de pago (Stagehand solo como navegador). Las acciones por
 * IA no se usan en las pruebas: lo que se comprueba es la UI y el consumo del API.
 */
export type OpcionesAbrir = { /** API a la que debe apuntar el front (`localStorage['peon:api']`): para las pruebas con sesión. */ api?: string; /** Tamaño inicial de la ventana (ancho y alto en píxeles). */ viewport?: { ancho: number; alto: number }; };

/**
 * Abre la ruta (relativa a la raíz de la app) y espera a que el arranque marque `data-app-ready`.
 * `api`: deja el front apuntando a esa API (y recarga) antes de devolver.
 * `viewport`: el tamaño inicial de la ventana (ancho y alto en píxeles).
 */
export async function abrir(ruta = 'index.html', opciones: OpcionesAbrir = {}) {
  const base = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
  const browser = await localBrowser.launch({ headless: Deno.env.get('E2E_HEADLESS') !== 'false', executablePath: rutaEdge() });
  // Stagehand 4.1 exige adjuntar el navegador antes de usar su contexto. Sin modelo: el gate no usa
  // las acciones por IA (eso pagaría y la prueba dejaría de ser determinista).
  const stagehand = await Stagehand.create({
    browser,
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
  try {
    await esperar(page, () => document.documentElement.hasAttribute('data-app-ready'), 15_000);
  } catch (e) {
    // Sin este detalle el rojo dice solo «no se cumplió … data-app-ready»: con los errores de consola se
    // ve si la app no arrancó porque falta un chunk (un build a medias) o por otra cosa.
    const consola = errores.length ? ` · errores de consola: ${errores.slice(0, 3).join(' | ')}` : '';
    throw new Error(`${e instanceof Error ? e.message : String(e)}${consola}`);
  }
  if (opciones.viewport) await redimensionar(page, opciones.viewport);
  if (opciones.api) await apuntarApi(page, opciones.api, ruta, base);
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

/**
 * Deja el front apuntando a la API indicada y recarga la página.
 *
 *   localStorage['peon:api']            → la API en línea (la que el front elige si es local).
 *   sessionStorage['peon:api-elegida']  → la API YA elegida: sin esto el front probaría primero la
 *                                          API de desarrollo (`http://<host>:8098/api`), que en la
 *                                          máquina de pruebas puede estar levantada, y la prueba
 *                                          dejaría de ser determinista.
 */
async function apuntarApi(page: Pagina, api: string, ruta: string, base: string): Promise<void> {
  // La API tiene que responder DESDE la página (otro origen: CORS). Si «localhost» no resuelve hacia ella
  // (puede apuntar a IPv6 y el servidor escuchar en IPv4), se usa el 127.0.0.1 de la MISMA API.
  const destino = await page.evaluate(async (apiBase: string) => {
    const responde = async (d: string): Promise<boolean> => {
      const ctl = new AbortController();
      const limite = setTimeout(() => ctl.abort(), 3000);
      try {
        const r = await fetch(`${d}/info`, { signal: ctl.signal });
        return r.ok;
      } catch {
        return false;
      } finally {
        clearTimeout(limite);
      }
    };
    if (await responde(apiBase)) return apiBase;
    const alterno = apiBase.replace('//localhost:', '//127.0.0.1:');
    return (await responde(alterno)) ? alterno : '';
  }, api);
  if (!destino) throw new Error(`harness: la API de prueba (${api}) no responde desde la página`);
  if (destino !== api) console.log(`[e2e] la API de prueba se usa en ${destino} (${api} no resolvía)`);
  await page.evaluate((destino: string) => {
    localStorage.setItem('peon:api', destino);
    sessionStorage.setItem('peon:api-elegida', destino);
    localStorage.removeItem('peon:token');
    localStorage.setItem('peon:vista', 'inicio');
  }, destino);
  await page.goto(new URL(ruta, base).href, { waitUntil: 'load' });
  await esperar(page, () => document.documentElement.hasAttribute('data-app-ready'), 15_000);
}

/** Cambia el tamaño de la ventana (móvil ↔ escritorio); la app se repinta sola (media query). */
export async function redimensionar(page: Pagina, tamano: { ancho: number; alto: number }): Promise<void> {
  const fijar = page.setViewportSize;
  if (typeof fijar !== 'function') throw new Error('harness: el navegador no permite cambiar el tamaño de la ventana');
  await fijar.call(page, tamano.ancho, tamano.alto);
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

/* ── Utilidades de página (el DOM del kit vive en sombras anidadas) ───────────────────────────── */

/** Acción sobre la página. `dentro` acota la búsqueda a la sombra del elemento que casa con él. */
export type Accion =
  | { tipo: 'existe'; selector: string; dentro?: string }
  | { tipo: 'texto'; selector: string; dentro?: string }
  | { tipo: 'contar'; selector: string; dentro?: string }
  | { tipo: 'clic'; selector: string; dentro?: string }
  | { tipo: 'valor'; selector: string; valor: string; dentro?: string }
  | { tipo: 'marcado'; selector: string; valor: boolean; dentro?: string }
  | { tipo: 'atributo'; selector: string; nombre: string; dentro?: string };

/**
 * Ejecuta una acción dentro del navegador y devuelve `{ ok, texto }`.
 * La búsqueda es en profundidad (documento + todas las sombras); los selectores son compuestos.
 */
export function actuar(page: Pagina, accion: Accion): Promise<{ ok: boolean; texto: string }> {
  // Stagehand serializa el argumento con `z.json()`: una clave con `undefined` dentro hace fallar la llamada.
  const { dentro, ...resto } = accion;
  const arg: Accion = dentro === undefined ? resto : { ...resto, dentro };
  return page.evaluate((a: Accion) => {
    // Todos los elementos del alcance, INCLUDING los que viven dentro de las sombras.
    const elementos = (raiz: ParentNode): Element[] => {
      const salida: Element[] = [];
      const visitar = (nodo: ParentNode): void => {
        for (const e of Array.from(nodo.querySelectorAll('*'))) {
          salida.push(e);
          if (e.shadowRoot) visitar(e.shadowRoot);
        }
      };
      visitar(raiz);
      return salida;
    };
    const casa = (e: Element, selector: string): boolean => {
      try {
        return e.matches(selector);
      } catch {
        return false;
      }
    };
    // El texto de un elemento, contando lo de sus sombras y lo que llega por las ranuras.
    const texto = (el: Element): string => {
      const partes: string[] = [];
      const recorrer = (nodo: Node): void => {
        // Un nodo de texto suelta: su valor ES texto (así entra el de las ranuras).
        if (nodo.nodeType === 3) {
          partes.push(nodo.nodeValue ?? '');
          return;
        }
        for (const hijo of Array.from(nodo.childNodes)) {
          if (hijo.nodeType === 3) {
            partes.push(hijo.nodeValue ?? '');
            continue;
          }
          if (!(hijo instanceof Element)) continue;
          if (hijo.localName === 'slot') {
            for (const asignado of Array.from((hijo as HTMLSlotElement).assignedNodes({ flatten: true }))) recorrer(asignado);
            continue;
          }
          if (hijo.shadowRoot) recorrer(hijo.shadowRoot);
          else recorrer(hijo);
        }
      };
      // La sombra del propio elemento también cuenta: el nombre y el rol del menú de sesión los
      // pinta el kit dentro de su sombra, no como texto propio.
      if (el.shadowRoot) recorrer(el.shadowRoot);
      recorrer(el);
      return partes.join(' ').replace(/\s+/g, ' ').trim();
    };
    // El control que hay que pulsar dentro de un componente del kit (el que lleva el manejador).
    const pulsable = (el: Element): HTMLElement => {
      const sombra = el.shadowRoot;
      if (!sombra) return el as HTMLElement;
      const enRanura = (e: Element): boolean => e.closest('slot') !== null;
      for (const sel of ['[role="menuitem"]', 'button', '[part="base"]', '[part="button"]', '.trigger', '.item']) {
        const dentro = sombra.querySelector(sel);
        if (dentro && !enRanura(dentro)) return dentro as HTMLElement;
      }
      return el as HTMLElement;
    };
    // El alcance de la búsqueda: el documento, o la sombra del elemento que casa con `dentro`.
    const alcance = (dentro?: string): ParentNode | null => {
      if (!dentro) return document;
      const host = elementos(document).find((e) => casa(e, dentro));
      if (!host) return null;
      return host.shadowRoot ?? host;
    };
    const buscar = (selector: string, dentro?: string): Element | null => {
      const base = alcance(dentro);
      if (!base) return null;
      return elementos(base).find((e) => casa(e, selector)) ?? null;
    };
    const el = buscar(a.selector, a.dentro);
    if (!el) return { ok: false, texto: '' };
    switch (a.tipo) {
      case 'existe':
      case 'texto':
        return { ok: true, texto: texto(el) };
      case 'contar': {
        const base = alcance(a.dentro);
        if (!base) return { ok: false, texto: '0' };
        return { ok: true, texto: String(elementos(base).filter((e) => casa(e, a.selector)).length) };
      }
      case 'clic':
        pulsable(el).click();
        return { ok: true, texto: '' };
      case 'valor': {
        const control = el as HTMLElement & { value?: unknown };
        control.value = a.valor;
        return { ok: true, texto: String(control.value ?? '') };
      }
      case 'marcado': {
        const control = el as HTMLElement & { checked?: boolean };
        control.checked = a.valor;
        return { ok: true, texto: String(control.checked) };
      }
      case 'atributo':
        return { ok: true, texto: el.getAttribute(a.nombre) ?? '' };
    }
  }, arg);
}

/** Espera a que un selector aparezca (búsqueda en profundidad). */
export async function esperarEn(page: Pagina, selector: string, timeoutMs = 10_000, dentro?: string): Promise<void> {
  const fin = Date.now() + timeoutMs;
  while (Date.now() < fin) {
    const r = await actuar(page, { tipo: 'existe', selector, dentro });
    if (r.ok) return;
    await new Promise((res) => setTimeout(res, 100));
  }
  throw new Error(`harness: no apareció "${selector}" en ${timeoutMs} ms`);
}

/** Espera a que un selector desaparezca (búsqueda en profundidad). */
export async function esperarAusente(page: Pagina, selector: string, timeoutMs = 10_000, dentro?: string): Promise<void> {
  const fin = Date.now() + timeoutMs;
  while (Date.now() < fin) {
    const r = await actuar(page, { tipo: 'contar', selector, dentro });
    // `contar` devuelve `ok: false` cuando el selector NO casa con nada (esa es la forma de `contar` en `actuar`):
    // ausente es exactamente eso. Antes solo se aceptaba `texto === '0'`, que con un selector compuesto
    // (`iswc-drawer.cajon[open]`) nunca llega: la espera moría siempre y la prueba salía en rojo sin motivo.
    if (!r.ok || r.texto === '0') return;
    await new Promise((res) => setTimeout(res, 100));
  }
  throw new Error(`harness: "${selector}" sigue ahí después de ${timeoutMs} ms`);
}

/** Espera a que un elemento tenga texto (no vacío) y lo devuelve. */
export async function esperarTexto(page: Pagina, selector: string, timeoutMs = 10_000, dentro?: string): Promise<string> {
  const fin = Date.now() + timeoutMs;
  while (Date.now() < fin) {
    const r = await actuar(page, { tipo: 'texto', selector, dentro });
    if (r.ok && r.texto.trim()) return r.texto;
    await new Promise((res) => setTimeout(res, 100));
  }
  throw new Error(`harness: "${selector}" sigue sin texto después de ${timeoutMs} ms`);
}
