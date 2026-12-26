// @contexto HANDOFF.md · api-peon/src/rutas/
/**
 * api.ts — cliente de `api-peon` y estado de la sesión (patrón de front-cocontable/core/api.ts).
 *
 *   Base del API con cambio automático de contexto (local → en línea):
 *     · en localhost: primero la API local `http://localhost:8098/api`; si no responde, la en línea.
 *     · en github.io u otro host: primero la en línea; luego `./api` relativa (nginx del VPS sirve `/peon/api/`).
 *   La en línea es `localStorage['peon:api']` si existe (pruebas) o `API_PUBLICA` (core/config.ts; vacía hasta que la
 *   API tenga dominio con TLS: mientras tanto esa candidata simplemente no está). UNA API FORZADA MANDA: si
 *   `localStorage['peon:api']` está, esa es la primera y no se busca la que publica el VPS (el túnel), para que
 *   las pruebas y la depuración hablen con el API que se quiere y no con el de producción.
 *   Se prueba `OPTIONS {base}/info` (preflight de CORS, sin lógica) a todas a la vez con 1,5 s de límite y se usa la
 *   primera, en orden de preferencia, que responda; la elegida se recuerda en
 *   `sessionStorage['peon:api-elegida']` y se vuelve a elegir si una llamada falla por red (salvo que la que se
 *   cayó sea la API FORZADA: esa manda y no se cambia, W-GATE-07).
 *   Token en `localStorage['peon:token']` y cabecera `Authorization: Bearer <token>` en cada llamada.
 *   La app escucha el evento de ventana `peon:sesion` para repintarse cuando cambia la sesión.
 */
import { UsuarioSchema, ZDefModuloSchema } from '../consts/schemas.js';
import type { Usuario, DefModulo } from '../consts/schemas.js';
import { API_PUBLICA } from "./config.js";
import { moduloDe, MODULO_APP } from "./controllers.js";

import { ZPaseSchema } from './schemas.js';
import type { ClienteApp } from './schemas.js';

const CLAVE_TOKEN = "peon:token";

function leer(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}

function escribir(k: string, v: string | null): void {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch { /* almacenamiento bloqueado */ }
}

const CLAVE_ELEGIDA = "peon:api-elegida";
/** Base del API en uso, a la vista de las páginas sueltas del mismo origen (la ventana de captura asistida). */
export const CLAVE_BASE = "peon:api-base";
const LIMITE_PRUEBA_MS = 1500;
export const SIN_SERVIDOR =
  "No pudimos conectar con el servidor local ni con el en línea. Inténtalo de nuevo en un momento.";
/** El API elegido (el forzado) no respondió: no se cambia de servidor, se avisa. */
export const NO_RESPONSE =
  "El servidor que elegiste no respondió. Inténtalo de nuevo en un momento.";

function leerSesion(k: string): string | null {
  try {
    return sessionStorage.getItem(k);
  } catch {
    return null;
  }
}

function escribirSesion(k: string, v: string | null): void {
  try {
    if (v === null) sessionStorage.removeItem(k);
    else sessionStorage.setItem(k, v);
  } catch { /* almacenamiento bloqueado */ }
}

const sinBarra = (u: string): string => u.replace(/\/$/, "");
const esLocalhost = (): boolean =>
  ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);

/** La API local de desarrollo. */
export function apiLocal(): string {
  return `http://${
    location.hostname === "[::1]" ? "localhost" : location.hostname
  }:8098/api`;
}

/** La API forzada a mano (`localStorage['peon:api']`): es la que se quiere probar (pruebas, depuración). */
function apiForzada(): string {
  return sinBarra(leer("peon:api") || "");
}

/** La API en línea: la forzada para pruebas o la publicada. Vacía si aún no hay ninguna. */
function apiEnLinea(): string {
  return sinBarra(leer("peon:api") || API_PUBLICA || "");
}

