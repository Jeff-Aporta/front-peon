// @contexto HANDOFF.md §3 · PROMPT-CLAUDE.md §4 (vista 1 · Acceso) · agents/specs/foundation/20-componentes-y-vistas.md
/**
 * Sesión e2e contra la API REAL (`api-peon`, la que levanta `PEON_API_DIR`).
 *
 *   W-CAT-05  con sesión, el menú de sesión del panel muestra el estado logueado (avatar, nombre y rol)
 *   W-CAT-06  con sesión aparece la vista «Registrar» y abre el formulario de nueva persona
 *   W-CAT-07  «Mi perfil» (Ajustes) muestra los datos del usuario que entró
 *   W-CAT-08  en móvil, el cajón («Menú») abre con el menú de sesión logueado
 *   W-CAT-09  salir deja la app sin sesión (sin token) y vuelve al Inicio
 *
 * Todo se hace por la UI (caja negra): se entra por el desplegable «Entrar» del kit y se sale por su «Cerrar
 * sesión». El API es el real: lo levanta el runner (`scripts/gate/e2e/run.ts`) con datos temporales y la
 * clave de PRUEBA; si no está a mano, la prueba FALLA (una puerta que no se puede probar es un fallo,
 * no un verde: aquí no se salta nada).
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';
import { TIMEOUT_E2E, abrir, esperar } from '../../scripts/gate/e2e/harness.ts';
import './schemas.ts';

const API = (Deno.env.get('API_BASE') ?? 'http://127.0.0.1:8810/api').replace(/\/+$/, '');
const BASE_PAGINA = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
/** El administrador de PRUEBAS que siembra la API real (`api-peon/src/seed.ts`) y su clave de pruebas. */
const CEDULA = Deno.env.get('E2E_CEDULA') ?? '1094955981';
const CLAVE = Deno.env.get('E2E_CLAVE') ?? 'e2e-clave-1234';
const NOMBRE = Deno.env.get('E2E_NOMBRE') ?? 'Jeffrey Alexander Agudelo Espitia';

let s: Awaited<ReturnType<typeof abrir>>;

/** El API real tiene que estar a mano: si no, la prueba FALLA (una puerta que no se puede probar no es verde). */
async function exigirApi(): Promise<void> {
  let detalle = '';
  try {
    const r = await fetch(`${API}/info`, { signal: AbortSignal.timeout(3000) });
    await r.body?.cancel();
    if (r.ok) return;
    detalle = `respondió ${r.status}`;
  } catch (e) {
    detalle = e instanceof Error ? e.message : String(e);
  }
  throw new Error(`el API real no está a mano (${API}: ${detalle}): el runner tiene que levantarlo (deno task test:e2e)`);
}

/**
 * Deja la app apuntando al API que se está probando (el elegido, sin probar los demás) y la abre.
 * Se pasa por `captura.html` (misma origen, sin la app) para que las claves estén puestas ANTES de que arranque.
 */
async function arrancar(): Promise<void> {
  await s.page.evaluate((api: string) => {
    // Solo se fuerza la API en `localStorage`: la app tiene que elegirla ella (la forzada MANDA).
    localStorage.setItem('peon:api', api);
    localStorage.removeItem('peon:token');
    localStorage.setItem('peon:vista', 'inicio');
  }, API);
  await s.page.goto(new URL('index.html', BASE_PAGINA).href, { waitUntil: 'load' });
  await esperar(s.page, () => !!document.querySelector('peon-app')?.shadowRoot?.querySelector('peon-inicio'));
}

/** Instala la búsqueda profunda y el clic real en la página (para las piezas del kit, que viven en shadow roots). */
async function instalarProfundo(): Promise<void> {
  await s.page.evaluate(() => {
    const buscar = (raiz: ParentNode, sel: string): Element | null => {
      const directo = raiz.querySelector(sel);
      if (directo) return directo;
      for (const n of Array.from(raiz.querySelectorAll('*'))) {
        const sr = (n as Element).shadowRoot;
        if (!sr) continue;
        const r = buscar(sr, sel);
        if (r) return r;
      }
      return null;
    };
    window.__peonDeep = (sel: string): Element | null => buscar(document, sel);
    // El botón de verdad de un componente del kit está en su shadow: el clic se le hace a ÉL (como la persona).
    window.__peonClic = (sel: string): boolean => {
      const nodo = buscar(document, sel);
      if (!nodo) return false;
      const interno = nodo.shadowRoot?.querySelector('button, .item, [role="menuitem"]') ?? null;
      ((interno ?? nodo) as HTMLElement).click();
      return true;
    };
  }, null);
}

