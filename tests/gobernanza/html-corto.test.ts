// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * html-corto.test.ts — toda página HTML del repo cabe en 40 líneas, sin comentarios ni `<style>` en línea.
 *
 * Una página solo declara: metadatos, `boot.js`, sus hojas, sus módulos y su marcado corto. Los estilos van a
 * `src/styles/` (SCSS), los guiones a `src/js/` (TS, compilado a `dist/`) y los comentarios, al código o a la spec.
 *
 *   W-HC-01  el control ve una página larga, una con comentario y una con `<style>`
 *   W-HC-02  las páginas del repo caben en 40 líneas (salvo EXCEPCIONES, cada una con su motivo)
 *   W-HC-03  todo fichero local que pide una página existe (ninguna ruta rota)
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';

const RAIZ = Deno.cwd();
const TOPE = 40;
/** ruta → motivo. Un documento para imprimir o un correo; una página normal no entra aquí. */
const EXCEPCIONES: Record<string, string> = {};

const largo = (texto: string): number => texto.trimEnd().split('\n').length;

function incumplimientos(ruta: string, texto: string): string[] {
  const fallos: string[] = [];
  if (largo(texto) > TOPE) fallos.push(`${ruta}: ${largo(texto)} líneas (tope ${TOPE})`);
  if (texto.includes('<!--')) fallos.push(`${ruta}: lleva comentarios`);
  if (/<style[\s>]/i.test(texto)) fallos.push(`${ruta}: lleva <style> en línea`);
  return fallos;
}

/** Las rutas locales (relativas) que pide una página con `src` o `href`, sin el sello `?v=`. */
const locales = (texto: string): string[] => [...texto.matchAll(/\s(?:src|href)="(\.[^"?#]*)(?:[?#][^"]*)?"/g)].map((m) => m[1]!);

async function paginas(): Promise<string[]> {
  const git = await new Deno.Command('git', { args: ['ls-files', '*.html'], cwd: RAIZ }).output();
  return new TextDecoder().decode(git.stdout).split('\n').filter((f) => f && !/(^|\/)(dist|vendor|node_modules)\//.test(f));
}

export default definirPruebas([
  {
    nombre: 'W-HC-01 html-corto el control ve una página larga, una con comentario y una con <style>',
    categoria: 'how',
    correr({ expect }) {
      expect('en el tope pasa', incumplimientos('a.html', '<p>\n'.repeat(TOPE)).length === 0, 'marca una página que cabe');
      expect('una línea más falla', incumplimientos('a.html', '<p>\n'.repeat(TOPE + 1)).length === 1, 'no ve la página larga');
      expect('un comentario falla', incumplimientos('a.html', '<!-- x -->').length === 1, 'no ve el comentario');
      expect('un <style> falla', incumplimientos('a.html', '<style>p{}</style>').length === 1, 'no ve el estilo en línea');
    },
  },
  {
    nombre: 'W-HC-02 html-corto las páginas del repo caben en 40 líneas, sin comentarios ni estilos en línea',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await paginas();
      expect('se ven las páginas del repo', lista.length >= 4, `solo ${lista.length}`);
      for (const ruta of Object.keys(EXCEPCIONES)) expect(`la excepción ${ruta} existe`, lista.includes(ruta), 'excepción de una página que no existe');
      const fallos = lista.filter((f) => !(f in EXCEPCIONES)).flatMap((f) => incumplimientos(f, readFileSync(join(RAIZ, f), 'utf8')));
      expect('todas las páginas son cortas', fallos.length === 0, fallos.join(' | '));
    },
  },
  {
    nombre: 'W-HC-03 html-corto todo fichero local que pide una página existe',
    categoria: 'what',
    async correr({ expect }) {
      expect('ve las rutas locales', locales('<script src="./a.js?v=1"></script><link href="../b.css">').join() === './a.js,../b.css', 'no las ve');
      const rotas: string[] = [];
      for (const pagina of await paginas()) {
        for (const ruta of locales(readFileSync(join(RAIZ, pagina), 'utf8'))) {
          if (!existsSync(join(RAIZ, dirname(pagina), ruta))) rotas.push(`${pagina} → ${ruta}`);
        }
      }
      expect('ninguna ruta rota', rotas.length === 0, rotas.join(' | '));
    },
  },
]);
