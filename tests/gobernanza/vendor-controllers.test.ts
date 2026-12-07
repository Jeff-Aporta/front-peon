// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// vendor-controllers.test.ts — guardián del FRONT: no puede vendorizar controllers de DER ni importarlos directamente.
//
// Con `public-controllers` el front consume los módulos que sirve su API (`GET public-controllers`), así que no debe
// quedar en su código ni una copia de DER en `vendor/der/`, ni un cliente de DER vendorizado, ni un import directo
// del paquete de DER, ni un `*.schemas.ts` que redeclare entidades del contrato.
//
// El detector es el de DER, por su CDN y con su SHA pineado (`scripts/gate/detectar-vendor.mjs`). Con la API a mano,
// la prueba le pasa el manifiesto, que es donde salen las entidades del contrato.
//
// La misma comprobación, en línea de comandos:
//   deno task detectar:vendor
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';

const RAIZ = Deno.cwd();

export default definirPruebas([
  {
    nombre: 'vendor: el front no vendoriza controllers de DER ni los importa directamente',
    categoria: 'what',
    async correr({ expect }) {
      const r = spawnSync(Deno.execPath(), ['run', '-A', join(RAIZ, 'scripts', 'gate', 'detectar-vendor.mjs')], {
        cwd: RAIZ,
        encoding: 'utf8',
      });
      const salida = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim();
      expect('el front no vendoriza controllers de DER ni los importa directamente', r.status === 0, salida.slice(0, 800));
    },
  },
]);
