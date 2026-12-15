// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * servidor.ts — autoservidor estático de la app para los e2e (convención de puertos del kit).
 *
 *   - `E2E_BASE_URL` fijada → no se levanta nada (servidor externo).
 *   - Si no, puerto `E2E_PORT` (default 8851; 8850+ = front e2e, 8800-8849 = APIs). Si ese puerto ya
 *     sirve ESTA app (el mismo `index.html` y el mismo build), se REUSA y se deja vivo (no se mata lo
 *     que no se encendió). Si sirve otra cosa, se busca el siguiente puerto libre. Si está ocupado por
 *     otra cosa, sube hasta +50.
 *
 * OJO: «sirve ESTA app» se comprueba (el `index.html` y las huellas del build). Sin esa comprobación el
 * runner se enganchaba al servidor de OTRO repo/app que estaba vivo en el mismo puerto (en una máquina
 * con varias pruebas a la vez) y los e2e fallaban con errores que no eran del front.
 */
import { join } from 'node:path';
import { serveDir } from '@std/http/file-server';
import type { Servidor } from './schemas.js';

/** El texto que sirve ese servidor para una ruta (o `null` si no hay nadie o no lo sirve). */
async function servidoDe(url: string, ruta: string): Promise<string | null> {
  try {
    const r = await fetch(`${url}${ruta}`, { signal: AbortSignal.timeout(1500) });
    if (!r.ok) return null;
    return await r.text();
  } catch {
    return null;
  }
}

/** El texto de un fichero local (o `''` si no está). */
async function localDe(raiz: string, ruta: string): Promise<string> {
  try {
    return await Deno.readTextFile(join(raiz, ruta));
  } catch {
    return '';
  }
}

/** ¿El servidor de `url` sirve ESTA app (el mismo `index.html` y el mismo build)? */
async function sirveEstaApp(url: string, raiz: string): Promise<boolean> {
  const indice = await servidoDe(url, 'index.html');
  if (indice === null) return false;
  if (indice !== await localDe(raiz, 'index.html')) return false;
  const huellas = await servidoDe(url, 'dist/cdn/asset-hashes.json');
  if (huellas === null) return false;
  return huellas === await localDe(raiz, 'dist/cdn/asset-hashes.json');
}

export async function asegurarServidor(raiz: string): Promise<Servidor> {
  const externa = Deno.env.get('E2E_BASE_URL');
  if (externa) return { base: externa.replace(/\/?$/, '/'), apagar: async () => {} };
  const base0 = Number(Deno.env.get('E2E_PORT') ?? 8851);
  for (let port = base0; port <= base0 + 50; port++) {
    const url = `http://127.0.0.1:${port}/`;
    if (await sirveEstaApp(url, raiz)) {
      console.log(`[e2e] reuso el servidor vivo en ${url} (sirve esta app; no lo apago al final)`);
      return { base: url, apagar: async () => {} };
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