/**
 * La dirección pública de la API que publica el VPS en `api-public.json` (en la raíz del front). Así, cuando el
 * túnel del VPS cambia de nombre (el túnel rápido de Cloudflare da un nombre distinto en cada arranque), la app
 * lo encuentra sola, sin que haya que recompilar ni tocar nada a mano.
 *
 * El archivo lo escribe el VPS al arrancar el túnel (ver `api-peon/deploy/tunel-api.sh`). Si no está o no se puede
 * leer, se sigue con las candidatas de siempre: no es un requisito, es una comodidad.
 */
const CLAVE_PUBLICADA = "peon:api-publicada";
let publicada: string | null = null;

async function apiPublicada(): Promise<string | null> {
  if (publicada !== null) return publicada || null;
  // Se recuerda un rato: si el VPS cambia la direccion, no se nota hasta que la anterior deja de responder.
  const guardada = leer(CLAVE_PUBLICADA);
  if (guardada) {
    const t = Number(leer("peon:api-publicada-en") ?? 0);
    if (Date.now() - t < 30 * 60_000) {
      publicada = guardada;
      return guardada;
    }
  }
  try {
    // La cache del CDN de GitHub Pages se salta con una marca de tiempo.
    const r = await fetch("api-public.json?t=" + Date.now(), {
      cache: "no-store",
    });
    if (!r.ok) throw new Error("no hay archivo");
    const d = (await r.json()) as { api?: string };
    const url = typeof d.api === "string" ? sinBarra(d.api) : "";
    if (!url) throw new Error("vacio");
    publicada = url;
    escribir(CLAVE_PUBLICADA, url);
    escribir("peon:api-publicada-en", String(Date.now()));
  } catch {
    publicada = "";
  }
  return publicada || null;
}

/** Servidores a probar, en orden: la forzada (si la hay) manda; si no, en localhost el local y en otros hosts la en línea. */
export function candidatas(): string[] {
  const forzada = apiForzada();
  const relativa = sinBarra(
    new URL("api", location.href.replace(/[^/]*$/, "")).href,
  );
  const lista = esLocalhost()
    ? [apiLocal(), apiEnLinea()]
    : [apiEnLinea(), relativa];
  const candidatas0 = [...new Set(lista.filter(Boolean))];
  // La API forzada a mano MANDA: es la que se quiere probar. Sin esto, el túnel publicado (el que escribe el
  // VPS en `api-public.json`) se cuelga por delante y la app habla con la API de producción en vez de la forzada.
  if (!forzada) return candidatas0;
  return [forzada, ...candidatas0.filter((c) => c !== forzada)];
}

/** Candidatas de la API, incluyendo la dirección que publica el VPS (si está). */
async function candidatasConPublicada(): Promise<string[]> {
  const lista = candidatas();
  // Con una API forzada no se busca la publicada: la forzada es la que manda.
  if (apiForzada()) return lista;
  const p = await apiPublicada();
  return p ? [p, ...lista.filter((c) => c !== p)] : lista;
}

let elegida: string | null = leerSesion(CLAVE_ELEGIDA);
if (elegida && !candidatas().includes(elegida)) elegida = null;
let eligiendo: Promise<string | null> | null = null;

/**
 * Publica la base del API en uso para las páginas sueltas del mismo origen (la ventana de captura asistida).
 * `localStorage` sí se comparte entre ventanas del mismo origen; `sessionStorage` no, si la ventana se abrió desde
 * otra página.
 */
function publicarBase(): void {
  if (elegida) escribir(CLAVE_BASE, elegida);
}
publicarBase();

async function responde(base: string): Promise<boolean> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), LIMITE_PRUEBA_MS);
  try {
    // OPTIONS: el router de DER lo responde con el preflight de CORS sin ejecutar nada (ni base ni lógica): es la
    // petición más barata para saber si el servidor está vivo. Cualquier 2xx cuenta.
    const r = await fetch(`${base}/info`, {
      method: "OPTIONS",
      signal: ctl.signal,
      cache: "no-store",
    });
    return r.status >= 200 && r.status < 300;
  } catch {
    return false;
  } finally {
    clearTimeout(t);
  }
}