/** Entra por la UI: abre el desplegable «Entrar» del kit, escribe la cédula y la clave y envía. */
async function entrar(): Promise<void> {
  await s.page.evaluate(() => {
    const sombra = document.querySelector('peon-app')?.shadowRoot;
    const boton = sombra?.querySelector('.entrar-ancho') as HTMLElement | null;
    boton?.click();
  }, null);
  await esperar(s.page, () => !!window.__peonDeep?.('iswc-input#username'), 15_000);
  await s.page.evaluate(({ cedula, clave }: { cedula: string; clave: string }) => {
    const usuario = window.__peonDeep?.('iswc-input#username') as (HTMLElement & { value: string }) | null;
    const contrasena = window.__peonDeep?.('iswc-input#password') as (HTMLElement & { value: string }) | null;
    if (!usuario || !contrasena) throw new Error('no se encontraron los campos del acceso');
    usuario.value = cedula;
    contrasena.value = clave;
    const enviar = window.__peonClic?.('iswc-button#btnSubmit') ?? false;
    if (!enviar) throw new Error('no se encontró el botón de entrar');
  }, { cedula: CEDULA, clave: CLAVE });
  await esperar(s.page, () => !!document.querySelector('peon-app')?.shadowRoot?.querySelector('iswc-session-menu')?.hasAttribute('logged'), 20_000);
}

/** El estado del menú de sesión del panel (el que vive en el pie del panel). */
function estadoMenu(): Promise<{ logged: boolean; nombre: string; subtitulo: string }> {
  return s.page.evaluate(() => {
    const menu = document.querySelector('peon-app')?.shadowRoot?.querySelector('iswc-session-menu');
    return {
      logged: !!menu?.hasAttribute('logged'),
      nombre: menu?.getAttribute('name') ?? '',
      subtitulo: menu?.getAttribute('subtitle') ?? '',
    };
  }, null);
}

/** La captura de un estado (para revisarla sin abrir el navegador). */
async function captura(nombre: string): Promise<void> {
  const dir = join(Deno.cwd(), 'tests', 'e2e', '.artifacts');
  mkdirSync(dir, { recursive: true });
  await s.page.screenshot({ path: join(dir, `${nombre}.png`), fullPage: true });
}

/** Los rótulos del menú lateral (las vistas visibles). */
function vistas(): Promise<string[]> {
  return s.page.evaluate(() => [...(document.querySelector('peon-app')?.shadowRoot?.querySelectorAll('.nav .item') ?? [])].map((b) => b.textContent?.trim() ?? ''), null);
}

