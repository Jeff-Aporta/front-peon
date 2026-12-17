// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * servidor.ts — autoservidor estático de la app para los e2e (convención de puertos del kit).
 *
 *   - `E2E_BASE_URL` fijada → no se levanta nada (servidor externo).
 *   - Si no, puerto `E2E_PORT` (default 8851; 8850+ = front e2e, 8800-8849 = APIs). Si ese puerto ya
 *     responde, se REUSA **solo si sirve ESTE árbol** y se deja vivo (no se mata lo que no se encendió).
 *     Si no, se levanta (dueño) y se apaga al terminar. Si está ocupado por otra cosa, sube hasta +50.
 */
import { serveDir } from '@std/http/file-server';
import { join } from 'node:path';
import type { Servidor } from './schemas.js';

const vivo = async (url: string) => {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(1500) });
    await r.body?.cancel();
    return r.status < 500;
  } catch {
    return false;
  }
};

/**
 * ¿El servidor vivo de `url` sirve ESTE árbol?
 *
 * Se compara el `index.html` que sirve con el del árbol local. Si no son el mismo, ese servidor es de
 * OTRO clon (típicamente el worktree de otro agente) y sus ficheros pueden desaparecer en mitad de la
 * corrida —su build borra los chunks con hash—: la app deja de arrancar y los e2e mueren con «no se
 * cumplió … data-app-ready». Con un servidor ajeno no se puede probar nada: se levanta el nuestro.
 */
const sirveEsteArbol = async (url: string, raiz: string): Promise<boolean> => {
  try {
    const local = await Deno.readTextFile(join(raiz, 'index.html'));
    const r = await fetch(`${url}index.html`, { signal: AbortSignal.timeout(3000) });
    if (!r.ok) return false;
    return (await r.text()) === local;
  } catch {
    return false;
  }
};



export async function asegurarServidor(raiz: string): Promise<Servidor> {
  const externa = Deno.env.get('E2E_BASE_URL');
  if (externa) return { base: externa.replace(/\/?$/, '/'), apagar: async () => {} };
  const base0 = Number(Deno.env.get('E2E_PORT') ?? 8851);
  for (let port = base0; port <= base0 + 50; port++) {
    const url = `http://127.0.0.1:${port}/`;
    if (await vivo(`${url}index.html`)) {
      if (await sirveEsteArbol(url, raiz)) {
        console.log(`[e2e] reuso el servidor vivo en ${url} (sirve este arbol)`);
        return { base: url, apagar: async () => {} };
      }
      console.log(`[e2e] el servidor vivo en ${url} sirve OTRO arbol: no lo reutilizo (sigo al siguiente puerto)`);
      continue;
    }
    try {
      const ac = new AbortController();
      const srv = Deno.serve({ port, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) => serveDir(req, { fsRoot: raiz, quiet: true }));
      console.log(`[e2e] servidor propio en ${url}`);
      return {
        base: url,
        apagar: async () => {
          ac.abort();
          await srv.finished;
        },
      };
    } catch {
      /* puerto ocupado por otra cosa: el siguiente */
    }
  }
  throw new Error(`[e2e] sin puerto libre entre ${base0} y ${base0 + 50}`);
}
