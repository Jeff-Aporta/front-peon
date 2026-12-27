// @contexto PLAN-PASE-SOCKET.md §Contrato · agents/specs/WEBSOCKET.md
/**
 * El canal en vivo se abre con un PASE de un solo uso: la sesion NO viaja en la direccion.
 *
 * En el navegador de verdad (contra la API REAL de pruebas):
 *   · el `EventSource` y el `WebSocket` se abren con `?pase=` y nunca con `token=`: el token de sesion
 *     va solo en la cabecera del POST que pide el pase;
 *   · los avisos LLEGAN: el canal saluda («hola») y, cuando otra sesion registra a una persona, el
 *     cambio llega por el canal (`cambio`);
 *   · al CORTAR el canal, la app lo cierra y vuelve a abrirlo con un pase NUEVO, y los avisos SIGUEN
 *     llegando.
 *
 * La escritura que provoca el aviso (registrar a una persona) la hace el propio navegador con la sesion
 * del navegador: hace de «otra sesion», que es justo lo que el canal en vivo tiene que avisar.
 */
import { definirPruebas } from '@iswc/pruebas';
import { abrir, actuar, esperar, esperarEn } from '../../scripts/gate/e2e/harness.ts';
import type { Canales, FuenteEspiada, SocketEspiado } from './schemas.ts';
import './schemas.ts';

/** La API real de pruebas (la que levanta el runner). */
const API = (Deno.env.get('API_BASE') ?? 'http://127.0.0.1:8810/api').replace(/\/+$/, '');
/** La página que sirve el harness. */
const PAGE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
/** El administrador que siembra la API real. */
const CEDULA = Deno.env.get('E2E_CEDULA') ?? '1094955981';
const PASSWORD = Deno.env.get('E2E_CLAVE') ?? 'e2e-clave-1234';

let s: Awaited<ReturnType<typeof abrir>>;

/**
 * Espía de los canales en vivo: se instala ANTES de que cargue la app (con `addInitScript`, que corre en
 * cada navegación), así que ve los `EventSource` y los `WebSocket` que abre la app, con su direccion.
 *
 * También sabe «cortar» el canal: el navegador avisa con un evento `error` cuando la conexion se cae, y
 * eso es lo que hace la app cuando el canal se rompe (cerrarlo y abrir otro con un pase nuevo).
 */
async function espiarCanales(): Promise<void> {
  await s.page.addInitScript(() => {
    const tipos = ['hola', 'cambio', 'registro', 'puesto', 'notificacion', 'chat'];
    const fuentes: { url: string; eventos: Record<string, number>; errores: number }[] = [];
    const instancias: EventSource[] = [];
    const sockets: { url: string; mensajes: number }[] = [];
    const Original = window.EventSource;
    window.EventSource = class extends Original {
      constructor(url: string | URL, init?: EventSourceInit) {
        super(url, init);
        const f = { url: String(url), eventos: {} as Record<string, number>, errores: 0 };
        fuentes.push(f);
        instancias.push(this);
        for (const tipo of tipos) {
          this.addEventListener(tipo, () => {
            f.eventos[tipo] = (f.eventos[tipo] ?? 0) + 1;
          });
        }
        this.addEventListener('error', () => {
          f.errores += 1;
        });
      }
    };
    const OriginalSocket = window.WebSocket;
    window.WebSocket = class extends OriginalSocket {
      constructor(url: string | URL, protocolos?: string | string[]) {
        super(url, protocolos);
        const f = { url: String(url), mensajes: 0 };
        sockets.push(f);
        this.addEventListener('message', () => {
          f.mensajes += 1;
        });
      }
    };
    window.__peonCanales = { fuentes, sockets };
    // Cortar el canal: el navegador avisa con `error` cuando la conexion se cae.
    window.__peonCortar = () => {
      for (const es of instancias) es.dispatchEvent(new Event('error'));
      return instancias.length;
    };
  });
}

/** Los canales que la app tiene abiertos ahora mismo. */
async function canales(): Promise<Canales> {
  return await s.page.evaluate(() => window.__peonCanales ?? { fuentes: [], sockets: [] }, null);
}

/** Espera a que los canales cumplan la condición (la condición corre en el proceso de la prueba). */
async function esperarCanales(cond: (c: Canales) => boolean, ms = 30_000): Promise<Canales> {
  const fin = Date.now() + ms;
  let last: Canales = { fuentes: [], sockets: [] };
  while (Date.now() < fin) {
    last = await canales();
    if (cond(last)) return last;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`3x: no se cumplio la condicion en ${ms} ms`);
}

/** Corta el canal en vivo (como cuando se cae la conexion). */
async function cortarCanal(): Promise<number> {
  return await s.page.evaluate(() => window.__peonCortar?.() ?? 0, null);
}

/** El valor del pase de una direccion (`?pase=...`), o `null` si no lo tiene. */
function paseDe(url: string): string | null {
  const m = /[?&]pase=([^&]+)/.exec(url);
  return m?.[1] ? decodeURIComponent(m[1]) : null;
}

