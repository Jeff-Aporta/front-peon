// @contexto AGENTS.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// formato-codigo.test.ts — las TRES reglas de formato del autor (11-dic-2026) fallan solas:
//   1. una sentencia por línea;
//   2. un type por línea (el tipo no se reparte en varias líneas);
//   3. `type` en vez de `interface`.
//
// El detector vive EN el repo (`agents/herramientas/check-formato.mjs`): si alguien rompe una
// regla, esta prueba sale en rojo y el gate (deno task test:all) se para.
import { definirPruebas } from '@iswc/pruebas';
import { analizarRepo } from '../../agents/herramientas/check-formato.mjs';

const RAIZ = Deno.cwd();

export default definirPruebas([
  {
    nombre: 'formato: el repo cumple las tres reglas de formato del autor',
    categoria: 'what',
    correr({ expect }) {
      const informe = analizarRepo(RAIZ);
      const detalle = informe.violaciones.map((v) => `${v.archivo}:${v.linea} [${v.regla}]`).join(', ');
      expect('ninguna violación de formato', informe.violaciones.length === 0, detalle);
    },
  },
  {
    nombre: 'formato: el detector mira el repo entero (ficheros de código, no los del kit)',
    categoria: 'what',
    correr({ expect }) {
      const informe = analizarRepo(RAIZ);
      expect('el detector ve los ficheros de código del repo', informe.ficheros > 50, String(informe.ficheros));
    },
  },
]);