/**
 * Elige el servidor: la primera candidata que responda a `GET /info`. Con `otraVez` descarta la recordada y vuelve a
 * probar todas (tras un fallo de red o desde «Reintentar conexión»). Las llamadas simultáneas comparten la prueba.
 */
export function elegirServidor(otraVez = false): Promise<string | null> {
  if (elegida && !otraVez) return Promise.resolve(elegida);
  eligiendo ??= (async () => {
    const antes = elegida;
    // Todas las candidatas se prueban A LA VEZ (el cambio tarda como mucho el límite, no la suma); gana la primera
    // en el orden de preferencia que respondió.
    const lista = await candidatasConPublicada();
    const vivas = await Promise.all(lista.map((c) => responde(c)));
    const nueva = lista.find((_, i) => vivas[i]) ?? null;
    elegida = nueva;
    escribirSesion(CLAVE_ELEGIDA, nueva);
    // La ventanita de la captura asistida (captura.html) es una página suelta que no puede importar este módulo:
    // se queda con la API que la app está usando, que es la que contestará. Se guarda en localStorage porque
    // localStorage sí se comparte entre pestañas y ventanas del mismo origen (sessionStorage no, si la ventana se
    // abrió desde otra página).
    if (nueva) escribir(CLAVE_BASE, nueva);
    publicarBase();
    if (nueva !== antes) {
      window.dispatchEvent(
        new CustomEvent("peon:servidor", { detail: servidor() }),
      );
    }
    return nueva;
  })().finally(() => {
    eligiendo = null;
  });
  return eligiendo;
}

/** Base del API en uso (síncrona): la elegida o, mientras no se haya probado, la primera candidata. */
export function baseApi(): string {
  return elegida ?? candidatas()[0] ?? "";
}

/** A qué servidor está conectada la app, para mostrarlo en Ajustes. */
export function servidor(): {
  base: string | null;
  tipo: "local" | "en-linea" | null;
  nombre: string;
} {
  if (!elegida) return { base: null, tipo: null, nombre: "Sin conexión" };
  const local = esLocalhost() && elegida === apiLocal();
  return {
    base: elegida,
    tipo: local ? "local" : "en-linea",
    nombre: local ? "Local" : "En línea",
  };
}

export class ErrorApi extends Error {
  constructor(readonly status: number, mensaje: string) {
    super(mensaje);
  }
}

export const sesion = {
  token: leer(CLAVE_TOKEN),
  usuario: null as Usuario | null,
  get activa(): boolean {
    return !!this.usuario;
  },
};

function avisarSesion(): void {
  window.dispatchEvent(new CustomEvent("peon:sesion"));
}

/**
 * Respaldo de lo PÚBLICO sin servidor: cada respuesta buena de `GET noticias…` / `GET info` se guarda en el navegador;
 * si ni el servidor local ni el en línea responden, se devuelve la última copia (las noticias y páginas siguen
 * visibles). Lo protegido nunca se guarda.
 */
const RESPALDO = "peon:respaldo:";
const esPublica = (metodo: string, ruta: string): boolean =>
  metodo === "GET" && /^(noticias|info)(\?|\/|$)/.test(ruta) &&
  !ruta.includes("todas=1");

function guardarRespaldo(ruta: string, datos: unknown): void {
  try {
    localStorage.setItem(RESPALDO + ruta, JSON.stringify(datos));
  } catch { /* lleno o bloqueado: sin respaldo */ }
}

function leerRespaldo<T>(ruta: string): T | undefined {
  const t = leer(RESPALDO + ruta);
  if (!t) return undefined;
  try {
    return JSON.parse(t) as T;
  } catch {
    return undefined;
  }
}

export async function api<T = unknown>(
  metodo: string,
  ruta: string,
  cuerpo?: unknown,
): Promise<T> {
  try {
    const datos = await apiDirecta<T>(metodo, ruta, cuerpo);
    if (esPublica(metodo, ruta)) guardarRespaldo(ruta, datos);
    return datos;
  } catch (e) {
    if (e instanceof ErrorApi && e.status === 0 && esPublica(metodo, ruta)) {
      const copia = leerRespaldo<T>(ruta);
      if (copia !== undefined) return copia;
    }
    throw e;
  }
}