/** Arranca la app de cero, apuntando a la API de pruebas y sin sesion. */
const arrancar = async (): Promise<void> => {
  await s.page.evaluate((api: string) => {
    localStorage.setItem('peon:api', api);
    sessionStorage.setItem('peon:api-elegida', api);
    localStorage.removeItem('peon:token');
    localStorage.setItem('peon:vista', 'inicio');
  }, API);
  await s.page.goto(new URL('index.html', PAGE).href, { waitUntil: 'load' });
  await esperar(s.page, () => document.documentElement.hasAttribute('data-app-ready'), 60_000);
};

/** Entra por la UI (el desplegable del kit): cedula y clave. */
const entrar = async (): Promise<void> => {
  await actuar(s.page, { tipo: 'clic', selector: 'iswc-button.entrar-ancho' });
  await esperarEn(s.page, 'iswc-session-menu[open]');
  await actuar(s.page, { tipo: 'valor', selector: '#username', valor: CEDULA });
  await actuar(s.page, { tipo: 'valor', selector: '#password', valor: PASSWORD });
  await actuar(s.page, { tipo: 'clic', selector: '#btnSubmit' });
  await esperarEn(s.page, 'iswc-session-menu[logged]');
};

/**
 * Registra a una persona desde el navegador (hace de «otra sesion»): el API avisa a las sesiones abiertas
 * y ese aviso es lo que tiene que llegar por el canal en vivo.
 */
const registrarPersona = async (): Promise<boolean> => {
  const cedula = `9${Date.now().toString().slice(-7)}`;
  return await s.page.evaluate(async (datos: { api: string; cedula: string }) => {
    const token = localStorage.getItem('peon:token') ?? '';
    const r = await fetch(`${datos.api}/personas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ cedula: datos.cedula, nombres: 'Prueba', apellidos: 'EnVivo', consentimiento: true }),
    });
    await r.body?.cancel();
    return r.ok;
  }, { api: API, cedula });
};

export default definirPruebas([
  {
    nombre: 'pase W-PASE-01 el canal en vivo se abre con un pase y la sesion no viaja en la direccion',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect }) {
      await espiarCanales();
      await arrancar();
      await entrar();
      // El canal de eventos (SSE) abre y saluda: esta vivo.
      const c = await esperarCanales((x) => (x.fuentes[0]?.eventos['hola'] ?? 0) > 0, 40_000);
      const fuente = c.fuentes[0];
      if (!fuente) throw new Error('3x: no hay canal de eventos');
      expect('el canal de eventos se abre con un pase', paseDe(fuente.url) !== null, fuente.url);
      expect('la direccion no lleva la sesion', !/[?&](token|clave|key)=/.test(fuente.url), fuente.url);
      expect('el canal saluda (esta vivo)', (fuente.eventos['hola'] ?? 0) > 0, JSON.stringify(fuente.eventos));
      // El socket (WebSocket) tambien va con pase.
      const withSocket = await esperarCanales((x) => x.sockets.length > 0, 60_000);
      const socket = withSocket.sockets[0];
      if (!socket) throw new Error('3x: no hay socket');
      expect('el socket se abre con un pase', paseDe(socket.url) !== null, socket.url);
      expect('la direccion del socket no lleva la sesion', !/[?&](token|clave|key)=/.test(socket.url), socket.url);
    },
  },
  {
    nombre: 'pase W-PASE-02 los avisos llegan y siguen llegando tras cortar y volver la conexion',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect }) {
      await espiarCanales();
      await arrancar();
      await entrar();
      const c = await esperarCanales((x) => (x.fuentes[0]?.eventos['hola'] ?? 0) > 0, 40_000);
      const primera = c.fuentes[0];
      if (!primera) throw new Error('3x: no hay canal de eventos');
      const pase1 = paseDe(primera.url);
      // Un aviso real: otra sesion registra a una persona y el cambio tiene que llegar por el canal.
      const ok = await registrarPersona();
      expect('la otra sesion pudo registrar a la persona', ok, 'el registro no salio');
      await esperarCanales((x) => (x.fuentes[0]?.eventos['cambio'] ?? 0) > 0, 30_000);
      // Se corta el canal: la app lo cierra y lo vuelve a abrir con un pase NUEVO.
      const cortados = await cortarCanal();
      expect('el canal se corto', cortados > 0, String(cortados));
      const c2 = await esperarCanales((x) => x.fuentes.length > 1 && (x.fuentes[1]?.eventos['hola'] ?? 0) > 0, 60_000);
      const segunda = c2.fuentes[1];
      if (!segunda) throw new Error('3x: el canal no volvio');
      const pase2 = paseDe(segunda.url);
      expect('el canal vuelve con un pase nuevo', pase2 !== null && pase2 !== pase1, `${pase1} -> ${pase2}`);
      // Y los avisos siguen llegando.
      const ok2 = await registrarPersona();
      expect('la otra sesion pudo registrar a otra persona', ok2, 'el registro no salio');
      await esperarCanales((x) => (x.fuentes[1]?.eventos['cambio'] ?? 0) > 0, 30_000);
    },
  },
], {
  antes: async () => {
    s = await abrir('index.html', { api: API });
  },
  despues: async () => {
    await s?.cerrar();
  },
});
