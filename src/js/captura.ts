// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * captura.ts — la ventana de captura asistida de `captura.html` (Peón en Marcha).
 *
 * Recibe el texto visible de la página oficial (por postMessage, desde el marcador), lo manda a la API para que lo
 * lea y guarda el puesto de la persona que se elija. Script plano (IIFE): `captura.html` es una página suelta que no
 * arranca la app ni entra en su registro de componentes.
 */
import { adoptarBase, llamar, sesion } from './core/api.js';
import type { SalidaDe } from './core/schemas.js';

(function () {
  type RespuestaTexto = SalidaDe<'peon.puesto.texto'>;
  type Puesto = RespuestaTexto['puesto'];

  /**
   * A qué API se habla: la MISMA elección que hace la app (core/api.ts). Lo primero es la API que la app está usando
   * ahora mismo (la publica en 'peon:api-base'): es la que va a contestar, y la única que se sabe cuando esta ventanita
   * se abre desde la página oficial. Si no responde, se sigue con la búsqueda de siempre.
   */
  const enUso = localStorage.getItem('peon:api-base');
  const listo: Promise<boolean> = enUso ? adoptarBase(enUso) : Promise.resolve(false);

  const byId = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
  const msg = byId<HTMLDivElement>('msg');
  const form = byId<HTMLDivElement>('form');
  const fields = byId<HTMLDivElement>('datos');
  const select = byId<HTMLSelectElement>('persona');
  const button = byId<HTMLButtonElement>('guardar');
  let place: Puesto | null = null;

  function notify(text: string, kind: string): void {
    msg.textContent = text;
    msg.className = `msg ${kind}`;
  }

  async function loadPeople(): Promise<void> {
    try {
      await listo;
      const list = await llamar((ops) => ops['peon.personas.listar']({ limite: 200 }));
      select.innerHTML = '';
      if (!list.length) {
        const empty = document.createElement('option');
        empty.textContent = 'No hay personas registradas';
        empty.value = '';
        select.appendChild(empty);
        button.disabled = true;
        return;
      }
      for (const p of list) {
        const option = document.createElement('option');
        option.value = p.ref;
        option.textContent = `${p.nombres} ${p.apellidos}${p.puesto ? ` (puesto: ${p.puesto})` : ''}`;
        select.appendChild(option);
      }
    } catch (e) {
      notify(`No se pudieron cargar las personas: ${(e as Error).message}. ¿Abriste la app y entraste con tu cuenta?`, 'mal');
    }
  }

  async function receive(text: string): Promise<void> {
    try {
      if (!sesion.token) {
        notify('No hay sesión abierta en este navegador. Entra en la app (peon en marcha) y vuelve a usar el marcador.', 'mal');
        return;
      }
      await listo;
      const r = await llamar((ops) => ops['peon.puesto.texto']({ texto: text }));
      if (!r.encontrado || !r.puesto) {
        // La API ya trae el aviso; si no, se pone el de la app. No se repite dos veces.
        notify(r.aviso || 'No se encontró un puesto de votación en ese texto.', 'mal');
        return;
      }
      const found = r.puesto;
      place = found;
      fields.innerHTML = '';
      const rows: [string, string | null | undefined][] = [
        ['Puesto', found.nombre],
        ['Dirección', found.direccion],
        ['Municipio', found.municipio],
        ['Departamento', found.departamento],
        ['Mesa', found.mesa],
      ];
      for (const [label, value] of rows) {
        const b = document.createElement('b');
        b.textContent = label;
        const d = document.createElement('div');
        d.textContent = value || '—';
        fields.appendChild(b);
        fields.appendChild(d);
      }
      form.hidden = false;
      notify(r.oficial ? `Puesto encontrado. Coincide con el catálogo oficial: ${r.oficial.nombre}.` : 'Puesto encontrado.', 'ok');
      await loadPeople();
    } catch (e) {
      notify(`No se pudo leer el texto: ${(e as Error).message}`, 'mal');
    }
  }

  button.addEventListener('click', async () => {
    const ref = select.value;
    if (!ref || !place) return;
    button.disabled = true;
    try {
      const body = {
        puestoManual: {
          nombre: place.nombre,
          direccion: place.direccion || null,
          ...(place.municipio ? { municipio: place.municipio } : {}),
          departamento: place.departamento || null,
          mesa: place.mesa || null,
        },
      };
      await llamar((ops) => ops['peon.personas.guardarPuesto'](body, { ref }));
      notify('Puesto guardado.', 'ok');
      button.textContent = 'Guardado';
    } catch (e) {
      notify(`No se pudo guardar: ${(e as Error).message}`, 'mal');
      button.disabled = false;
    }
  });

  // El marcador avisa que está listo; esta ventana pide el texto y lo recibe.
  const askText = () => {
    try {
      window.opener.postMessage({ tipo: 'peon:censo:pedir' }, '*');
    } catch {
      // sin ventana que abrir
    }
  };
  window.addEventListener('message', (ev: MessageEvent) => {
    const d = ev.data;
    if (!d) return;
    if (d.tipo === 'peon:censo:listo') {
      // el marcador ya está escuchando: se vuelve a pedir
      askText();
      return;
    }
    if (d.tipo !== 'peon:censo') return;
    void receive(String(d.texto || ''));
  });
  if (window.opener && window.opener !== window) {
    notify('Esperando el resultado de la página oficial…', 'espera');
    askText();
  } else {
    notify('Abre el marcador «Peón: puesto» en la página de la Registraduría. Esta ventana espera el resultado.', 'espera');
  }
})();
