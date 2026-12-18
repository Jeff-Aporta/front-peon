<<<<<<<< HEAD:src/js/components/peon/peon-asistente.ts
// @contexto specs/foundation/30-asistente-y-plugin.md · D:/VPS/specs/ecosistema-plugins-crm.md (F5)
/**
 * <peon-asistente> — el chat con el asistente de la campaña, sobre los componentes `crm-chat-*` del CRM.
 *
 * FASE F5 DEL PLAN DE PLUGINS: peon deja su chat propio. La superficie de la conversación (cabecera,
 * burbujas y compositor) la pone el CRM, cargado como PLUGIN del loader de iswc-base (`core/plugin-crm.ts`:
 * repo `Jeff-Aporta/crm`, SHA fijo, prefijo `crm-`, sin rutas locales). El modo `cliente` del CRM es
 * justo el modo «una app monta la pieza suelta»: entra por `props.mensajes` y sale por eventos
 * (`crm-chat-enviar`, `crm-chat-nota-grabada`, `crm-chat-citar`).
 *
 * LO QUE SIGUE SIENDO DE PEON (el comportamiento del asistente): el hilo y su lista, la búsqueda, la barra
 * de herramientas según el contexto, el panel del «Puesto» de la Registraduría, la cita de la noticia, el
 * envío al VPS por la API de peon, las respuestas en vivo (SSE), el Markdown, los widgets de «grilling» y
 * las acciones de noticia («Guardar como noticia», «Aplicar a la noticia»).
 *
 * DEGRADACIÓN: el repo del CRM es privado y hoy no hay un origen público que sirva su `dist/cdn/`, así que
 * el plugin puede no llegar. Si no llega, el chat se pinta con la superficie PROPIA (la misma de siempre:
 * Markdown, widgets y acciones) y el asistente sigue funcionando igual. Cuando el CRM publique su
 * `dist/cdn/` en un origen accesible, la misma pieza aparece sin tocar el código del host.
 *
 * «REPORTAR UN ERROR»: el botón de la cabecera (y la acción de cada respuesta del asistente) manda el
 * problema al plugin `errores` de DER por la API de peon (`core/errores.ts`). Con sesión (JWT) no hay
 * cooldown: el límite de 5 por minuto es solo de los reportes anónimos.
 */
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import css from 'iswc:css';
import { Componente, avisar, html } from '../../base/componente.js';
import type { PeonAsistenteProps } from '../../consts/schemas.js';
import { ChatSchema, EnvioChatCrmSchema, EnvioChatSchema, HiloSchema, LineaSchema } from '../../consts/schemas.js';
import type { Adjunto, Hilo, Linea, MensajeCrm, Pendiente, Widget } from '../../consts/schemas.js';
import type { ContextoChat } from '../../consts/schemas.js';
import { api, baseApi, escuchar, puede, sesion } from '../../core/api.js';
import { HERRAMIENTAS_CHAT, fecha } from '../../core/catalogos.js';
import { URL_REGISTRADURIA } from '../../core/config.js';
import { reportarError } from '../../core/errores.js';
import { pintarMd, tituloDe } from '../../core/md.js';
import { cargarPluginChat } from '../../core/plugin-crm.js';
import { leerPuesto, textoDeImagen } from '../../core/puesto-texto.js';
import { abrirNoticia, textoError } from '../../core/ui.js';
import { Dictado, escucharVoz } from '../../core/voz.js';

type Grabadora = HTMLElement & { start(): Promise<void>; stop(): void };
type Campo = HTMLElement & { value?: string };
type Dialogo = HTMLElement & { open?: boolean };

const MAX_ADJUNTOS = 4;
const MAX_BYTES = 8 * 1024 * 1024;
const PUEDE_GRABAR = typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

const peso = (n: number): string => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
const reloj = (n: number): string => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;

/** Hilo de un contexto: noticia → «noticia:<id>», pantalla → «pagina:<slug>», sin contexto → «general». */
export function hiloDe(c: { tipo?: string; id?: string | number | null; titulo?: string | null; pantalla?: string | null } | null): { clave: string; titulo: string } {
  if (c?.tipo === 'noticia' && c.id) return { clave: `noticia:${c.id}`, titulo: c.titulo ? `Noticia: ${c.titulo}` : `Noticia ${c.id}` };
  if (c?.pantalla) return { clave: `pagina:${c.pantalla.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`, titulo: c.pantalla };
  return { clave: 'general', titulo: 'Asistente' };
}

function aDataUrl(b: Blob): Promise<string> {
  return new Promise((ok, mal) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => mal(new Error('No se pudo leer el archivo'));
    r.readAsDataURL(b);
  });
}

/** Baja un adjunto con la sesión (cabecera Bearer, nunca el token en la URL). */
async function blobAdjunto(a: Adjunto): Promise<Blob> {
  const r = await fetch(`${baseApi()}/chat/adjuntos/${a.id}`, { headers: { authorization: `Bearer ${sesion.token ?? ''}` } });
  if (!r.ok) throw new Error('No se pudo abrir el archivo');
  return await r.blob();
}

async function descargar(a: Adjunto): Promise<void> {
  try {
    const url = URL.createObjectURL(await blobAdjunto(a));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = a.nombre;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  } catch (e) {
    avisar(textoError(e), 'danger');
  }
}

class PeonAsistente extends Componente<PeonAsistenteProps> {
  static tag = 'peon-asistente';
  static css = css;
  static deps = ['iswc-textarea', 'iswc-button', 'iswc-callout', 'iswc-empty-state', 'iswc-icon', 'iswc-media-recorder', 'iswc-spinner', 'iswc-dialog', 'iswc-select', 'iswc-option'];

  #lineas: Linea[] = [];
  #pendientes: Pendiente[] = [];
  #transcripcion = '';
  #soltar: (() => void) | null = null;
  #lista: HTMLElement | null = null;
  #chips: HTMLElement | null = null;
  #cita: HTMLElement | null = null;
  #estadoVoz: HTMLElement | null = null;
  #aviso: HTMLElement | null = null;
  #borradorCaja: HTMLElement | null = null;
  #campo: Campo | null = null;
  #grabadora: Grabadora | null = null;
  #oyendo: { parar(): Promise<string> } | null = null;
  #inicioGrabacion = 0;
  #reloj: ReturnType<typeof setInterval> | undefined;
  #borradorPendiente = '';
  /** El panel de captura del puesto de la Registraduría (pegar, foto o dictado). */
  #puestoPanel: HTMLElement | null = null;
  /** El recuadro donde se pega (o se dicta) el resultado de la Registraduría. */
  #areaPuesto: Campo | null = null;
  /** El selector de la imagen (OCR en el navegador). */
  #archivoPuesto: HTMLInputElement | null = null;
  /** El dictado del panel de puesto (se corta al parar). */
  #oyendoPuesto: { parar(): Promise<string> } | null = null;