/** El cliente del módulo de la app por API (el que sirve el propio API: no hay copia local del cliente de DER). */
const clientes = new Map<string, ClienteApp>();

/** El cliente del API indicado, con el token de sesión al día. */
async function clientePara(base: string): Promise<ClienteApp> {
  const ya = clientes.get(base);
  if (ya) {
    ya.cliente.setToken(sesion.token);
    return ya;
  }
  const mod = await moduloDe(base, MODULO_APP);
  const cliente = mod.crear({ baseUrl: base, token: sesion.token });
  const app: ClienteApp = { cliente, def: ZDefModuloSchema.parse(mod.definicion) };
  clientes.set(base, app);
  return app;
}

/** Las llaves de los `{param}` de un camino del módulo, si el camino encaja (o `null` si no). */
function llavesDe(patron: string, camino: string): Record<string, string> | null {
  const partes = patron.split("/");
  const reales = camino.split("/");
  if (partes.length !== reales.length) return null;
  const llaves: Record<string, string> = {};
  for (let i = 0; i < partes.length; i++) {
    const p = partes[i] ?? "";
    const r = reales[i] ?? "";
    if (p.startsWith("{") && p.endsWith("}")) {
      llaves[p.slice(1, -1)] = decodeURIComponent(r);
      continue;
    }
    if (p !== r) return null;
  }
  return llaves;
}

/** La ruta del módulo que sirve el API para un método y un camino, con las llaves de sus parámetros. */
function rutaDelModulo(def: DefModulo, metodo: string, camino: string): { clave: string; llaves: Record<string, string> } | null {
  for (const [clave, ruta] of Object.entries(def.irregularPaths ?? {})) {
    if (ruta.method !== metodo) continue;
    const llaves = llavesDe(ruta.path, camino);
    if (llaves) return { clave, llaves };
  }
  return null;
}

/** El estado de un error del cliente de controllers (`null` si no lo tiene: es un fallo de red). */
function estadoDe(e: unknown): number | null {
  if (typeof e !== "object" || e === null) return null;
  const s = (e as { status?: unknown }).status;
  if (typeof s === "number") return s;
  if (e instanceof Error && e.name === "ValidationError") return 404;
  return null;
}

async function apiDirecta<T>(
  metodo: string,
  ruta: string,
  cuerpo?: unknown,
): Promise<T> {
  const [camino, consulta] = ruta.split("?");
  const caminoRuta = camino ?? ruta;
  const pedir = async (base: string): Promise<T> => {
    const { cliente, def } = await clientePara(base);
    const encontrada = rutaDelModulo(def, metodo, caminoRuta);
    if (!encontrada) throw new ErrorApi(0, `El API no publica la ruta ${metodo} ${ruta}`);
    // En un GET, el cuerpo es la consulta (así la manda el cliente de controllers); en el resto, el cuerpo es el dato.
    const datos = metodo === "GET" ? (consulta ? Object.fromEntries(new URLSearchParams(consulta)) : cuerpo) : cuerpo;
    return cliente.call<T>(encontrada.clave, datos, encontrada.llaves);
  };
  let base = await elegirServidor();
  if (!base) throw new ErrorApi(0, SIN_SERVIDOR);
  try {
    const respuesta = await pedir(base);
    return respuesta;
  } catch (e) {
    if (e instanceof ErrorApi) throw e;
    const estado = estadoDe(e);
    if (estado !== null) {
      if (estado === 401 && ruta !== "sesion") cerrarLocal();
      throw new ErrorApi(estado, e instanceof Error ? e.message : String(e));
    }
    // Falló por red: el servidor elegido se cayó. Se vuelve a elegir (local → en línea) y se reintenta una vez.
    // PERO si el que se cayó es la API FORZADA, NO se cambia de servidor: la forzada MANDA (W-GATE-07).
    // (El API de desarrollo no conoce esta sesión: su 401 cerraría la sesión del usuario, y en las
    // pruebas cerraría la de la prueba — el resto del archivo se quedaría sin sesión.)
    if (apiForzada() && base === apiForzada()) throw new ErrorApi(0, NO_RESPONSE);
    base = await elegirServidor(true);
    if (!base) throw new ErrorApi(0, SIN_SERVIDOR);
    try {
      const respuesta = await pedir(base);
      return respuesta;
    } catch (e2) {
      if (e2 instanceof ErrorApi) throw e2;
      const estado2 = estadoDe(e2);
      if (estado2 !== null) {
        if (estado2 === 401 && ruta !== "sesion") cerrarLocal();
        throw new ErrorApi(estado2, e2 instanceof Error ? e2.message : String(e2));
      }
      throw new ErrorApi(0, SIN_SERVIDOR);
    }
  }
}

