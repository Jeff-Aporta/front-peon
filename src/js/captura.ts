// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * captura.ts — la ventana de captura asistida de `captura.html` (Peón en Marcha).
 *
 * Recibe el texto visible de la página oficial (por postMessage, desde el marcador), lo manda a la API para que lo
 * lea y guarda el puesto de la persona que se elija. Script plano (IIFE): `captura.html` es una página suelta que no
 * arranca la app ni entra en su registro de componentes.
 */
(function () {
  type Persona = { ref: string; nombres: string; apellidos: string; puesto?: string | null };
  type Puesto = { nombre: string; direccion?: string | null; municipio?: string | null; departamento?: string | null; mesa?: string | null };
  type RespuestaTexto = { encontrado?: boolean; aviso?: string; puesto: Puesto; oficial?: { nombre: string } };

  const token = (): string => localStorage.getItem('peon:token') || '';

  /**
   * A qué API se habla. Es la MISMA búsqueda que hace la app (core/api.ts): primero lo que ya está elegido,
   * después la API local si estamos en localhost y, al final, la relativa (el nginx del VPS). Se prueba cada
   * una con GET /info y se usa la primera que conteste.
   */
  function candidates(): string[] {
    const list: string[] = [];
    // 1. la API que la app está usando ahora mismo (la publica la app en 'peon:api-base'); es la que va a
    //    contestar, y la única que se sabe cuando esta ventanita se abre desde la página oficial.
    const inUse = localStorage.getItem('peon:api-base');
    if (inUse) list.push(inUse.replace(/\/$/, ''));
    // 2. lo que la persona haya elegido a mano, o lo que quedó elegido en esta pestaña
    const saved = sessionStorage.getItem('peon:api-elegida') || localStorage.getItem('peon:api');
    if (saved) list.push(saved.replace(/\/$/, ''));
    // 3. la API local, si estamos en localhost
    const host = location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
      list.push(`http://${host === '[::1]' ? 'localhost' : host}:8098/api`);
    }
    // 4. la relativa (el nginx del VPS sirve /peon/ y /peon/api/)
    list.push('./api');
    return list.filter((base, i) => base && list.indexOf(base) === i);
  }

  let apiBase: string | null = null;

  async function chooseBase(): Promise<string | null> {
    if (apiBase) return apiBase;
    for (const base of candidates()) {
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 2500);
        const r = await fetch(`${base}/info`, { method: 'GET', signal: ctl.signal, cache: 'no-store' });
        clearTimeout(timer);
        if (r.ok) {
          apiBase = base;
          return base;
        }
      } catch {
        // esta no sirve: se prueba la siguiente
      }
    }
    return null;
  }

  async function ask<T>(route: string, options?: RequestInit): Promise<T> {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    const t = token();
    if (t) headers.authorization = `Bearer ${t}`;
    const base = await chooseBase();
    if (!base) throw new Error('no se encontró la API');
    const r = await fetch(`${base}/${route}`, { headers, ...options });
    const text = await r.text();
    let data: { error?: string };
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
    if (!r.ok) throw new Error((data && data.error) || `Error ${r.status}`);
    return data as T;
  }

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
      const list = await ask<Persona[]>('personas?limite=200');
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
      if (!token()) {
        notify('No hay sesión abierta en este navegador. Entra en la app (peon en marcha) y vuelve a usar el marcador.', 'mal');
        return;
      }
      const r = await ask<RespuestaTexto>('puesto/texto', { method: 'POST', body: JSON.stringify({ texto: text }) });
      if (!r.encontrado) {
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
          municipio: place.municipio || null,
          departamento: place.departamento || null,
          mesa: place.mesa || null,
        },
      };
      await ask(`personas/${encodeURIComponent(ref)}/puesto`, { method: 'POST', body: JSON.stringify(body) });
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
