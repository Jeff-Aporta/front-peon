// @contexto HANDOFF.md §3 (gate del front: e2e con sesión) · AGENTS.md
/**
 * Sesión REAL contra la API de prueba (`scripts/gate/e2e/api-prueba.ts`: `api-peon` con base
 * temporal, puerto 8198, `ADMIN_CLAVE=prueba-e2e` y fuente de puestos «replica»).
 *
 * Afirma, en la UI real del navegador:
 *   · entrar desde el desplegable `iswc-session-menu` (cédula + clave) y que el menú muestre el nombre;
 *   · registrar una persona (cédula, nombres, apellidos y autorización marcada) y verla en Registros;
 *   · abrir su ficha y ver la pestaña Votación con el puesto «verificado»;
 *   · a 375 px la barra inferior tiene como máximo 5 botones y «Menú» abre el cajón;
 *   · salir desde el menú de sesión y comprobar que las vistas protegidas desaparecen;
 *   · que el documento nunca se desplaza (`document.scrollingElement.scrollTop` siempre 0).
 *
 * SIN DORMIR: cada paso espera por condición (el harness trae `esperar`, `esperarEn`, `esperarAusente`
 * y `esperarTexto`).
 *
 * CADA PRUEBA ES INDEPENDIENTE (17-dic-2026): el cooldown del kit se salta una prueba en verde reciente
 * (x1440) y esa prueba puede ser la que deja la sesión puesta o la que registra a la persona. Si una
 * prueba dependiera de otra, el gate se pondría rojo sin que el repo hubiera cambiado nada. Por eso cada
 * una arranca la app de cero (`arrancar`) y entra por su cuenta (`entrar`), como hace el archivo gemelo
 * `1y.sesion-api-real.test.ts`.
 */
import { definirPruebas } from '@iswc/pruebas';
import { abrir, actuar, esperar, esperarAusente, esperarEn, esperarTexto, redimensionar } from '../../scripts/gate/e2e/harness.ts';
import { arrancarApiPrueba } from '../../scripts/gate/e2e/api-prueba.ts';
import type { ApiPrueba } from '../../scripts/gate/e2e/api-prueba.ts';

/** Administrador raíz que siembra la API de prueba (su clave es `ADMIN_CLAVE`). */
const CEDULA = '1094955981';
const CLAVE = 'prueba-e2e';
/** Persona que se registra en la prueba del registro: con la réplica, esta cédula siempre devuelve un puesto. */
const CEDULA_PERSONA = '41900124';
const NOMBRES = 'Ana Maria';
const APELLIDOS = 'Restrepo Alvarez';
/** Persona de la ficha: la suma de sus dígitos (20) da el puesto 2 de la réplica («Coliseo del Café»). */
const CEDULA_FICHA = '41900123';
const CARD_NAME = 'Juan Carlos';
const APELLIDOS_FICHA = 'Pérez Gómez';
/** La página que se abre (el harness sirve la app en `E2E_BASE_URL`). */
const PAGE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';

let s: Awaited<ReturnType<typeof abrir>>;
let api: ApiPrueba | undefined;

/**
 * Arranca la app de cero: sin sesión y en la vista de Inicio (la página se recarga).
 * La API forzada y la elegida viven en `localStorage`/`sessionStorage`: la recarga las mantiene.
 */
const arrancar = async (): Promise<void> => {
  await s.page.evaluate(() => {
    localStorage.removeItem('peon:token');
    localStorage.setItem('peon:vista', 'inicio');
  }, null);
  await s.page.goto(new URL('index.html', PAGE).href, { waitUntil: 'load' });
  // La app lista (el kit cargado): sin esto se puede pulsar «Entrar» antes de que el kit esté definido.
  await esperar(s.page, () => document.documentElement.hasAttribute('data-app-ready'));
  await esperar(s.page, () => !!document.querySelector('peon-app')?.shadowRoot?.querySelector('iswc-session-menu'));
};

/** Entra por la UI: el botón «Entrar» abre el desplegable del kit, se escriben cédula y clave y se envía. */
const entrar = async (): Promise<void> => {
  await actuar(s.page, { tipo: 'clic', selector: 'iswc-button.entrar-ancho' });
  await esperarEn(s.page, 'iswc-session-menu[open]');
  await actuar(s.page, { tipo: 'valor', selector: '#username', valor: CEDULA });
  await actuar(s.page, { tipo: 'valor', selector: '#password', valor: CLAVE });
  await actuar(s.page, { tipo: 'clic', selector: '#btnSubmit' });
  await esperarEn(s.page, 'iswc-session-menu[logged]');
};