  #hayMas = false;
  #busqueda = '';
  /** El hilo ya cargado (para no volver a pedirlo en cada repintado). */
  #cargado = '';
  /** ¿El plugin del CRM está cargado? Entonces la superficie la pone el CRM. */
  #plugin = false;
  /** La conversación del CRM (se conserva entre repintados). */
  #crm: (HTMLElement & { props?: Record<string, unknown> }) | null = null;
  /** La puerta de adjuntos del CRM (pegar con Ctrl+V y arrastrar). */
  #crmAdjuntos: (HTMLElement & { props?: Record<string, unknown> }) | null = null;
  /** El diálogo de «Reportar un error». */
  #dialogo: Dialogo | null = null;
  /** La respuesta del asistente que se está reportando (si el reporte viene de un mensaje). */
  #reportando: Linea | null = null;
  /** Obliga al repintado completo (la superficie cambió). */
  #forzar = false;

  protected override inicial(): PeonAsistenteProps {
    return { contexto: null, compacto: false, hilo: '', hiloTitulo: null };
  }

  /** El hilo en uso: el fijado por prop o el que se deduce del contexto. */
  get #hilo(): { clave: string; titulo: string } {
    const h = hiloDe(this.props.contexto);
    return this.props.hilo ? { clave: this.props.hilo, titulo: this.props.hiloTitulo ?? h.titulo } : h;
  }

  override onConnected(): void {
    super.onConnected();
    this.#soltar = escuchar('chat', (d) => {
      const l = LineaSchema.safeParse(d);
      if (!l.success) return;
      if ((l.data.hilo ?? 'general') !== this.#hilo.clave || this.#busqueda) return;
      this.#lineas.push(l.data);
      this.#pintarLineas();
    });
    // El chat del CRM es un plugin: se pide al abrir el chat, no al arrancar la app.
    void this.#cargarPlugin();
  }

  override onDisconnected(): void {
    this.#soltar?.();
    this.#grabadora?.stop();
    void this.#oyendo?.parar();
    clearInterval(this.#reloj);
  }

  /** Pide el plugin del CRM. Si no llega, el chat sigue con la superficie propia. */
  async #cargarPlugin(): Promise<void> {
    if (this.#plugin) return;
    const ok = await cargarPluginChat();
    if (!ok || this.#plugin) return;
    this.#plugin = true;
    this.#repintar();
    // El repintado rehace el campo: el borrador que quedó pendiente se vuelve a dejar.
    if (this.#borradorPendiente) this.borrador(this.#borradorPendiente);
  }

  /** Repinta el componente (el molde no expone el repintado: se cambian las props). */
  #repintar(): void {
    this.#forzar = true;
    this.props = { ...this.props };
  }

  /** Carga una página del historial del hilo (la más reciente, o la anterior a `antes`), con búsqueda opcional. */
  async #cargar(antes = 0): Promise<void> {
    try {
      const q = new URLSearchParams({ hilo: this.#hilo.clave, limite: '30' });
      if (antes) q.set('antes', String(antes));
      if (this.#busqueda) q.set('q', this.#busqueda);
      const r = ChatSchema.safeParse(await api<unknown>('GET', `chat?${q}`));
      if (!r.success) {
        this.#avisar('La conversación no se pudo leer. Vuelve a intentarlo.', 'danger');
        return;
      }
      this.#hayMas = r.data.hayMas;
      const l = this.#lista;
      const alto = l ? l.scrollHeight - l.scrollTop : 0;
      this.#lineas = antes ? [...r.data.lineas, ...this.#lineas] : r.data.lineas;
      this.#pintarLineas(antes ? alto : null);
    } catch (e) {
      this.#avisar(textoError(e), 'danger');
    }
  }

  /** La primera carga del hilo (la que pinta el chat al abrirlo). */
  #cargarInicial(): void {
    const clave = this.#hilo.clave;
    if (this.#cargado === clave) return;
    this.#cargado = clave;
    void api<unknown>('GET', `chat?hilo=${encodeURIComponent(clave)}&limite=30`).then((d) => {
      const r = ChatSchema.safeParse(d);
      if (!r.success) {
        this.#avisar('La conversación no se pudo leer. Vuelve a intentarlo.', 'danger');
        return;
      }
      this.#lineas = r.data.lineas;
      this.#hayMas = r.data.hayMas;
      if (!r.data.canal) this.#avisar('El asistente no está disponible en este momento; tus mensajes quedan guardados.', 'warning');
      this.#pintarLineas();
      let borrador = this.#borradorPendiente;
      this.#borradorPendiente = '';
      try {
        borrador ||= sessionStorage.getItem('peon:chat-borrador') ?? '';
        sessionStorage.removeItem('peon:chat-borrador');
      } catch { /* sin almacenamiento */ }
      if (borrador) this.borrador(borrador);
    }).catch((e) => this.#avisar(textoError(e), 'danger'));
  }

  /** Lista de chats del usuario (hilos por contexto), con buscador; elegir uno lo abre aquí. */
  async #abrirHilos(panel: HTMLElement, q = ''): Promise<void> {
    try {
      const d = await api<unknown>('GET', `chat/hilos${q ? `?q=${encodeURIComponent(q)}` : ''}`);
      const r = HiloSchema.array().safeParse(d);
      const hilos: Hilo[] = r.success ? r.data : [];
      panel.querySelector('.hilos-lista')?.replaceChildren(...(hilos.length ? hilos.map((h) => html`<button type="button" class="hilo-item" ?data-actual=${h.clave === this.#hilo.clave} onclick=${() => { panel.hidden = true; this.props = { hilo: h.clave, hiloTitulo: h.titulo }; }}><strong>${h.titulo}</strong><small>${h.ultimo ?? ''}</small></button>`) : [html`<p class="nota">Sin chats todavía.</p>`]));
    } catch (e) {
      panel.querySelector('.hilos-lista')?.replaceChildren(html`<iswc-callout color="danger">${textoError(e)}</iswc-callout>`);
    }
  }

  /** Qué se le pregunta al usuario según desde dónde abrió el asistente. */
  #pregunta(): string {
    const c = this.props.contexto;
    if (c?.tipo === 'noticia') return '¿Qué quieres cambiar, completar o agregar en esta publicación?';
    if (c?.pantalla) return `¿Qué quieres modificar en ${c.pantalla}? Puedes pedir cambiar un texto, agregar o quitar algo.`;
    return '¿En qué te ayudo con la campaña?';
  }

  /** Herramientas según el contexto: en una publicación, editarla; en una vista, sus textos; sin contexto, las de campaña. */
  #herramientas(): { id: string; titulo: string; icono: string; texto: string; ayuda: string }[] {
    const c = this.props.contexto;
    if (c?.tipo === 'noticia') {
      const que = c.titulo ? `«${c.titulo}»` : 'esta publicación';
      return [
        { id: 'completar', titulo: 'Completar', icono: 'mdi:text-box-plus-outline', texto: `Completa ${que} con una sección nueva sobre: `, ayuda: 'Agrega una sección con lo que le digas' },
        { id: 'redaccion', titulo: 'Mejorar redacción', icono: 'mdi:auto-fix', texto: `Mejora la redacción de ${que}: más clara y cercana, sin cambiar los datos.`, ayuda: 'Más clara, sin cambiar datos' },
        { id: 'titulo', titulo: 'Cambiar título', icono: 'mdi:format-title', texto: `Cambia el título de ${que} por: `, ayuda: 'Escribe el nuevo título' },
        { id: 'resumen', titulo: 'Resumen', icono: 'mdi:text-short', texto: `Hazme un resumen de ${que}.`, ayuda: 'Una línea para la tarjeta' },
        { id: 'ortografia', titulo: 'Ortografía', icono: 'mdi:spellcheck', texto: `Corrige la ortografía y la puntuación de ${que}.`, ayuda: 'Sin cambiar el contenido' },
      ];
    }
    if (c?.pantalla) {
      return [
        { id: 'texto', titulo: 'Cambiar un texto', icono: 'mdi:form-textbox', texto: `En ${c.pantalla}, cambia el texto «…» por: `, ayuda: 'Di cuál y por qué texto' },
        { id: 'agregar', titulo: 'Agregar contenido', icono: 'mdi:plus-box-outline', texto: `Agrega en ${c.pantalla} una sección con: `, ayuda: 'Un bloque nuevo en esta vista' },
        { id: 'quitar', titulo: 'Quitar algo', icono: 'mdi:minus-box-outline', texto: `Quita de ${c.pantalla}: `, ayuda: 'Qué sección o texto' },
      ];
    }
    return HERRAMIENTAS_CHAT;
  }

  /** Barra de arriba, solo íconos (title/aria-label): lista de chats, título del hilo, buscador y reportar. */
  #cabeza(props: PeonAsistenteProps): DocumentFragment {
    const panel = document.createElement('div');
    panel.className = 'hilos';
    panel.hidden = true;
    const buscarHilos = document.createElement('input');
    buscarHilos.className = 'buscar';
    buscarHilos.placeholder = 'Buscar chats';
    buscarHilos.addEventListener('input', () => void this.#abrirHilos(panel, buscarHilos.value.trim()));
    panel.append(buscarHilos, html`<div class="hilos-lista"></div>`);
    const buscar = document.createElement('input');
    buscar.className = 'buscar';
    buscar.type = 'search';
    buscar.placeholder = 'Buscar en este chat';
    buscar.hidden = true;
    let espera: ReturnType<typeof setTimeout> | undefined;
    buscar.addEventListener('input', () => {
      clearTimeout(espera);
      espera = setTimeout(() => {
        this.#busqueda = buscar.value.trim();
        void this.#cargar();
      }, 300);
    });
    return html`
      <div class="cabeza-chat">
        ${props.compacto ? null : html`<button type="button" class="ic" title="Mis chats" aria-label="Mis chats" onclick=${() => { panel.hidden = !panel.hidden; if (!panel.hidden) void this.#abrirHilos(panel); }}><iswc-icon icon="mdi:forum-outline"></iswc-icon></button>`}
        <strong class="titulo-hilo" title=${this.#hilo.clave}>${this.#hilo.titulo}</strong>
        <button type="button" class="ic" title="Buscar en este chat" aria-label="Buscar en este chat" onclick=${() => { buscar.hidden = !buscar.hidden; if (buscar.hidden && this.#busqueda) { buscar.value = ''; this.#busqueda = ''; void this.#cargar(); } else buscar.focus(); }}><iswc-icon icon="mdi:magnify"></iswc-icon></button>
        ${props.hilo || this.props.contexto ? html`<button type="button" class="ic" title="Chat general" aria-label="Ir al chat general" onclick=${() => this.props = { hilo: 'general', hiloTitulo: 'Asistente', contexto: null }}><iswc-icon icon="mdi:home-outline"></iswc-icon></button>` : null}
        <button type="button" class="ic" title="Reportar un error" aria-label="Reportar un error" data-reportar onclick=${() => this.#abrirReporte()}><iswc-icon icon="mdi:flag-variant-outline"></iswc-icon></button>
      </div>
      ${buscar}
      ${panel}`;
  }

  /** Widget de grilling: la respuesta vuelve como mensaje normal del hilo. */
  #widget(w: Widget): DocumentFragment {
    const responder = (texto: string) => {
      if (!texto.trim()) return;
      if (this.#campo) this.#campo.value = texto;
      void this.#enviar(this.shadow?.querySelector('[data-accion]') as HTMLElement);
    };
    if (w.tipo === 'opciones') {
      const elegidas = new Set<string>();
      return html`<div class="widget" data-tipo="opciones"><p>${w.pregunta}</p><div class="opciones-w">${(w.opciones ?? []).map((o) => html`<button type="button" class="op-w" onclick=${(e: Event) => {
        if (!w.multiple) return responder(o);
        const b = e.currentTarget as HTMLElement;
        if (elegidas.has(o)) elegidas.delete(o);
        else elegidas.add(o);
        b.toggleAttribute('data-elegida', elegidas.has(o));
      }}>${o}</button>`)}</div>${w.multiple ? html`<button type="button" class="enviar-w" onclick=${() => responder([...elegidas].join(', '))}>Responder</button>` : null}</div>`;
    }
    if (w.tipo === 'texto') {
      const campo = document.createElement('input');
      campo.className = 'texto-w';
      campo.placeholder = w.placeholder ?? 'Escribe tu respuesta';
      campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') responder(campo.value); });
      return html`<div class="widget" data-tipo="texto"><p>${w.pregunta}</p><div class="fila-w">${campo}<button type="button" class="enviar-w" title="Responder" aria-label="Responder" onclick=${() => responder(campo.value)}><iswc-icon icon="mdi:send"></iswc-icon></button></div></div>`;
    }
    return html`<div class="widget" data-tipo="feedback"><p>${w.pregunta}</p><div class="opciones-w"><button type="button" class="op-w" title="Sí, quedó bien" aria-label="Sí, quedó bien" onclick=${() => responder('👍 Quedó bien')}><iswc-icon icon="mdi:thumb-up-outline"></iswc-icon></button><button type="button" class="op-w" title="No, hay que ajustar" aria-label="No, hay que ajustar" onclick=${() => { if (this.#campo) { this.#campo.value = '👎 Ajusta esto: '; this.#campo.focus(); } }}><iswc-icon icon="mdi:thumb-down-outline"></iswc-icon></button></div></div>`;
  }

  /** Deja una instrucción en el campo (y el foco), lista para enviar o ajustar. */
  borrador(texto: string): void {
    if (!texto) return;
    // Con el plugin del CRM el campo es del CRM (no se puede escribir dentro): el borrador queda a la vista.
    if (this.#plugin) {
      this.#borradorPendiente = texto;
      this.#pintarBorrador();
      return;
    }
    if (!this.#campo) {
      this.#borradorPendiente = texto;
      return;
    }
    this.#campo.value = texto;
    this.#campo.focus();
    this.#actualizarAccion();
  }

  /** El borrador pendiente, a la vista (con el plugin del CRM, que no deja escribir en su campo). */
  #pintarBorrador(): void {
    const c = this.#borradorCaja;
    if (!c) return;
    if (!this.#borradorPendiente) {
      c.replaceChildren();
      return;
    }
    c.replaceChildren(html`
      <div class="borrador" data-borrador>
        <span class="texto">${this.#borradorPendiente}</span>
        <button type="button" class="ic" title="Enviar el borrador" aria-label="Enviar el borrador" data-enviar-borrador onclick=${() => void this.#enviarBorrador()}><iswc-icon icon="mdi:send"></iswc-icon></button>
        <button type="button" class="ic" title="Quitar el borrador" aria-label="Quitar el borrador" onclick=${() => { this.#borradorPendiente = ''; this.#pintarBorrador(); }}><iswc-icon icon="mdi:close"></iswc-icon></button>
      </div>`);
  }

  /** Manda el borrador pendiente (el composer del CRM no lo hace por sí solo). */
  async #enviarBorrador(): Promise<void> {
    const texto = this.#borradorPendiente;
    if (!texto.trim()) return;
    this.#borradorPendiente = '';
    this.#pintarBorrador();
    await this.#enviarAlAsistente(texto, []);
  }

  /* ── El puesto de la Registraduría: aquí vive la captura asistida ───────────── */

  /** Abre (o cierra) el panel donde se pega, se dicta o se lee por foto el resultado oficial. */
  #togglePuesto(): void {
    const panel = this.#puestoPanel;
    if (!panel) return;
    panel.hidden = !panel.hidden;
    if (!panel.hidden) this.#areaPuesto?.focus();
  }

  /** Pega en el recuadro lo que hay en el portapapeles. */
  async #pegarPuesto(): Promise<void> {
    try {
      const t = await navigator.clipboard.readText();
      if (!t.trim()) return avisar('El portapapeles está vacío', 'warning');
      if (this.#areaPuesto) this.#areaPuesto.value = t;
    } catch {
      avisar('El navegador no dejó leer el portapapeles: pega con Ctrl+V en el recuadro.', 'warning');
    }
  }

  /** Lee la imagen (OCR en el navegador; la foto nunca sale del equipo) y la pone en el recuadro. */
  async #leerImagenPuesto(boton: HTMLElement): Promise<void> {
    const entrada = this.#archivoPuesto;
    const f = entrada?.files?.[0];
    if (entrada) entrada.value = '';
    if (!f) return;
    boton.setAttribute('loading', '');
    try {
      avisar('Leyendo la imagen… (la primera vez tarda unos segundos)', 'brand');
      if (this.#areaPuesto) this.#areaPuesto.value = await textoDeImagen(f);
    } catch (e) {
      avisar(e instanceof Error ? e.message : 'No se pudo leer la imagen', 'danger');
    } finally {
      boton.removeAttribute('loading');
    }
  }

  /** Dicta el resultado (Web Speech API, es-CO): lo que se dice va al recuadro. */
  #dictarPuesto(boton: HTMLElement): void {
    if (this.#oyendoPuesto) {
      void this.#oyendoPuesto.parar();
      return;
    }
    if (!Dictado) {
      return avisar('Este navegador no permite dictado. Prueba con Chrome o Edge.', 'warning');
    }
    const oyendo = escucharVoz((t) => {
      if (this.#areaPuesto) this.#areaPuesto.value = t;
    });
    if (!oyendo) return avisar('No se pudo iniciar el dictado', 'warning');
    this.#oyendoPuesto = oyendo;
    boton.setAttribute('data-oyendo', '');
    avisar('Te escucho: di «puesto…, dirección…, municipio…, mesa…». Toca de nuevo para terminar.', 'brand');
    void oyendo.fin.then(() => {
      this.#oyendoPuesto = null;
      boton.removeAttribute('data-oyendo');
    });
  }

  /** Toma lo del recuadro, lo lee y lo deja listo para el asistente. */
  #usarPuesto(): void {
    const texto = String(this.#areaPuesto?.value ?? '').trim();
    if (!texto) {
      return avisar('Pega (o dicta) el resultado de la Registraduría', 'warning');
    }
    const { resumen } = leerPuesto(texto);
    if (!resumen) {
      avisar('No encontré datos del puesto en ese texto: se lo mando al asistente tal cual.', 'warning');
      this.borrador('Este es el resultado de la Registraduría que copié:\n' + texto);
    } else {
      this.borrador('Este es el resultado de la Registraduría (puesto, dirección, municipio y mesa):\n' + resumen + '\n\n¿Me confirmas el puesto y la mesa, y me dices cómo lo registro?');
    }
    if (this.#puestoPanel) this.#puestoPanel.hidden = true;
    if (this.#areaPuesto) this.#areaPuesto.value = '';
  }

  #pintarCita(): void {
    const c = this.props.contexto;
    if (!this.#cita) return;
    if (!c) return void this.#cita.replaceChildren();
    const que = c.tipo === 'noticia' ? `«${c.titulo ?? 'noticia'}»` : c.pantalla ?? c.tipo;
    this.#cita.replaceChildren(html`
      <div class="cita" data-tipo=${c.tipo}>
        <iswc-icon icon=${c.tipo === 'noticia' ? 'mdi:newspaper-variant-outline' : 'mdi:monitor-cellphone'}></iswc-icon>
        <div class="cita-texto"><small>${c.fragmento ? `Fragmento de ${que}` : `Sobre ${que}`}</small>${c.fragmento ? html`<q>${c.fragmento}</q>` : null}</div>
        <button type="button" title="Quitar la cita" data-quitar-cita onclick=${() => { this.props = { contexto: null }; }}><iswc-icon icon="mdi:close"></iswc-icon></button>
      </div>`);
  }

  /** Avisa en la banda de la cabecera (canal caído, error al leer…). */
  #avisar(texto: string, color: 'brand' | 'success' | 'warning' | 'danger' = 'brand'): void {
    const a = this.#aviso;
    if (!a) return;
    a.replaceChildren(html`<p class="aviso" data-tipo=${color}><iswc-icon icon=${color === 'danger' ? 'mdi:alert-circle-outline' : 'mdi:lan-disconnect'}></iswc-icon><span class="texto">${texto}</span></p>`);
  }

  /* ── La superficie PROPIA (degradación): burbujas y compositor de peon ───────── */

  #burbuja(x: Linea): DocumentFragment {
    const cuerpo = document.createElement('div');
    cuerpo.className = 'md';
    pintarMd(cuerpo, x.texto);
    const editor = puede('publicar_noticias');
    const ctx = this.props.contexto;
    const acciones = x.autor === 'vps' && editor
      ? html`<div class="acciones-burbuja">
          <button type="button" data-guardar-noticia title="Crear un borrador de noticia con esta respuesta" onclick=${(e: Event) => void this.#guardarNoticia(x.texto, e.currentTarget as HTMLElement)}><iswc-icon icon="mdi:newspaper-plus"></iswc-icon>Guardar como noticia</button>
          ${ctx?.tipo === 'noticia' && ctx.id ? html`<button type="button" data-aplicar title="Reemplazar el fragmento citado por esta respuesta" onclick=${(e: Event) => void this.#aplicar(ctx, x.texto, e.currentTarget as HTMLElement)}><iswc-icon icon="mdi:file-replace-outline"></iswc-icon>Aplicar a la noticia</button>` : null}
          <button type="button" data-reportar-linea title="Reportar un error en esta respuesta" aria-label="Reportar un error en esta respuesta" onclick=${() => this.#abrirReporte(x)}><iswc-icon icon="mdi:flag-variant-outline"></iswc-icon>Reportar</button>
        </div>`
      : null;
    return html`
      <div class="burbuja" data-autor=${x.autor}>
        ${cuerpo}
        ${x.adjuntos?.length ? html`<div class="adjuntos">${x.adjuntos.map((a) => this.#adjunto(a))}</div>` : null}
        ${x.autor === 'vps' && x.widget ? this.#widget(x.widget) : null}
        ${acciones}
        <small class="pie-burbuja">${x.autor === 'vps' ? 'Asistente' : 'Tú'} · ${fecha(x.creado)}</small>
      </div>`;
  }

  /** Un audio se escucha ahí mismo (se baja al tocar); lo demás se descarga. */
  #adjunto(a: Adjunto): DocumentFragment {
    if (a.tipo.startsWith('audio/')) {
      return html`<button type="button" class="adjunto audio" title="Escuchar la nota de voz" onclick=${async (e: Event) => {
        const b = e.currentTarget as HTMLElement;
        try {
          const audio = document.createElement('audio');
          audio.controls = true;
          audio.src = URL.createObjectURL(await blobAdjunto(a));
          b.replaceWith(audio);
          void audio.play().catch(() => {});
        } catch (err) {
          avisar(textoError(err), 'danger');
        }
      }}><iswc-icon icon="mdi:play-circle-outline"></iswc-icon><span>Nota de voz</span><small>${peso(a.tamano)}</small></button>`;
    }
    return html`<button type="button" class="adjunto" title="Descargar" onclick=${() => void descargar(a)}><iswc-icon icon="mdi:paperclip"></iswc-icon><span>${a.nombre}</span><small>${peso(a.tamano)}</small></button>`;
  }

  #pintarLineas(conservarAlto: number | null = null): void {
    // Con el plugin del CRM, las burbujas las pinta el CRM: solo hay que darle sus mensajes.
    if (this.#plugin) {
      if (this.#crm) this.#crm.props = { ...(this.#crm.props ?? {}), mensajes: this.#mensajesCrm() };
      return;
    }
    const l = this.#lista;
    if (!l) return;
    if (!this.#lineas.length && this.#busqueda) {
      l.replaceChildren(html`<p class="nota"><iswc-icon icon="mdi:magnify-close"></iswc-icon> Nada coincide con «${this.#busqueda}» en este chat.</p>`);
      return;
    }
    if (!this.#lineas.length) {
      l.replaceChildren(html`
        <div class="recomendaciones">
          <div class="donde"><iswc-icon icon="mdi:map-marker-radius-outline"></iswc-icon><div><strong>Estás en «${this.#hilo.titulo}»</strong><small>${this.#pregunta()}</small></div></div>
          <div class="tarjetas">${this.#herramientas().map((h) => html`<button type="button" class="tarjeta" onclick=${() => this.borrador(h.texto)}><iswc-icon icon=${h.icono}></iswc-icon><strong>${h.titulo}</strong><small>${h.ayuda}</small></button>`)}</div>
        </div>`);
      return;
    }
    const anteriores = this.#hayMas ? html`<button type="button" class="anteriores" onclick=${(e: Event) => { (e.currentTarget as HTMLElement).setAttribute('disabled', ''); void this.#cargar(this.#lineas[0]?.id ?? 0); }}><iswc-icon icon="mdi:history"></iswc-icon>Cargar anteriores</button>` : null;
    l.replaceChildren(...(anteriores ? [anteriores] : []), ...this.#lineas.map((x) => this.#burbuja(x)));
    l.scrollTop = conservarAlto === null ? l.scrollHeight : l.scrollHeight - conservarAlto;
  }

  #pintarChips(): void {
    queueMicrotask(() => this.#actualizarAccion());
    this.#chips?.replaceChildren(...this.#pendientes.map((p, i) => html`<span class="chip" ?data-voz=${!!p.voz}><iswc-icon icon=${p.voz ? 'mdi:microphone' : 'mdi:paperclip'}></iswc-icon><span>${p.voz ? 'Nota de voz' : p.nombre}</span><small>${peso(p.tamano)}</small><button type="button" title="Quitar" onclick=${() => {
      if (p.voz) this.#transcripcion = '';
      this.#pendientes.splice(i, 1);
      this.#pintarChips();
      this.#pintarEstadoVoz('');
    }}><iswc-icon icon="mdi:close"></iswc-icon></button></span>`));
  }

  #pintarEstadoVoz(texto: string, grabando = false): void {
    if (!this.#estadoVoz) return;
    const t = texto || this.#transcripcion;
    this.#estadoVoz.toggleAttribute('hidden', !t && !grabando);
    this.#estadoVoz.replaceChildren(html`${grabando ? html`<span class="punto" aria-hidden="true"></span><strong data-reloj>${reloj((Date.now() - this.#inicioGrabacion) / 1000)}</strong>` : html`<iswc-icon icon="mdi:text-to-speech"></iswc-icon>`}<span class="transcrito">${t || (Dictado ? 'Te escucho…' : 'Grabando (este navegador no transcribe)')}</span>`);
  }

  async #adjuntar(archivos: FileList | File[] | null, voz = false): Promise<void> {
    for (const f of [...(archivos ?? [])]) {
      if (this.#pendientes.length >= MAX_ADJUNTOS) {
        avisar(`Máximo ${MAX_ADJUNTOS} archivos por mensaje`, 'warning');
        break;
      }
      if (f.size > MAX_BYTES) {
        avisar(`«${f.name}» pasa de 8 MB`, 'warning');
        continue;
      }
      try {
        this.#pendientes.push({ nombre: f.name, tipo: f.type || 'application/octet-stream', tamano: f.size, datos: await aDataUrl(f), ...(voz ? { voz: true } : {}) });
      } catch (e) {
        avisar(textoError(e), 'danger');
      }
    }
    this.#pintarChips();
  }

  /** Nota de voz: graba con el kit y transcribe a la vez si el navegador puede. Segundo toque = terminar. */
  async #voz(boton: HTMLElement): Promise<void> {
    const g = this.#grabadora;
    if (!g) return;
    if (boton.hasAttribute('data-grabando')) {
      g.stop();
      return;
    }
    if (this.#pendientes.some((p) => p.voz)) return avisar('Ya hay una nota de voz: envíala o quítala primero', 'warning');
    this.#transcripcion = '';
    const alParar = () => {
      boton.removeAttribute('data-grabando');
      this.#actualizarAccion();
      clearInterval(this.#reloj);
      const oyendo = this.#oyendo;
      this.#oyendo = null;
      void oyendo?.parar().then((t) => {
        this.#transcripcion = t;
        this.#pintarEstadoVoz(t);
        this.#actualizarAccion();
      });
    };
    g.addEventListener('iswc-stop', (e) => {
      alParar();
      const d = (e as CustomEvent<{ blob: Blob; type: string }>).detail;
      const tipo = (d.type || d.blob.type || 'audio/webm').split(';')[0]!;
      const hora = new Date().toTimeString().slice(0, 5).replace(':', '');
      void this.#adjuntar([new File([d.blob], `nota-de-voz-${hora}.${tipo.includes('ogg') ? 'ogg' : tipo.includes('mp4') ? 'm4a' : 'webm'}`, { type: tipo })], true);
    }, { once: true });
    g.addEventListener('iswc-error', (e) => {
      alParar();
      avisar(`Micrófono: ${(e as CustomEvent<{ message: string }>).detail.message}`, 'warning');
    }, { once: true });
    boton.setAttribute('data-grabando', '');
    this.#actualizarAccion();
    this.#inicioGrabacion = Date.now();
    this.#pintarEstadoVoz('', true);
    this.#reloj = setInterval(() => {
      const r = this.#estadoVoz?.querySelector('[data-reloj]');
      if (r) r.textContent = reloj((Date.now() - this.#inicioGrabacion) / 1000);
    }, 500);
    await g.start();
    this.#oyendo = escucharVoz((t) => this.#pintarEstadoVoz(t, true));
  }

  /** ¿Hay algo que enviar? (texto, adjuntos o transcripción). */
  #hayAlgo(): boolean {
    return !!String(this.#campo?.value ?? '').trim() || this.#pendientes.length > 0 || !!this.#transcripcion;
  }

  /** El botón de la derecha es micrófono (campo vacío y se puede grabar), enviar, o detener mientras graba. */
  #actualizarAccion(): void {
    const b = this.shadow?.querySelector('[data-accion]');
    if (!b) return;
    const grabando = b.hasAttribute('data-grabando');
    const modo = grabando ? 'detener' : !this.#hayAlgo() && this.#grabadora ? 'voz' : 'enviar';
    b.setAttribute('data-modo', modo);
    const t = modo === 'detener' ? 'Terminar la nota de voz' : modo === 'voz' ? (Dictado ? 'Nota de voz (se graba y se transcribe)' : 'Nota de voz') : 'Enviar';
    b.setAttribute('title', t);
    b.setAttribute('aria-label', t);
    b.querySelector('iswc-icon')?.setAttribute('icon', modo === 'detener' ? 'mdi:stop' : modo === 'voz' ? 'mdi:microphone' : 'mdi:send');
  }

  #alAccion(boton: HTMLElement): void {
    const modo = boton.getAttribute('data-modo') ?? 'enviar';
    if (modo === 'voz' || modo === 'detener') void this.#voz(boton);
    else void this.#enviar(boton);
  }

  /** Envía al asistente (propia superficie): texto, adjuntos y transcripción. */
  async #enviar(boton: HTMLElement | null | undefined): Promise<void> {
    if (!boton) return;
    if (this.shadow?.querySelector('[data-grabando]')) return avisar('Termina la nota de voz antes de enviar', 'warning');
    const texto = String(this.#campo?.value ?? '').trim();
    if (!texto && !this.#pendientes.length && !this.#transcripcion) return;
    boton.setAttribute('loading', '');
    try {
      await this.#enviarAlAsistente(texto, this.#pendientes.map(({ voz: _v, ...p }) => p), this.#transcripcion);
      if (this.#campo) this.#campo.value = '';
      this.#pendientes = [];
      this.#transcripcion = '';
      this.#pintarChips();
      this.#pintarEstadoVoz('');
      this.#actualizarAccion();
    } finally {
      boton.removeAttribute('loading');
    }
  }

  /**
   * La llamada al API de peon (la que el CRM no tiene): manda el mensaje al hilo y devuelve las líneas
   * nuevas (la del usuario y la respuesta del asistente).
   */
  async #enviarAlAsistente(texto: string, adjuntos: { nombre: string; tipo: string; tamano: number; datos: string }[], transcripcion = ''): Promise<void> {
    const c = this.props.contexto;
    const h = this.#hilo;
    try {
      const r = EnvioChatSchema.safeParse(await api<unknown>('POST', 'chat', {
        hilo: h.clave,
        hiloTitulo: h.titulo,
        texto,
        adjuntos,
        ...(transcripcion ? { transcripcion } : {}),
        ...(c ? { contexto: c } : {}),
      }));
      if (!r.success) {
        avisar('El mensaje salió, pero la respuesta del asistente no se pudo leer.', 'danger');
        await this.#cargar();
        return;
      }
      this.#lineas.push(...r.data.lineas);
      this.#pintarLineas();
    } catch (e) {
      avisar(textoError(e), 'danger');
    }
  }

  /* ── La superficie del CRM (plugin): la conversación la pone el CRM ───────── */

  /** Crea (una sola vez) la conversación del CRM y la puerta de adjuntos. */
  #crearCrm(): void {
    if (this.#crm) return;
    const conversacion = document.createElement('crm-chat-conversacion') as HTMLElement & { props?: Record<string, unknown> };
    conversacion.addEventListener('crm-chat-enviar', (e) => void this.#enviarDelCrm((e as CustomEvent<unknown>).detail));
    const adjuntos = document.createElement('crm-chat-adjuntos') as HTMLElement & { props?: Record<string, unknown> };
    adjuntos.props = { modo: 'cliente', ichat: '' };
    this.#crm = conversacion;
    this.#crmAdjuntos = adjuntos;
  }

  /** Las líneas de peon, en la forma del CRM (`Mensaje`): el `id` es texto y `direccion` decide el lado. */
  #mensajesCrm(): MensajeCrm[] {
    const nombre = sesion.usuario?.nombre || 'Tú';
    const salida: MensajeCrm[] = [];
    for (const l of this.#lineas) {
      salida.push({
        id: String(l.id),
        direccion: l.autor === 'usuario' ? 'saliente' : 'entrante',
        origen: l.autor === 'usuario' ? 'usuario' : 'bot',
        iusuario: null,
        rol: null,
        autor: l.autor === 'usuario' ? nombre : 'Asistente',
        tipo: 'texto',
        texto: l.texto,
        contenido: null,
        ireply: null,
        estado: 'enviado',
        error: null,
        fh: l.creado,
      });
      // El widget de «grilling» no lo pinta el CRM: se manda como un mensaje más (las opciones, en chips).
      if (l.autor === 'vps' && l.widget) {
        const w = l.widget;
        salida.push({
          id: `${l.id}-w`,
          direccion: 'entrante',
          origen: 'bot',
          iusuario: null,
          rol: null,
          autor: 'Asistente',
          tipo: w.tipo === 'opciones' ? 'opciones' : 'texto',
          texto: w.pregunta,
          contenido: w.tipo === 'opciones' ? { opciones: w.opciones ?? [] } : null,
          ireply: null,
          estado: 'enviado',
          error: null,
          fh: l.creado,
        });
      }
    }
    return salida;
  }

  /** La superficie del CRM: la conversación (cabecera, burbujas y compositor) y la puerta de adjuntos. */
  #superficieCrm(): HTMLElement {
    this.#crearCrm();
    const caja = document.createElement('div');
    caja.className = 'superficie-crm';
    const c = this.#crm;
    if (c) {
      c.props = {
        modo: 'cliente',
        mensajes: this.#mensajesCrm(),
        titulo: this.#hilo.titulo,
        subtitulo: 'Asistente de la campaña',
        propio: sesion.usuario?.nombre || '',
      };
      caja.append(c);
    }
    if (this.#crmAdjuntos) caja.append(this.#crmAdjuntos);
    return caja;
  }

  /** Lo que sale del compositor del CRM: `{ texto, adjuntos, cita }`. Los bytes van en el `blob`. */
  async #enviarDelCrm(detalle: unknown): Promise<void> {
    const e = EnvioChatCrmSchema.safeParse(detalle);
    if (!e.success) return;
    const d = e.data;
    const texto = d.texto.trim();
    if (!texto && !d.adjuntos.length) return;
    const adjuntos: { nombre: string; tipo: string; tamano: number; datos: string }[] = [];
    for (const a of d.adjuntos) {
      if (!a.blob) continue;
      if (adjuntos.length >= MAX_ADJUNTOS) {
        avisar(`Máximo ${MAX_ADJUNTOS} archivos por mensaje`, 'warning');
        break;
      }
      if (a.bytes > MAX_BYTES) {
        avisar(`«${a.nombre}» pasa de 8 MB`, 'warning');
        continue;
      }
      try {
        adjuntos.push({ nombre: a.nombre, tipo: a.mime || 'application/octet-stream', tamano: a.bytes, datos: await aDataUrl(a.blob) });
      } catch (err) {
        avisar(textoError(err), 'danger');
      }
    }
    await this.#enviarAlAsistente(texto, adjuntos);
  }

  /** Crea un borrador de noticia con una respuesta del asistente (el título sale de su primer encabezado). */
  async #guardarNoticia(md: string, boton: HTMLElement): Promise<void> {
    boton.setAttribute('disabled', '');
    try {
      const n = await api<{ id: number }>('POST', 'noticias', { titulo: tituloDe(md) || 'Noticia sin título', cuerpo_md: md, estado: 'borrador' });
      avisar('Borrador de noticia creado: revísalo y publícalo', 'success');
      abrirNoticia(n.id);
    } catch (e) {
      avisar(textoError(e), 'danger');
    } finally {
      boton.removeAttribute('disabled');
    }
  }

  /** Reemplaza en la noticia citada el fragmento por la respuesta (si el fragmento está tal cual en el Markdown). */
  async #aplicar(ctx: ContextoChat, md: string, boton: HTMLElement): Promise<void> {
    boton.setAttribute('disabled', '');
    try {
      const n = await api<{ cuerpo_md: string }>('GET', `noticias/${ctx.id}`);
      const frag = (ctx.fragmento ?? '').trim();
      let cuerpo = n.cuerpo_md;
      if (frag && cuerpo.includes(frag)) cuerpo = cuerpo.replace(frag, md.trim());
      else if (!frag) cuerpo = md;
      else {
        avisar('No encontré ese fragmento tal cual en la noticia: la abro para que lo pegues tú', 'warning');
        abrirNoticia(Number(ctx.id));
        return;
      }
      await api('PUT', `noticias/${ctx.id}`, { cuerpo_md: cuerpo });
      avisar('Noticia actualizada', 'success');
      this.props = { contexto: { ...ctx, fragmento: md.trim().slice(0, 2000) } };
      abrirNoticia(Number(ctx.id));
    } catch (e) {
      avisar(textoError(e), 'danger');
    } finally {
      boton.removeAttribute('disabled');
    }
  }

  /* ── «Reportar un error» (plugin `errores` de DER, por la API de peon) ──────── */

  /** Abre el diálogo de reporte (con la respuesta del asistente, si viene de un mensaje). */
  #abrirReporte(linea: Linea | null = null): void {
    this.#reportando = linea;
    const d = this.#dialogo;
    const campo = this.shadow?.querySelector('[data-reporte="descripcion"]') as Campo | null;
    if (campo) campo.value = linea ? linea.texto.slice(0, 4000) : '';
    if (d) d.open = true;
  }

  /** Manda el reporte al plugin `errores` (con la sesión: sin cooldown). */
  async #enviarReporte(): Promise<void> {
    const descripcion = String((this.shadow?.querySelector('[data-reporte="descripcion"]') as Campo | null)?.value ?? '').trim();
    const bruto = String((this.shadow?.querySelector('[data-reporte="severidad"]') as Campo | null)?.value ?? 'media');
    if (!descripcion) return avisar('Cuenta qué está mal.', 'warning');
    const severidad = bruto === 'baja' || bruto === 'alta' ? bruto : 'media';
    const id = await reportarError({
      titulo: this.#reportando ? 'Error en una respuesta del asistente' : 'Error en el chat del asistente',
      descripcion,
      severidad,
    });
    if (id === null) return avisar('No se pudo enviar el reporte. Intenta de nuevo.', 'danger');
    avisar(`Gracias: el error quedó reportado (#${id}).`, 'success');
    const d = this.#dialogo;
    if (d) d.open = false;
    this.#reportando = null;
  }

  /** El diálogo de «Reportar un error». */
  #dialogoReporte(): HTMLElement {
    const d = document.createElement('iswc-dialog') as Dialogo;
    d.className = 'dialogo-reporte';
    d.setAttribute('label', 'Reportar un error');
    d.append(html`
      <p class="nota">El reporte llega a la cola de errores de la app: lo revisa el auditor. No se resuelve solo.</p>
      <iswc-select data-reporte="severidad" label="Severidad" value="media" full-width>
        <iswc-option value="baja">Baja</iswc-option>
        <iswc-option value="media">Media</iswc-option>
        <iswc-option value="alta">Alta</iswc-option>
      </iswc-select>
      <iswc-textarea data-reporte="descripcion" label="Qué está mal" rows="4" full-width></iswc-textarea>
      <iswc-button slot="footer" variant="text" onclick=${() => { if (this.#dialogo) this.#dialogo.open = false; }}>Cancelar</iswc-button>
      <iswc-button slot="footer" color="warning" data-enviar-reporte onclick=${() => void this.#enviarReporte()}><iswc-icon slot="start" icon="mdi:flag-variant-outline"></iswc-icon>Enviar reporte</iswc-button>
    `);
    this.#dialogo = d;
    return d;
  }

  /* ── La superficie PROPIA: la lista y el compositor de peon ─────────────────── */

  #superficiePropia(): DocumentFragment {
    const caja = document.createDocumentFragment();
    const lista = document.createElement('div');
    lista.className = 'lineas';
    lista.setAttribute('role', 'log');
    lista.setAttribute('aria-live', 'polite');
    lista.append(html`<iswc-empty-state estado="cargando"></iswc-empty-state>`);
    this.#lista = lista;
    const chips = document.createElement('div');
    chips.className = 'chips';
    this.#chips = chips;
    const cita = document.createElement('div');
    cita.className = 'cita-caja';
    this.#cita = cita;
    const estadoVoz = document.createElement('div');
    estadoVoz.className = 'estado-voz';
    estadoVoz.hidden = true;
    estadoVoz.setAttribute('aria-live', 'polite');
    this.#estadoVoz = estadoVoz;
    const campo = document.createElement('iswc-textarea') as Campo;
    campo.className = 'campo';
    campo.setAttribute('placeholder', 'Mensaje');
    campo.setAttribute('aria-label', 'Mensaje (Enter envía, Mayús+Enter salta de línea)');
    campo.setAttribute('rows', '1');
    campo.setAttribute('autosize', '');
    campo.setAttribute('max-rows', '6');
    this.#campo = campo;
    const selector = (accept: string) => {
      const i = document.createElement('input');
      i.type = 'file';
      i.multiple = true;
      i.hidden = true;
      if (accept) i.accept = accept;
      i.addEventListener('change', () => {
        void this.#adjuntar(i.files);
        i.value = '';
      });
      return i;
    };
    const archivo = selector('');
    const imagen = selector('image/*');
    campo.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        void this.#enviar(caja.querySelector('[data-accion]') as HTMLElement);
      }
    });
    campo.addEventListener('iswc-input', () => this.#actualizarAccion());
    campo.addEventListener('input', () => this.#actualizarAccion());
    const grabadora = document.createElement('iswc-media-recorder') as Grabadora;
    grabadora.setAttribute('source', 'mic');
    grabadora.className = 'grabadora';
    this.#grabadora = PUEDE_GRABAR ? grabadora : null;
    // El panel de captura del puesto de la Registraduría (pegar, foto o dictado). La captura asistida
    // vive aquí, en el asistente: la pantalla de registro ya no la tiene.
    const areaPuesto = document.createElement('iswc-textarea') as Campo;
    areaPuesto.setAttribute('data-puesto-texto', '');
    areaPuesto.setAttribute('rows', '3');
    areaPuesto.setAttribute('aria-label', 'Resultado de la Registraduría');
    areaPuesto.setAttribute('placeholder', 'Pega aquí lo que muestra la Registraduría…');
    this.#areaPuesto = areaPuesto;
    const archivoPuesto = document.createElement('input');
    archivoPuesto.type = 'file';
    archivoPuesto.accept = 'image/*';
    archivoPuesto.hidden = true;
    this.#archivoPuesto = archivoPuesto;
    const panelPuesto = document.createElement('div');
    panelPuesto.className = 'puesto-panel';
    panelPuesto.setAttribute('data-puesto-panel', '');
    panelPuesto.hidden = true;
    this.#puestoPanel = panelPuesto;
    panelPuesto.append(html`
      <div class="puesto-cabeza">
        <iswc-icon icon="mdi:card-search-outline"></iswc-icon>
        <strong>Puesto de la Registraduría</strong>
        <button type="button" class="ic" title="Cerrar" aria-label="Cerrar" onclick=${() => { panelPuesto.hidden = true; }}><iswc-icon icon="mdi:close"></iswc-icon></button>
      </div>
      <p class="nota">Abre la página de la Registraduría, copia el resultado y pégalo aquí: el asistente lo lee y lo procesa.</p>
      <div class="acciones">
        <iswc-button size="small" variant="outlined" data-pegar-puesto onclick=${() => void this.#pegarPuesto()}><iswc-icon slot="start" icon="mdi:clipboard-text-outline"></iswc-icon>Pegar del portapapeles</iswc-button>
        <iswc-button size="small" variant="outlined" data-leer-puesto onclick=${(e: Event) => void this.#leerImagenPuesto(e.currentTarget as HTMLElement)}><iswc-icon slot="start" icon="mdi:image-search-outline"></iswc-icon>Leer de una imagen</iswc-button>
        <iswc-button size="small" variant="outlined" data-dictar-puesto ?disabled=${!Dictado} title=${Dictado ? "Narra el puesto, la dirección, el municipio y la mesa" : "Este navegador no permite dictado"} onclick=${(e: Event) => this.#dictarPuesto(e.currentTarget as HTMLElement)}><iswc-icon slot="start" icon="mdi:microphone-outline"></iswc-icon>Dictar</iswc-button>
        <a class="enlace" href=${URL_REGISTRADURIA} target="_blank" rel="noopener noreferrer">Abrir la Registraduría</a>
      </div>
      ${areaPuesto}
      <div class="acciones">
        <iswc-button size="small" color="brand" data-usar-puesto onclick=${() => this.#usarPuesto()}><iswc-icon slot="start" icon="mdi:check"></iswc-icon>Mandarlo al asistente</iswc-button>
      </div>
      ${archivoPuesto}
    `);
    caja.append(html`
      <div class="escribir">
        ${panelPuesto}
        ${cita}
        ${estadoVoz}
        ${chips}
        <div class="fila-escribir">
          <button type="button" class="redondo plano" title="Adjuntar archivo (máx. 4 de 8 MB)" aria-label="Adjuntar archivo" data-adjuntar onclick=${() => archivo.click()}><iswc-icon icon="mdi:paperclip"></iswc-icon></button>
          <div class="caja-campo">
            ${campo}
            <button type="button" class="en-campo" title="Adjuntar imagen o tomar foto" aria-label="Adjuntar imagen o tomar foto" data-imagen onclick=${() => imagen.click()}><iswc-icon icon="mdi:camera-outline"></iswc-icon></button>
          </div>
          <button type="button" class="redondo accion" data-accion title="Enviar" aria-label="Enviar" onclick=${(e: Event) => void this.#alAccion(e.currentTarget as HTMLElement)}><iswc-icon icon="mdi:send"></iswc-icon></button>
          ${archivo}${imagen}
        </div>
        <p class="soltar" aria-hidden="true"><iswc-icon icon="mdi:tray-arrow-down"></iswc-icon>Suelta para adjuntar</p>
        ${this.#grabadora}
      </div>
    `);
    caja.prepend(lista);
    return caja;
  }

  protected override pintar(root: ShadowRoot, props: PeonAsistenteProps): void {
    const caja = document.createElement('div');
    caja.className = 'chat';
    caja.toggleAttribute('data-compacto', props.compacto);
    caja.dataset.superficie = this.#plugin ? 'crm' : 'propia';
    // Arrastrar y soltar archivos en cualquier parte del chat: se adjuntan (como en WhatsApp Web).
    let arrastres = 0;
    caja.addEventListener('dragenter', (e) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      arrastres++;
      caja.setAttribute('data-soltar', '');
    });
    caja.addEventListener('dragleave', () => {
      if (--arrastres <= 0) {
        arrastres = 0;
        caja.removeAttribute('data-soltar');
      }
    });
    caja.addEventListener('dragover', (e) => e.preventDefault());
    caja.addEventListener('drop', (e) => {
      e.preventDefault();
      arrastres = 0;
      caja.removeAttribute('data-soltar');
      void this.#adjuntar(e.dataTransfer?.files ?? null);
    });
    caja.append(this.#cabeza(props));
    caja.append(html`<div class="herramientas" role="toolbar" aria-label="Herramientas">${this.#herramientas().map((h) => html`<button type="button" class="herramienta" title=${h.ayuda} onclick=${() => this.borrador(h.texto)}><iswc-icon icon=${h.icono}></iswc-icon>${h.titulo}</button>`)}<button type="button" class="herramienta" title="Traer el puesto de la Registraduría (pegar, foto o dictado)" data-puesto onclick=${() => this.#togglePuesto()}><iswc-icon icon="mdi:card-search-outline"></iswc-icon>Puesto</button></div>`);
    const aviso = document.createElement('div');
    this.#aviso = aviso;
    caja.append(aviso);
    const borradorCaja = document.createElement('div');
    borradorCaja.className = 'borrador-caja';
    this.#borradorCaja = borradorCaja;
    caja.append(borradorCaja);
    caja.append(this.#plugin ? this.#superficieCrm() : this.#superficiePropia());
    root.append(caja);
    root.append(this.#dialogoReporte());
    this.#pintarCita();
    this.#pintarChips();
    this.#pintarBorrador();
    this.#cargarInicial();
  }

  /** Cambiar solo el contexto no rehace la conversación: se actualiza la ficha de la cita. */
  protected override parcial(props: PeonAsistenteProps, previos: PeonAsistenteProps): boolean {
    if (this.#forzar) {
      this.#forzar = false;
      return false;
    }
    if (props.compacto !== previos.compacto || !this.#cita) return false;
    // Otro hilo (otro contexto): se rehace la conversación con su historial.
    const hiloPrevio = previos.hilo || hiloDe(previos.contexto).clave;
    if ((props.hilo || hiloDe(props.contexto).clave) !== hiloPrevio) {
      this.#busqueda = '';
      this.#cargado = '';
      return false;
    }
    this.#pintarCita();
    return true;
  }
}

define(PeonAsistente);
========
>>>>>>>> sync/backup-f9d8e2d:src/js/components/peon/peon-chat.ts
