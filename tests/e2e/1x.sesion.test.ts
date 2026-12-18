// @contexto HANDOFF.md §3 (gate del front: e2e con sesión) · AGENTS.md
/**
 * Sesión REAL contra la API de prueba (`scripts/gate/e2e/api-prueba.ts`: `api-peon` con base
 * temporal, puerto 8198, `ADMIN_CLAVE=prueba-e2e` y fuente de puestos «replica»).
 *
 * Afirma, en la UI real del navegador:
 *   · entrar desde el desplegable `iswc-session-menu` (cédula + clave) y que el menú muestre el nombre;
 *   · registrar una persona (cédula, nombres, apellidos y autorización marcada) y verla en Registros;
 *   · abrir su ficha desde la tabla y ver la pestaña Votación con el puesto «verificado»;
 *   · a 375 px la barra inferior tiene como máximo 5 botones y «Menú» abre el cajón;
 *   · salir desde el menú de sesión y comprobar que las vistas protegidas desaparecen;
 *   · que el documento nunca se desplaza (`document.scrollingElement.scrollTop` siempre 0).
 *
 * Sin dormir: cada paso espera por condición (el harness trae `esperar`, `esperarEn`, `esperarAusente`
 * y `esperarTexto`).
 */
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';
import { abrir, actuar, esperar, esperarAusente, esperarEn, esperarTexto, redimensionar } from '../../scripts/gate/e2e/harness.ts';
import { arrancarApiPrueba } from '../../scripts/gate/e2e/api-prueba.ts';
import type { ApiPrueba } from '../../scripts/gate/e2e/api-prueba.ts';

/** Administrador raíz que siembra la API de prueba (su clave es `ADMIN_CLAVE`). */
const CEDULA = '1094955981';
const CLAVE = 'prueba-e2e';
/** Persona que se registra: con la réplica, esta cédula siempre devuelve un puesto. */
const CEDULA_PERSONA = '41900123';
const NOMBRES = 'Ana Maria';
const APELLIDOS = 'Restrepo Alvarez';

let s: Awaited<ReturnType<typeof abrir>>;
let api: ApiPrueba | undefined;

export default definirPruebas([
  {
    nombre: 'sesión W-CAT-05 entrar desde el desplegable y ver el nombre',
    categoria: 'what',
    async correr({ expect }) {
      // El shell está pintado y el menú de sesión está en el pie del panel.
      await esperar(s.page, () => !!document.querySelector('peon-app')?.shadowRoot?.querySelector('iswc-session-menu'));
      // Con el CDN lento, el clic puede llegar antes de que el kit defina el menú (y `show()` no existiría).
      await esperar(s.page, () => ['iswc-session-menu', 'iswc-login-dropdown', 'iswc-login'].every((t) => !!customElements.get(t)), 45_000);
      // El desplegable de sesión del panel: el botón «Entrar» abre el acceso del kit.
      // Se reintenta: si el desplegable se abre solo al arrancar, el primer clic lo cierra.
      for (let i = 0; i < 4; i++) {
        await actuar(s.page, { tipo: 'clic', selector: 'iswc-button.entrar-ancho' });
        try {
          await esperarEn(s.page, 'iswc-login-dropdown[open]', 4_000);
          break;
        } catch (e) {
          if (i === 3) throw e;
        }
      }
      // Cédula y clave en el formulario del kit (`iswc-login` dentro del desplegable).
      await actuar(s.page, { tipo: 'valor', selector: '#username', valor: CEDULA });
      await actuar(s.page, { tipo: 'valor', selector: '#password', valor: CLAVE });
      await actuar(s.page, { tipo: 'clic', selector: '#btnSubmit' });
      // Con sesión, el menú muestra el nombre.
      await esperarEn(s.page, 'iswc-session-menu[logged]');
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
    async correr({ expect }) {
      // Vista «Registrar» (en el menú del panel, solo con sesión).
      await actuar(s.page, { tipo: 'clic', selector: 'button.item[data-vista="registro"]' });
      await esperarEn(s.page, 'iswc-masked-input[data-campo="cedula"]');
      await actuar(s.page, { tipo: 'valor', selector: 'iswc-masked-input[data-campo="cedula"]', valor: CEDULA_PERSONA });
      await actuar(s.page, { tipo: 'valor', selector: 'iswc-input[data-campo="nombres"]', valor: NOMBRES });
      await actuar(s.page, { tipo: 'valor', selector: 'iswc-input[data-campo="apellidos"]', valor: APELLIDOS });
      await actuar(s.page, { tipo: 'marcado', selector: 'iswc-checkbox[data-campo="consentimiento"]', valor: true });
      await actuar(s.page, { tipo: 'clic', selector: 'iswc-button[data-guardar]' });
      // Guardado: la pantalla ofrece la ficha del último registro.
      await esperarTexto(s.page, 'span[data-ultimo]');
      const aviso = await esperarTexto(s.page, 'iswc-toast');
      expect('avisa que quedó registrada', aviso.includes('registrada'), aviso.slice(0, 160));
      // Y la persona aparece en «Registros».
      await actuar(s.page, { tipo: 'clic', selector: 'button.item[data-vista="listado"]' });
      await esperarEn(s.page, 'iswc-data-grid');
      await esperarEn(s.page, '.cell[data-field="nombre"]');
      const tabla = await actuar(s.page, { tipo: 'texto', selector: 'iswc-data-grid' });
      expect('la persona aparece en la tabla', tabla.texto.includes(`${NOMBRES} ${APELLIDOS}`), tabla.texto.slice(0, 200));
    },
  },
  {
    nombre: 'sesión W-CAT-07 la ficha de la persona muestra el puesto verificado',
    categoria: 'what',
    async correr({ expect }) {
      // Clic en la fila de la tabla → se abre la ficha (cajón derecho).
      await actuar(s.page, { tipo: 'clic', selector: '.cell[data-field="nombre"]' });
      await esperarEn(s.page, 'peon-ficha-persona');
      await esperarEn(s.page, 'iswc-tab[panel="votacion"]');
      await actuar(s.page, { tipo: 'clic', selector: 'iswc-tab[panel="votacion"]' });
      await esperarEn(s.page, '.puesto[data-estado="verificado"]');
      const ficha = await actuar(s.page, { tipo: 'texto', selector: 'peon-ficha-persona' });
      expect('el puesto sale verificado', ficha.texto.includes('Verificado'), ficha.texto.slice(0, 200));
      expect('sale el puesto de la cédula', ficha.texto.includes('Coliseo'), ficha.texto.slice(0, 200));
      // Se cierra la ficha para no dejar el cajón encima de lo que sigue.
      await actuar(s.page, { tipo: 'clic', selector: 'iswc-button.close-btn', dentro: 'iswc-drawer.ficha' });
      await esperarAusente(s.page, 'iswc-drawer.ficha[open]');
    },
  },
  {
    nombre: 'sesión W-CAT-08 a 375 px la barra inferior tiene 5 botones y «Menú» abre el cajón',
    categoria: 'what',
    async correr({ expect }) {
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
    async correr({ expect }) {
      // El menú de sesión (no el del acceso): el desplegable de la sesión ya iniciada.
      await actuar(s.page, { tipo: 'clic', selector: 'iswc-button.trigger', dentro: 'iswc-dropdown.menu' });
      await esperarEn(s.page, 'iswc-dropdown-item.logout');
      await actuar(s.page, { tipo: 'clic', selector: 'iswc-dropdown-item.logout' });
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
