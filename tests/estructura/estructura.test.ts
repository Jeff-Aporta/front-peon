// @contexto AGENTS.md · agents/specs/foundation/10-plataforma.md
// estructura.test.ts — la ESTRUCTURA del repo: los assets de la app viven en `src/assets/`, las specs en
// `agents/specs/` y no queda ninguna carpeta temporal en el repo (el detector `check-estructura.mjs` lo exige).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';

const RAIZ = Deno.cwd();
const leer = (rel: string) => readFileSync(join(RAIZ, rel), 'utf8');

export default definirPruebas([
  {
    nombre: 'estructura los assets de la app están en src/assets/ (no hay assets/ en la raíz)',
    categoria: 'what',
    correr({ expect }) {
      expect('no hay assets/ en la raíz', !existsSync(join(RAIZ, 'assets')));
      expect('la carpeta de assets está en src/assets/', existsSync(join(RAIZ, 'src', 'assets')));
      expect('con los iconos y la herramienta de descarga', existsSync(join(RAIZ, 'src', 'assets', 'iconify')) && existsSync(join(RAIZ, 'src', 'assets', 'dl.js')));
    },
  },
  {
    nombre: 'estructura el HTML y el arranque apuntan a los assets de src/assets/',
    categoria: 'what',
    correr({ expect }) {
      expect('el icono de la pestaña sale de src/assets/', leer('index.html').includes('./src/assets/logo-96.png'));
      expect('el arranque declara la base de los iconos de la app', leer(join('dist', 'cdn', 'boot.js')).includes('src/assets/iconify/'));
    },
  },
  {
    nombre: 'estructura las specs viven en agents/specs/ (no hay specs/ en la raíz)',
    categoria: 'what',
    correr({ expect }) {
      expect('no hay specs/ en la raíz', !existsSync(join(RAIZ, 'specs')));
      expect('las specs están en agents/specs/', existsSync(join(RAIZ, 'agents', 'specs', 'README.md')));
    },
  },
  {
    nombre: 'estructura las carpetas temporales se ignoran (el build las crea, el repo no las versiona)',
    categoria: 'what',
    correr({ expect }) {
      const ignorado = leer('.gitignore');
      for (const tmp of ['.tmp/', '.tmp-scss/']) {
        expect(`${tmp} está en .gitignore`, ignorado.split('\n').some((l) => l.trim() === tmp));
      }
    },
  },
]);