function fijarUsuario(u: unknown): Usuario | null {
  const p = UsuarioSchema.safeParse(u);
  sesion.usuario = p.success ? p.data : null;
  return sesion.usuario;
}

function cerrarLocal(): void {
  const habia = !!sesion.usuario || !!sesion.token;
  sesion.token = null;
  sesion.usuario = null;
  escribir(CLAVE_TOKEN, null);
  if (habia) avisarSesion();
}

/** Recupera la sesión guardada (al arrancar). */
export async function cargarSesion(): Promise<Usuario | null> {
  if (!sesion.token) return null;
  try {
    const r = await api<{ usuario: unknown }>("GET", "sesion");
    return fijarUsuario(r.usuario);
  } catch {
    cerrarLocal();
    return null;
  }
}

export async function entrar(
  cedula: string,
  clave: string,
): Promise<Usuario | null> {
  const r = await api<{ token: string; usuario: unknown }>("POST", "sesion", {
    cedula,
    clave,
  });
  sesion.token = r.token;
  escribir(CLAVE_TOKEN, r.token);
  const u = fijarUsuario(r.usuario);
  avisarSesion();
  return u;
}

export async function cambiarClave(
  actual: string,
  nueva: string,
): Promise<void> {
  const r = await api<{ usuario: unknown }>("PUT", "sesion/clave", {
    actual,
    nueva,
  });
  fijarUsuario(r.usuario);
  avisarSesion();
}

export async function salir(): Promise<void> {
  try {
    await api("DELETE", "sesion");
  } catch { /* la sesión local se cierra igual */ }
  cerrarLocal();
}

/**
 * Usuario con sesión COMPLETA (ya cambió la clave temporal). La app es abierta: con `null` se ve solo lo público,
 * y con la clave temporal también (el backend responde 403 a lo demás hasta que la cambie).
 */
export function usuarioActivo(): Usuario | null {
  return sesion.usuario && !sesion.usuario.claveTemporal
    ? sesion.usuario
    : null;
}

/** ¿El usuario tiene este interruptor? (el backend manda: esto solo oculta lo que no podría usar). */
export function puede(permiso: string): boolean {
  return usuarioActivo()?.permisos[permiso] === true;
}

/* ── Tiempo real: UNA conexión SSE compartida (`GET /api/eventos`) para toda la app ── */

let fuente: EventSource | null = null;
let tokenFuente: string | null = null;
let baseFuente: string | null = null;
let intentos = 0;
let reintentando: ReturnType<typeof setTimeout> | undefined;
let abriendo = false;
const oyentes = new Map<string, Set<(datos: unknown) => void>>();
const enganchados = new WeakMap<EventSource, Set<string>>();

/**
 * El pase de un solo uso con el que se abre el canal en vivo.
 *
 * Ni `EventSource` ni `WebSocket` pueden mandar cabeceras, y una credencial en la direccion acaba en los registros
 * del proxy y en el historial del navegador: por eso la sesion no viaja en ella. El pase se pide por HTTP con la
 * sesion en la cabecera y vale una vez y unos segundos; si no se puede pedir, se devuelve `null` (quien llama
 * reintenta).
 */