export default definirPruebas([
  {
    nombre: 'sesión W-CAT-05 con sesión el menú de sesión muestra el estado logueado (nombre y rol)',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect }) {
      await exigirApi();
      await arrancar();
      await instalarProfundo();
      await entrar();
      await captura('10-menu-logueado');
      const m = await estadoMenu();
      expect('el menú de sesión está logueado', m.logged, String(m.logged));
      expect('el menú muestra el nombre del usuario', m.nombre === NOMBRE, m.nombre);
      expect('el menú muestra el rol', m.subtitulo.length > 0, m.subtitulo);
      expect('sin errores de consola', s.errores().length === 0, s.errores().join(' | '));
    },
  },
  {
    nombre: 'registro W-CAT-06 con sesión aparece «Registrar» y abre el formulario de nueva persona',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect }) {
      await exigirApi();
      await arrancar();
      await instalarProfundo();
      await entrar();
      const v = await vistas();
      expect('la vista «Registrar» está en el menú', v.includes('Registrar'), v.join('|'));
      await s.page.evaluate(() => {
        const boton = document.querySelector('peon-app')?.shadowRoot?.querySelector('.nav .item[data-vista="registro"]') as HTMLElement | null;
        boton?.click();
      }, null);
      await esperar(s.page, () => !!document.querySelector('peon-app')?.shadowRoot?.querySelector('peon-registro'), 15_000);
      const r = await s.page.evaluate(() => {
        const registro = document.querySelector('peon-app')?.shadowRoot?.querySelector('peon-registro');
        const sombra = registro?.shadowRoot;
        return {
          titulo: sombra?.querySelector('.formulario h2')?.textContent?.trim() ?? '',
          cedula: !!sombra?.querySelector('[data-campo="cedula"]'),
        };
      }, null);
      await captura('11-registro');
      expect('el formulario pide la cédula', r.cedula, String(r.cedula));
      expect('el formulario explica el paso 1', r.titulo.includes('Cédula'), r.titulo);
    },
  },
  {
    nombre: 'perfil W-CAT-07 «Mi perfil» muestra los datos del usuario que entró',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect }) {
      await exigirApi();
      await arrancar();
      await instalarProfundo();
      await entrar();
      // «Ajustes» del menú de sesión: el desplegable del kit, abierto por su disparador.
      await s.page.evaluate(() => {
        window.__peonClic?.('iswc-dropdown:not([hidden]) > iswc-button[slot="trigger"]');
      }, null);
      await esperar(s.page, () => !!window.__peonDeep?.('iswc-dropdown:not([hidden])[open]'), 15_000);
      await s.page.evaluate(() => {
        window.__peonClic?.('iswc-dropdown-item[value="ajustes"]');
      }, null);
      await esperar(s.page, () => !!document.querySelector('peon-app')?.shadowRoot?.querySelector('peon-ajustes'), 15_000);
      const p = await s.page.evaluate(() => {
        const ajustes = document.querySelector('peon-app')?.shadowRoot?.querySelector('peon-ajustes');
        const sombra = ajustes?.shadowRoot;
        return {
          datos: sombra?.querySelector('.datos')?.textContent ?? '',
          persona: sombra?.querySelector('iswc-person')?.getAttribute('nombre') ?? '',
        };
      }, null);
      await captura('12-perfil');
      expect('el perfil muestra la cédula del usuario', p.datos.includes(CEDULA), p.datos.replace(/\s+/g, ' ').trim());
      expect('el perfil muestra el nombre', p.persona === NOMBRE, p.persona);
    },
  },
  {
    nombre: 'móvil W-CAT-08 el cajón abre con el menú de sesión logueado y W-CAT-09 salir deja la app sin sesión',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect }) {
      await exigirApi();
      await arrancar();
      await instalarProfundo();
      await entrar();
      // Pantalla angosta: la app pasa a la barra inferior con el cajón («Menú»).
      await s.page.setViewportSize?.(420, 780);
      await esperar(s.page, () => !!document.querySelector('peon-app')?.shadowRoot?.querySelector('.barra'), 15_000);
      await s.page.evaluate(() => {
        const boton = document.querySelector('peon-app')?.shadowRoot?.querySelector('.barra [data-menu]') as HTMLElement | null;
        boton?.click();
      }, null);
      await esperar(s.page, () => !!document.querySelector('peon-app')?.shadowRoot?.querySelector('iswc-drawer'), 15_000);
      const cajon = await s.page.evaluate(() => {
        const drawer = document.querySelector('peon-app')?.shadowRoot?.querySelector('iswc-drawer');
        const menu = drawer?.querySelector('iswc-session-menu');
        return { abierto: drawer?.hasAttribute('open') ?? false, logged: !!menu?.hasAttribute('logged') };
      }, null);
      await captura('13-cajon-movil');
      expect('el cajón se abre', cajon.abierto, String(cajon.abierto));
      expect('el menú de sesión del cajón está logueado', cajon.logged, String(cajon.logged));
      // Salir: el desplegable del menú de sesión, su «Cerrar sesión».
      await s.page.evaluate(() => {
        window.__peonClic?.('iswc-dropdown:not([hidden]) > iswc-button[slot="trigger"]');
      }, null);
      await esperar(s.page, () => !!window.__peonDeep?.('iswc-dropdown:not([hidden])[open]'), 15_000);
      await s.page.evaluate(() => {
        window.__peonClic?.('iswc-dropdown-item[part="logout"]');
      }, null);
      await esperar(s.page, () => !localStorage.getItem('peon:token'), 20_000);
      const salida = await s.page.evaluate(() => {
        const menu = document.querySelector('peon-app')?.shadowRoot?.querySelector('iswc-session-menu');
        return { token: localStorage.getItem('peon:token'), logged: !!menu?.hasAttribute('logged') };
      }, null);
      await captura('14-tras-salir');
      expect('el token se borra al salir', salida.token === null, String(salida.token));
      expect('el menú de sesión vuelve al estado sin sesión', !salida.logged, String(salida.logged));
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
