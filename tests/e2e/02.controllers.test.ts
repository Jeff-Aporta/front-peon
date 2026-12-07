// @contexto INDICE.md · skills/iswc-foundation/SKILL.md · agents/specs/public-controllers/spec.md
/**
 * controllers e2e — el front consume los controllers que sirve su API (`GET {api}/public-controllers`).
 *
 *   W-CTRL-10  el front pide el manifiesto de los controllers y sus módulos (por su URL con hash)
 *   W-CTRL-11  el front llama a las rutas del API a través del módulo servido (sin su propio cliente)
 *
 * Sin API a mano (no hay servidor en la máquina) la prueba se SALTA con su motivo: no es un fallo del front.
 * Las capturas (PNG) de los estados quedan en `tests/e2e/.artifacts/`.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';
import { abrir, esperar } from '../../scripts/gate/e2e/harness.ts';

const API = (Deno.env.get('API_BASE') ?? 'http://127.0.0.1:8098/api').replace(/\/+$/, '');
const BASE_PAGINA = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';

let s: Awaited<ReturnType<typeof abrir>>;

/** ¿El API está a mano y sirve el manifiesto de los controllers? */
async function apiAmano(): Promise<boolean> {
  try {
    const r = await fetch(`${API}/public-controllers`);
    return r.ok;
  } catch {
    return false;
  }
}

/** La captura de un estado (para revisarla sin abrir el navegador). */
async function captura(nombre: string): Promise<void> {
  const dir = join(Deno.cwd(), 'tests', 'e2e', '.artifacts');
  mkdirSync(dir, { recursive: true });
  const page = s.page as unknown as { screenshot?: (o: { path: string; fullPage?: boolean }) => Promise<unknown> };
  await page.screenshot?.({ path: join(dir, `${nombre}.png`), fullPage: true });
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
  // El módulo se carga cuando la app pide sus datos: se espera a que quede la marca.
  await esperar(s.page, () => !!localStorage.getItem('peon:controllers'), 15_000);
}

/** Las peticiones que hizo la página (los recursos cargados). */
async function recursos(): Promise<string[]> {
  return await s.page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name), null);
}

export default definirPruebas([
  {
    nombre: 'controllers W-CTRL-10 el front pide el manifiesto de los controllers y sus módulos',
    categoria: 'what',
    async correr({ expect, saltar }) {
      if (!(await apiAmano())) {
        saltar(`el API no está a mano (${API}): no se puede comprobar el consumo de los módulos`);
        return;
      }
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
    async correr({ expect, saltar }) {
      if (!(await apiAmano())) {
        saltar(`el API no está a mano (${API}): no se puede comprobar el consumo de los módulos`);
        return;
      }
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
