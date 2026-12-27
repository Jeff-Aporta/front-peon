// @contexto HANDOFF.md
/**
 * sonda-servidor.test.ts — cómo decide el front que un servidor está vivo (WHAT).
 *
 *   W-CTRL-20  un servidor que contesta a tiempo pero manda el manifiesto despacio (red lenta) cuenta como vivo
 *   W-CTRL-21  un servidor que no contesta dentro del límite no deja esperando a la app
 */
import { definirPruebas } from '@iswc/pruebas';
import { manifiestoDe } from '../../src/js/core/controllers.ts';

const LIMITE_MS = 300;

/** Un API de mentira: contesta tras `contestaMs` y manda el cuerpo tras `cuerpoMs` más. */
function servidor(contestaMs: number, cuerpoMs: number, manifiesto: string): { base: string; cerrar: () => Promise<void> } {
  const esperar = (ms: number): Promise<void> => new Promise((ok) => setTimeout(ok, ms));
  const s = Deno.serve({ port: 0, hostname: '127.0.0.1', onListen: () => {} }, async () => {
    await esperar(contestaMs);
    const cuerpo = new ReadableStream<Uint8Array>({
      async start(c) {
        c.enqueue(new TextEncoder().encode(manifiesto.slice(0, 10)));
        await esperar(cuerpoMs);
        c.enqueue(new TextEncoder().encode(manifiesto.slice(10)));
        c.close();
      },
    });
    return new Response(cuerpo, { headers: { 'content-type': 'application/json' } });
  });
  return { base: `http://127.0.0.1:${s.addr.port}/api`, cerrar: () => s.shutdown() };
}

const MANIFIESTO = JSON.stringify({ version: 'v1', nucleo: 'public-controllers/core.js', modulos: [] });

export default definirPruebas([
  {
    nombre: 'controllers W-CTRL-20 con la red lenta, un servidor que contesta cuenta como vivo',
    categoria: 'what',
    async correr({ eq }) {
      const s = servidor(0, LIMITE_MS * 3, MANIFIESTO);
      try {
        eq('el manifiesto llega entero', (await manifiestoDe(s.base, LIMITE_MS)).version, 'v1');
      } finally {
        await s.cerrar();
      }
    },
  },
  {
    nombre: 'controllers W-CTRL-21 un servidor que no contesta a tiempo se descarta',
    categoria: 'what',
    async correr({ expect }) {
      const s = servidor(LIMITE_MS * 4, 0, MANIFIESTO);
      const t0 = Date.now();
      const contesto = await manifiestoDe(s.base, LIMITE_MS).then(() => true, () => false);
      expect('se descarta', !contesto, 'se dio por vivo');
      expect('sin esperar de más', Date.now() - t0 < LIMITE_MS * 3, `tardó ${Date.now() - t0} ms`);
      await s.cerrar();
    },
  },
]);