/** Registra una persona por el formulario de «Registrar» (la vista de la app, no la API). */
const registrar = async (cedula: string, nombres: string, apellidos: string): Promise<void> => {
  await actuar(s.page, { tipo: 'clic', selector: 'button.item[data-vista="registro"]' });
  await esperarEn(s.page, 'iswc-masked-input[data-campo="cedula"]');
  await actuar(s.page, { tipo: 'valor', selector: 'iswc-masked-input[data-campo="cedula"]', valor: cedula });
  await actuar(s.page, { tipo: 'valor', selector: 'iswc-input[data-campo="nombres"]', valor: nombres });
  await actuar(s.page, { tipo: 'valor', selector: 'iswc-input[data-campo="apellidos"]', valor: apellidos });
  await actuar(s.page, { tipo: 'marcado', selector: 'iswc-checkbox[data-campo="consentimiento"]', valor: true });
  await actuar(s.page, { tipo: 'clic', selector: 'iswc-button[data-guardar]' });
  // El bloque del último registro se llena cuando la persona queda guardada (el `span` existe siempre, vacío).
  await esperarTexto(s.page, 'span[data-ultimo]');
};

export default definirPruebas([
  {
    nombre: 'sesión W-CAT-05 entrar desde el desplegable y ver el nombre',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect }) {
      await arrancar();
      await entrar();
      // Con sesión, el menú muestra el nombre.
      const menu = await actuar(s.page, { tipo: 'texto', selector: 'iswc-session-menu' });
      expect('el menú de sesión muestra el nombre', menu.texto.includes('Jeffrey'), menu.texto.slice(0, 160));
      const nombre = await actuar(s.page, { tipo: 'atributo', selector: 'iswc-session-menu', nombre: 'name' });
      expect('el menú lleva el nombre del administrador', nombre.texto.includes('Jeffrey Alexander'), nombre.texto);
      const rol = await actuar(s.page, { tipo: 'texto', selector: 'iswc-session-menu' });
      expect('el menú dice el rol', rol.texto.includes('Administración'), rol.texto.slice(0, 160));
    },
  },
  {
    nombre: 'sesión W-CAT-06 registrar una persona y verla en Registros',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect }) {
      await arrancar();
      await entrar();
      await registrar(CEDULA_PERSONA, NOMBRES, APELLIDOS);
      // Guardado: la pantalla ofrece la ficha del último registro.
      const aviso = await esperarTexto(s.page, 'iswc-toast');
      expect('avisa que quedó registrada', aviso.includes('registrada'), aviso.slice(0, 160));
      // Y la persona aparece en «Registros».
      await actuar(s.page, { tipo: 'clic', selector: 'button.item[data-vista="listado"]' });
      await esperarEn(s.page, 'iswc-data-grid');
      await esperarEn(s.page, '.cell[data-field="nombre"]');
      const tabla = await actuar(s.page, { tipo: 'texto', selector: 'iswc-data-grid' });
      expect('la persona aparece en la tabla', tabla.texto.includes(`${NOMBRES} ${APELLIDOS}`), tabla.texto.slice(0, 200));
      // La fila de la tabla abre la ficha (aquí solo hay una persona, así que la celda es la suya).
      const clic = await actuar(s.page, { tipo: 'clic', selector: '.cell[data-field="nombre"]' });
      expect('la celda del nombre se puede pulsar', clic.ok, 'la celda del nombre no apareció');
      await esperarEn(s.page, 'peon-ficha-persona');
      // Se cierra la ficha para no dejar el cajón encima de lo que sigue.
      await actuar(s.page, { tipo: 'clic', selector: 'iswc-button.close-btn', dentro: 'iswc-drawer.ficha' });
      await esperarAusente(s.page, 'iswc-drawer.ficha[open]');
    },
  },
  {
    nombre: 'sesión W-CAT-07 la ficha de la persona muestra el puesto verificado',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect }) {
      await arrancar();
      await entrar();
      await registrar(CEDULA_FICHA, CARD_NAME, APELLIDOS_FICHA);
      // La ficha del registro recién guardado (la tabla puede tener más de una fila: la ficha va por su ref).
      await actuar(s.page, { tipo: 'clic', selector: 'iswc-button', dentro: 'span[data-ultimo]' });
      await esperarEn(s.page, 'peon-ficha-persona');
      await esperarEn(s.page, 'iswc-tab[panel="votacion"]');
      await actuar(s.page, { tipo: 'clic', selector: 'iswc-tab[panel="votacion"]' });
      await esperarEn(s.page, '.puesto[data-estado="verificado"]');
      const ficha = await actuar(s.page, { tipo: 'texto', selector: 'peon-ficha-persona' });
      expect('el puesto sale verificado', ficha.texto.includes('Verificado'), ficha.texto.slice(0, 200));
      expect('sale el puesto de la cédula', ficha.texto.includes('Coliseo'), ficha.texto.slice(0, 200));
    },
  },
  {
    nombre: 'sesión W-CAT-08 a 375 px la barra inferior tiene 5 botones y «Menú» abre el cajón',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect }) {
      await arrancar();
      await entrar();
      await redimensionar(s.page, { ancho: 375, alto: 700 });
      await esperarEn(s.page, 'nav.barra');
      const botones = await actuar(s.page, { tipo: 'contar', selector: 'nav.barra button.pestana-barra' });
      expect('la barra tiene como máximo 5 botones', Number(botones.texto) <= 5 && Number(botones.texto) >= 3, botones.texto);
      const destinos = await actuar(s.page, { tipo: 'contar', selector: 'nav.barra .pestana-barra' });
      expect('la barra tiene como máximo 5 destinos', Number(destinos.texto) <= 5, destinos.texto);
      const barra = await actuar(s.page, { tipo: 'texto', selector: 'nav.barra' });
      expect('la barra tiene el botón Menú', barra.texto.includes('Menú'), barra.texto.slice(0, 160));
      // «Menú» abre el cajón con todas las vistas.
      await actuar(s.page, { tipo: 'clic', selector: 'button.pestana-barra[data-menu]' });
      await esperarEn(s.page, 'iswc-drawer.cajon[open]');
      const cajon = await actuar(s.page, { tipo: 'texto', selector: 'iswc-drawer.cajon' });
      expect('el cajón trae las vistas', cajon.texto.includes('Registros'), cajon.texto.slice(0, 200));
      // Se cierra el cajón (el velo) y se vuelve al escritorio.
      await actuar(s.page, { tipo: 'clic', selector: '.backdrop', dentro: 'iswc-drawer.cajon' });
      await esperarAusente(s.page, 'iswc-drawer.cajon[open]');
      await redimensionar(s.page, { ancho: 1280, alto: 800 });
      await esperarAusente(s.page, 'nav.barra');
    },
  },
  {
    nombre: 'sesión W-CAT-09 salir y perder las vistas protegidas',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect }) {
      await arrancar();
      await entrar();
      // El menú de sesión (no el del acceso): el desplegable de la sesión ya iniciada.
      await actuar(s.page, { tipo: 'clic', selector: 'iswc-button.ses-trigger' });
      await esperarEn(s.page, 'iswc-dropdown-item[part="logout"]');
      await actuar(s.page, { tipo: 'clic', selector: 'iswc-dropdown-item[part="logout"]' });
      await esperarAusente(s.page, 'iswc-session-menu[logged]');
      const nav = await actuar(s.page, { tipo: 'texto', selector: 'nav.nav' });
      expect('desaparece la vista Registros', !nav.texto.includes('Registros'), nav.texto.slice(0, 200));
      expect('desaparece la vista Registrar', !nav.texto.includes('Registrar'), nav.texto.slice(0, 200));
      expect('siguen las vistas públicas', nav.texto.includes('Inicio') && nav.texto.includes('Noticias'), nav.texto.slice(0, 200));
      const token = await s.page.evaluate(() => localStorage.getItem('peon:token'), null);
      expect('no queda sesión guardada', token === null, String(token));
    },
  },
  {
    nombre: 'layout W-CAT-10 el documento nunca se desplaza',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect }) {
      const r = await s.page.evaluate(() => {
        window.scrollTo(0, 500);
        const se = document.scrollingElement;
        return {
          scrollTop: se ? se.scrollTop : -1,
          html: document.documentElement.scrollTop,
          body: document.body.scrollTop,
          overflowHtml: getComputedStyle(document.documentElement).overflow,
          overflowBody: getComputedStyle(document.body).overflow,
          sobra: se ? se.scrollHeight - innerHeight : -1,
        };
      }, null);
      expect('document.scrollingElement.scrollTop es 0', r.scrollTop === 0, String(r.scrollTop));
      expect('html.scrollTop es 0', r.html === 0, String(r.html));
      expect('body.scrollTop es 0', r.body === 0, String(r.body));
      expect('html sin scroll', ['hidden', 'clip'].includes(r.overflowHtml), r.overflowHtml);
      expect('body sin scroll', ['hidden', 'clip'].includes(r.overflowBody), r.overflowBody);
      expect('el documento mide la ventana', r.sobra <= 0, String(r.sobra));
    },
  },
], {
  antes: async () => {
    api = await arrancarApiPrueba();
    s = await abrir('index.html', { api: api.base });
  },
  despues: async () => {
    await s?.cerrar();
    await api?.apagar();
  },
});
