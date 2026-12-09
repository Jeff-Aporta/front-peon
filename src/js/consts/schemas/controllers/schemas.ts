// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * controllers.schemas.ts — los tipos de los controllers que sirve el API.
 *
 * Los tipos NO se escriben aquí: son los que publica el API (`GET {api}/public-controllers`, el `.d.ts` de cada
 * módulo). El front los guarda en `src/types/` (`deno task controllers:tipos`) y los importa por el mapa de
 * imports (`@peon/<módulo>`): así `deno check` tipa contra el API, sin una copia del cliente de DER.
 *
 * La copia local se vigila con `tests/gobernanza/controllers-tipos.test.ts` (si el API está a mano).
 */
import { z } from '../../../base/zod.js';
import type { Cliente, ConfigCliente, Controller } from '@peon/peon';

export type { Cliente, ConfigCliente, Controller };

/** La configuración con la que el front conecta con un módulo: la base del API y el token de sesión. */
export type ConfigModulo = Pick<ConfigCliente, 'baseUrl' | 'token'>;

/** Una ruta del módulo que sirve el API: su método y su camino (con `{llave}` en los parámetros). */
export const ZRutaModuloSchema = z.object({
  method: z.string(),
  path: z.string(),
});

/** La definición del módulo que sirve el API: sus rutas (y lo que venga, sin estorbar). */
export const ZDefModuloSchema = z.looseObject({
  name: z.string(),
  irregularPaths: z.record(z.string(), ZRutaModuloSchema).optional(),
});
export type DefModulo = z.infer<typeof ZDefModuloSchema>;

/** Un módulo del manifiesto: su nombre y su URL (con el hash del contenido: la URL ES la versión). */
export const ZModuloManifiestoSchema = z.object({
  nombre: z.string(),
  url: z.string(),
  tipos: z.string().optional(),
});

/** El manifiesto del API (`GET {api}/public-controllers`): la versión y los módulos. */
export const ZManifiestoSchema = z.looseObject({
  version: z.string(),
  modulos: z.array(ZModuloManifiestoSchema),
});
export type Manifiesto = z.infer<typeof ZManifiestoSchema>;
