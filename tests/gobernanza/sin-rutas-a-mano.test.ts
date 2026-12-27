// @contexto INDICE.md · agents/specs/foundation/80-public-controllers.md
// sin-rutas-a-mano.test.ts — el front habla con el API SOLO por las operaciones del controller genérico.
//
//   W-CTRL-03  ningún archivo de `src/` ni de `view/` escribe una ruta a mano (`'GET', 'noticias/…'`), llama a un
//              cliente por camino (`cliente.call('…')`) ni usa una función `api(…)`
//   W-CTRL-04  los únicos `fetch` y canales en vivo (EventSource, WebSocket) son los de una lista CERRADA, cada uno con
//              su motivo: un `fetch` nuevo, aunque sea al API, falla aquí
//
// Si hace falta hablar con el API: se declara la operación en `api-peon` (con su entrada y su salida) y se usa por
// `llamar((ops) => ops['peon.<operación>'](…))`. Si hace falta otro `fetch` que NO es del API, se añade a la lista con su motivo.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';

const RAIZ = Deno.cwd();
const CARPETAS = ['src', 'view'];
const SALTAR = new Set(['types', 'assets', 'node_modules']);

/** Los únicos accesos a red que no pasan por una operación del API, cada uno con su motivo. */
const PERMITIDOS: { archivo: string; patron: RegExp; cantidad: number; motivo: string }[] = [
  { archivo: 'src/js/core/controllers.ts', patron: /\bfetch\s*\(/g, cantidad: 1, motivo: 'el manifiesto de controllers (GET public-controllers): es lo que PERMITE llamar a las operaciones' },
  { archivo: 'src/js/core/api.ts', patron: /\bfetch\s*\(/g, cantidad: 1, motivo: '`api-public.json`: un archivo estático del front con la dirección pública del API (no es una ruta del API)' },
  { archivo: 'src/js/core/api.ts', patron: /new\s+EventSource\s*\(/g, cantidad: 1, motivo: 'el canal SSE: EventSource no manda cabeceras, así que entra con un pase de un solo uso que se pide por la operación `ws.pase`' },
  { archivo: 'src/js/core/ws.ts', patron: /new\s+WebSocket\s*\(/g, cantidad: 1, motivo: 'el canal WebSocket: no manda cabeceras, así que entra con un pase de un solo uso que se pide por la operación `ws.pase`' },
  { archivo: 'src/js/core/piezas-redes.ts', patron: /\bfetch\s*\(/g, cantidad: 1, motivo: 'la imagen de una pieza para redes (un recurso estático, no el API)' },
  { archivo: 'src/utils/build.ts', patron: /\bfetch\s*\(/g, cantidad: 1, motivo: 'el grafo del kit en su CDN, al construir (no corre en el navegador)' },
  { archivo: 'view/demo/components/peon-galeria.ts', patron: /\bfetch\s*\(/g, cantidad: 2, motivo: 'los manifiestos de las demos del kit en su CDN' },
];

/** Accesos a red que nunca se permiten fuera de la lista (sin cantidad: ninguno). */
const RED = [/\bfetch\s*\(/g, /new\s+EventSource\s*\(/g, /new\s+WebSocket\s*\(/g, /\bXMLHttpRequest\b/g, /\bsendBeacon\s*\(/g];

/** Lo que delata una ruta escrita a mano. */
const A_MANO: { nombre: string; patron: RegExp }[] = [
  { nombre: "método y ruta literales (`'GET', 'ruta'`)", patron: /['"`](GET|POST|PUT|DELETE|PATCH)['"`]\s*,\s*['"`]/g },
  { nombre: 'una función `api(…)`', patron: /(^|[^\w.$])api\s*(<[^>(]*>)?\s*\(/g },
  { nombre: 'importar `api` de core/api', patron: /import\s*(type\s*)?\{[^}]*\bapi\b[^}]*\}\s*from\s*['"`][^'"`]*api(\.js)?['"`]/g },
  { nombre: 'llamar a un cliente por camino (`.call(…)`)', patron: /\.call\s*(<[^>(]*>)?\s*\(\s*['"`]/g },
];

/** Los `.ts` de `src/` y `view/` (sin tipos generados ni assets). */
function archivos(dir: string): string[] {
  const salida: string[] = [];
  for (const nombre of readdirSync(dir)) {
    if (SALTAR.has(nombre)) continue;
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) salida.push(...archivos(ruta));
    else if (/\.ts$/.test(nombre) && !/\.d\.ts$/.test(nombre)) salida.push(ruta);
  }
  return salida;
}

/** El código sin comentarios (los comentarios nombran rutas y `fetch` para explicar, no para usarlos). */
function sinComentarios(codigo: string): string {
  return codigo.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

const unix = (ruta: string) => relative(RAIZ, ruta).split('\\').join('/');
const todos = CARPETAS.flatMap((c) => archivos(join(RAIZ, c))).map((ruta) => ({ ruta: unix(ruta), codigo: sinComentarios(readFileSync(ruta, 'utf8')) }));
const veces = (codigo: string, patron: RegExp): number => [...codigo.matchAll(patron)].length;

export default definirPruebas([
  {
    nombre: 'controllers W-CTRL-03 ninguna ruta del API escrita a mano en src ni en view',
    categoria: 'what',
    correr({ expect }) {
      const hallazgos: string[] = [];
      for (const { ruta, codigo } of todos) {
        for (const { nombre, patron } of A_MANO) {
          const n = veces(codigo, patron);
          if (n) hallazgos.push(`${ruta}: ${n} × ${nombre}`);
        }
      }
      expect('el front no escribe rutas del API a mano (usa las operaciones del controller)', hallazgos.length === 0, hallazgos.join(' | '));
    },
  },
  {
    nombre: 'controllers W-CTRL-04 los fetch y los canales en vivo son los de la lista cerrada, con su motivo',
    categoria: 'what',
    correr({ expect }) {
      const hallazgos: string[] = [];
      for (const { ruta, codigo } of todos) {
        for (const patron of RED) {
          const hay = veces(codigo, patron);
          if (!hay) continue;
          const permitidos = PERMITIDOS.filter((p) => p.archivo === ruta && p.patron.source === patron.source);
          const permitido = permitidos.reduce((a, p) => a + p.cantidad, 0);
          if (hay !== permitido) hallazgos.push(`${ruta}: ${hay} × ${patron.source} y la lista cerrada permite ${permitido}`);
        }
      }
      expect('no hay más acceso a red que el de la lista cerrada', hallazgos.length === 0, hallazgos.join(' | '));
    },
  },
  {
    nombre: 'controllers W-CTRL-04 cada entrada de la lista cerrada existe y trae su motivo',
    categoria: 'what',
    correr({ expect }) {
      const problemas: string[] = [];
      for (const p of PERMITIDOS) {
        const archivo = todos.find((t) => t.ruta === p.archivo);
        if (!archivo) problemas.push(`${p.archivo}: ya no existe (quítalo de la lista)`);
        else if (veces(archivo.codigo, p.patron) !== p.cantidad) problemas.push(`${p.archivo}: ya no tiene ${p.cantidad} × ${p.patron.source} (ajusta la lista)`);
        if (p.motivo.trim().length < 20) problemas.push(`${p.archivo}: el motivo no explica nada`);
      }
      expect('la lista cerrada no tiene entradas muertas ni sin motivo', problemas.length === 0, problemas.join(' | '));
    },
  },
]);
