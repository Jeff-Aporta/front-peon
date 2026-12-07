// @contexto HANDOFF.md · api-peon/src/ws.ts
/**
 * ws.ts — el canal en vivo de la app: un WebSocket con el servidor, con el contrato de la APP
 * (el mismo que usa el servidor: `api-peon/src/ws.ts`).
 *
 * Por el socket solo pasan avisos (cambios, notificaciones, el puesto que se acaba de encontrar) y consultas de
 * SOLO LECTURA. Nada que mute datos: eso va por HTTP, con su token y su proteccion.
 *
 * El socket se autentica con el mismo token de sesion que la API (JWT HS256). Si el servidor no acepta el
 * upgrade, la app sigue con el SSE (`api.ts`), que hace lo mismo: el tiempo real nunca se queda cojo.
 *
 * El cliente es de la app: el front no vendoriza el de DER (lo que consume de DER son los controllers que sirve su
 * API, por `GET /api/public-controllers`; ver `core/controllers.ts`).
 */
import { ZAvisoSchema } from "../consts/schemas/ws.schemas.js";
import { elegirServidor, sesion } from "./api.js";

/** El cliente del socket: los avisos que oyen, y si está conectado. */
export type ClienteSocket = {
  alRecibir(tipo: string, fn: (datos: Record<string, unknown>) => void): () => void;
  pedir(datos: Record<string, unknown>): void;
  cerrar(): void;
  readonly conectado: boolean;
};

/** Lo que el cliente necesita para conectar. */
type OpcionesCliente = {
  /** La URL del socket (`ws://` o `wss://`). */
  url: string;
  /** Token de sesion: va en la query porque el navegador no puede mandar cabeceras en un WebSocket. */
  token: string;
  /** Se llama cuando el socket se abre. */
  alAbrir?: (() => void) | undefined;
  /** Se llama cuando se pierde la conexion. */
  alCerrar?: (() => void) | undefined;
};

let cliente: ClienteSocket | null = null;
let tokenCliente: string | null = null;
const oyentes = new Map<string, Set<(datos: Record<string, unknown>) => void>>();

/** Convierte la base del API (`https://x/api`) en la URL del socket (`wss://x/api/ws`). */
function urlSocket(base: string): string {
  const url = new URL(base);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  const ruta = url.pathname.replace(/\/$/, "");
  url.pathname = `${ruta}/ws`;
  url.search = "";
  return url.toString();
}

/** Conecta (y reconecta) al socket del servidor: el token va en la query. */
function crearCliente(opciones: OpcionesCliente): ClienteSocket {
  const oyentesLocal = new Map<string, Set<(datos: Record<string, unknown>) => void>>();
  let socket: WebSocket | null = null;
  let cerrado = false;
  let intentos = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const avisa = (tipo: string, datos: Record<string, unknown>): void => {
    for (const fn of oyentesLocal.get(tipo) ?? []) {
      try {
        fn(datos);
      } catch { /* un oyente que falla no tumba los demas */ }
    }
  };

  const reintentar = (): void => {
    if (cerrado || timer) return;
    intentos++;
    // Espera creciente hasta 30 s: si el servidor no esta, no se le martillea.
    const espera = Math.min(30000, 500 * 2 ** Math.min(intentos, 6));
    timer = setTimeout(() => {
      timer = undefined;
      conectar();
    }, espera);
  };

  const conectar = (): void => {
    if (cerrado) return;
    const url = `${opciones.url}${opciones.url.includes("?") ? "&" : "?"}token=${encodeURIComponent(opciones.token)}`;
    try {
      socket = new WebSocket(url);
    } catch {
      reintentar();
      return;
    }
    socket.onopen = () => {
      intentos = 0;
      opciones.alAbrir?.();
    };
    socket.onmessage = (e) => {
      let crudo: unknown;
      try {
        crudo = JSON.parse(String(e.data ?? ""));
      } catch {
        return;
      }
      const aviso = ZAvisoSchema.safeParse(crudo);
      if (!aviso.success) return;
      const datos = aviso.data.datos ?? {};
      avisa(aviso.data.tipo, datos);
      if (aviso.data.tipo === "hola") avisa("*", datos);
    };
    socket.onclose = () => {
      socket = null;
      opciones.alCerrar?.();
      reintentar();
    };
    socket.onerror = () => {
      try {
        socket?.close();
      } catch { /* ya estaba cerrado */ }
    };
  };

  conectar();

  return {
    alRecibir(tipo, fn) {
      const set = oyentesLocal.get(tipo) ?? new Set();
      set.add(fn);
      oyentesLocal.set(tipo, set);
      return () => set.delete(fn);
    },
    pedir(datos) {
      if (socket && socket.readyState === WebSocket.OPEN) {
        try {
          socket.send(JSON.stringify(datos));
        } catch { /* se reconecta solo */ }
      }
    },
    cerrar() {
      cerrado = true;
      if (timer) clearTimeout(timer);
      timer = undefined;
      try {
        socket?.close();
      } catch { /* ya estaba cerrado */ }
      socket = null;
    },
    get conectado() {
      return socket?.readyState === WebSocket.OPEN;
    },
  };
}

/** Conecta el socket (una sola vez; si cambia el servidor, se rehace). */
function conectar(): void {
  const token = sesion.token;
  if (!token) {
    cliente?.cerrar();
    cliente = null;
    tokenCliente = null;
    return;
  }
  if (cliente && tokenCliente === token) return;
  cliente?.cerrar();
  cliente = null;
  tokenCliente = token;
  void (async () => {
    const base = await elegirServidor();
    if (!base || token !== sesion.token) return;
    const c = crearCliente({
      url: urlSocket(base),
      token,
      alCerrar: () => {
        // Si se cae, el SSE (api.ts) sigue avisando de los cambios: el tiempo real no se queda mudo.
      },
    });
    cliente = c;
    for (const [tipo, set] of oyentes) {
      for (const fn of set) c.alRecibir(tipo, fn);
    }
  })();
}

/**
 * Escucha un tipo de aviso en vivo («cambio», «notificacion», «puesto»…). Devuelve la funcion para soltarlo.
 * La conexion se hace sola la primera vez.
 */
export function escucharEnVivo(
  tipo: string,
  fn: (datos: Record<string, unknown>) => void,
): () => void {
  const set = oyentes.get(tipo) ?? new Set();
  set.add(fn);
  oyentes.set(tipo, set);
  conectar();
  cliente?.alRecibir(tipo, fn);
  return () => {
    set.delete(fn);
    cliente?.alRecibir(tipo, fn);
  };
}

/** Pide una consulta de SOLO LECTURA por el socket (la responde el servidor por el mismo socket). */
export function consultarEnVivo(datos: Record<string, unknown>): void {
  conectar();
  cliente?.pedir({ ...datos, id: `q${Date.now().toString(36)}`, ts: new Date().toISOString() });
}

/** Si el socket esta conectado. */
export function conectadoEnVivo(): boolean {
  return cliente?.conectado === true;
}

// Si cambia la sesion (o el servidor), el socket se rehace.
window.addEventListener("peon:sesion", () => conectar());
window.addEventListener("peon:servidor", () => {
  cliente?.cerrar();
  cliente = null;
  tokenCliente = null;
  conectar();
});
