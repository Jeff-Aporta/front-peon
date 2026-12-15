// @contexto INDICE.md · skills/iswc-foundation/SKILL.md · agents/specs/foundation/80-public-controllers.md
/**
 * controllers e2e — el front consume los controllers que sirve su API (`GET {api}/public-controllers`).
 *
 *   W-CTRL-10  el front pide el manifiesto de los controllers y sus módulos (por su URL con hash)
 *   W-CTRL-11  el front llama a las rutas del API a través del módulo servido (sin su propio cliente)
 *
 * El API real lo levanta el runner (`scripts/gate/e2e/run.ts`): si no está a mano, la prueba FALLA
 * (una puerta que no se puede probar es un fallo, no un verde: aquí no se salta nada).
 * Las capturas (PNG) de los estados quedan en `tests/e2e/.artifacts/`.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';
import { TIMEOUT_E2E, abrir, esperar } from '../../scripts/gate/e2e/harness.ts';

const API = (Deno.env.get('API_BASE') ?? 'http://127.0.0.1:8810/api').replace(/\/+$/, '');
const BASE_PAGINA = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';

let s: Awaited<ReturnType<typeof abrir>>;

/** El API real tiene que estar a mano: si no, la prueba FALLA (una puerta que no se puede probar no es verde). */
async function exigirApi(): Promise<void> {
  let detalle = '';
  try {
    const r = await fetch(`${API}/public-controllers`, { signal: AbortSignal.timeout(3000) });
    await r.body?.cancel();
    if (r.ok) return;
    detalle = `respondió ${r.status}`;
  } catch (e) {
    detalle = e instanceof Error ? e.message : String(e);
  }
  throw new Error(`el API real no está a mano (${API}: ${detalle}): el runner tiene que levantarlo (deno task test:e2e)`);
}

/** La captura de un estado (para revisarla sin abrir el navegador). */
async function captura(nombre: string): Promise<void> {
  const dir = join(Deno.cwd(), 'tests', 'e2e', '.artifacts');
  mkdirSync(dir, { recursive: true });
  await s.page.screenshot({ path: join(dir, `${nombre}.png`), fullPage: true });
}

/** Arranca la app contra el API que se está probando (el elegido, sin probar los demás). */
async function arrancar(): Promise<void> {
  await s.page.evaluate((api: string) => {
    localStorage.setItem('peon:api', api);
    sessionStorage.setItem('peon:api-elegida', api);
    localStorage.removeItem('peon:token');
    localStorage.setItem('peon:vista', 'inicio');
  }, API);
  await s.page.goto(new URL('index.html', BASE_PAGINA).href, { waitUntil: 'load' });
  await esperar(s.page, () => !!document.querySelector('peon-app')?.shadowRoot?.querySelector('peon-inicio'));
  // El módulo se carga cuando la app pide sus datos: se espera a que quede la marca (la primera vez baja el módulo del API).
  await esperar(s.page, () => !!localStorage.getItem('peon:controllers'), 30_000);
}

/** Las peticiones que hizo la página (los recursos cargados). */
function recursos(): Promise<string[]> {
  return s.page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name), null);
}

export default definirPruebas([
  {
    nombre: 'controllers W-CTRL-10 el front pide el manifiesto de los controllers y sus módulos',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect }) {
      await exigirApi();
      await arrancar();
      const cargados = await recursos();
      await captura('01-inicio-publico');
      const manifiesto = cargados.filter((u) => u.includes('/public-controllers'));
      expect('el front pidió el manifiesto de los controllers', manifiesto.length > 0, cargados.filter((u) => u.includes('public-controllers')).join(' | '));
      const marca = await s.page.evaluate(() => localStorage.getItem('peon:controllers'), null);
      expect('el front importó el módulo que sirve el API (por su URL con hash)', marca?.includes('public-controllers') === true, marca ?? 'sin marca');
    },
  },
  {
    nombre: 'controllers W-CTRL-11 el front llama a las rutas del API a través del módulo servido',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect }) {
      await exigirApi();
      await arrancar();
      const cargados = await recursos();
      const rutas = cargados.filter((u) => u.includes('/noticias'));
      expect('el front llamó a una ruta del API (noticias)', rutas.length > 0, cargados.filter((u) => u.includes('noticias')).join(' | '));
      expect('sin errores de consola', s.errores().length === 0, s.errores().join(' | '));
    },
  },
], {
  antes: async () => {
    // La página de captura (mismo origen, sin app) para dejar el API elegido ANTES de que arranque la app.
    s = await abrir('captura.html');
  },
  despues: async () => {
    await s?.cerrar();
  },
});