export async function pedirPase(base: string): Promise<string | null> {
  const token = sesion.token;
  if (!token) return null;
  try {
    const r = await fetch(`${base}/ws/pase`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!r.ok) return null;
    const p = ZPaseSchema.safeParse(await r.json());
    return p.success ? p.data.pase : null;
  } catch {
    return null;
  }
}

function engancharTipo(tipo: string): void {
  if (!fuente) return;
  const ya = enganchados.get(fuente) ?? new Set<string>();
  if (ya.has(tipo)) return;
  ya.add(tipo);
  enganchados.set(fuente, ya);
  fuente.addEventListener(
    tipo,
    ((e: MessageEvent) => {
      let datos: unknown = null;
      try {
        datos = JSON.parse(String(e.data));
      } catch { /* evento ilegible */ }
      for (const fn of oyentes.get(tipo) ?? []) fn(datos);
    }) as EventListener,
  );
}

/** Cierra el canal en vivo y deja la cuenta de reintentos a cero. */
function closeSource(): void {
  if (reintentando) clearTimeout(reintentando);
  reintentando = undefined;
  intentos = 0;
  abriendo = false;
  fuente?.close();
  fuente = null;
  tokenFuente = null;
  baseFuente = null;
}

/** Vuelve a pedir el canal con la espera creciente (si el servidor no esta, no se le martillea). */
function reintentar(): void {
  if (reintentando) return;
  intentos++;
  const espera = Math.min(30000, 500 * 2 ** Math.min(intentos, 6));
  reintentando = setTimeout(() => {
    reintentando = undefined;
    void openChannel();
  }, espera);
}

/**
 * Abre el canal en vivo con un pase NUEVO (el anterior era de un solo uso).
 *
 * `EventSource` reconecta solo con la MISMA direccion, y un pase ya gastado no vale: por eso, cuando el canal falla,
 * se cierra y se abre otro con un pase nuevo.
 */
async function openChannel(): Promise<void> {
  if (abriendo) return;
  const token = sesion.token;
  if (!token) return;
  abriendo = true;
  try {
    // Se espera a que el servidor este elegido: si no, la conexion se abriria contra la direccion relativa
    // («./api» en la pagina publicada), que no es el API y se queda en un 404.
    const base = await elegirServidor();
    if (!base) {
      // Ningun servidor responde: se reintenta con la espera creciente (no se abre un canal roto).
      reintentar();
      return;
    }
    if (token !== sesion.token) return;
    if (fuente && tokenFuente === token && baseFuente === base) return;
    const pase = await pedirPase(base);
    if (!pase) {
      reintentar();
      return;
    }
    if (token !== sesion.token) return;
    fuente?.close();
    fuente = null;
    tokenFuente = token;
    baseFuente = base;
    const s = new EventSource(`${base}/eventos?pase=${encodeURIComponent(pase)}`);
    fuente = s;
    s.addEventListener("open", () => {
      intentos = 0;
    });
    // Si el canal se cae, se cierra (su reconexión automática usaría el pase gastado) y se abre otro con un pase nuevo.
    s.addEventListener("error", () => {
      void elegirServidor(true);
      if (fuente === s) {
        fuente = null;
        tokenFuente = null;
        baseFuente = null;
      }
      s.close();
      reintentar();
    });
    for (const tipo of oyentes.keys()) engancharTipo(tipo);
  } finally {
    abriendo = false;
  }
}

function conectar(): void {
  if (!sesion.token) return;
  void openChannel();
}

/** Escucha un tipo de evento en vivo (`registro`, `cambio`, `chat`…). Devuelve la función para soltarlo. */
export function escuchar(
  tipo: string,
  fn: (datos: unknown) => void,
): () => void {
  const set = oyentes.get(tipo) ?? new Set();
  set.add(fn);
  oyentes.set(tipo, set);
  conectar();
  engancharTipo(tipo);
  return () => set.delete(fn);
}

// Si cambia el servidor (p. ej. se cayó el local y pasó al en línea), la conexión en vivo se rehace contra el nuevo.
window.addEventListener("peon:servidor", () => conectar());

window.addEventListener("peon:sesion", () => {
  if (sesion.token) return conectar();
  closeSource();
});
