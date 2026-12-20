# 70 — Pruebas, gate y sync

> Alcance: el sistema común de pruebas del kit, la batería `test:all` y el sync al entregable.
> Cómo se escriben specs y pruebas: [`../especificar-what.md`](../especificar-what.md).

## 1. Propósito (WHAT)

Ningún cambio llega al entregable sin la batería COMPLETA en verde. Las pruebas son la especificación
ejecutable: si `src/` y `view/` se reconstruyen, el catálogo de la sección 6 dice qué debe seguir siendo verdad.

## 2. Requisitos WHAT

- [W-GATE-01] Una orden «probar todo» corre build, typecheck, pines, pruebas de salud y e2e; por defecto corre todo y sale con el peor código; existe una variante que corta en el primer rojo.
- [W-GATE-02] Una prueba en verde reciente no se repite durante un tiempo proporcional a lo que tardó (x600); un rojo se repite siempre.
- [W-GATE-03] El build se repite aunque esté en cooldown si cambió cualquiera de sus entradas.
- [W-SYNC-01] La única vía para actualizar el entregable es el sync, y su única autorización es el gate en verde (sin bypass).
- [W-SYNC-02] Viajan solo artefactos de la app (código publicable, build, HTML, vistas sin demos ni e2e, README); nunca pruebas ni specs.

## 3. Guía HOW WEAK

- [HW-GATE-01] Caja negra: la UI con Stagehand determinista; API y datos con los controladores de cliente; guardianes de estructura declarados como tales.

## 4. Contratos HOW STRONG

- [HS-PRU-01] Herramientas del kit por CDN con pin (aliases `@iswc/pruebas`, `@iswc/test-cooldown`, `@iswc/sync-entregable` del `deno.json`, al SHA del pin). El repo NO tiene carpeta `vendor`: `pin-update.mjs` se ejecuta online (tarea `pin`). El proceso hijo del runner se lanza con `--config deno.json` (un módulo remoto no hereda el mapa de imports del proceso que lo lanza).
- [HS-PRU-02] Pruebas en `tests/<area>/*.test.ts`, cada archivo `export default definirPruebas([...])`; `nombre` único (incluye el `[W-*]`), `categoria: 'what'|'how'`.
- [HS-PRU-03] `test:all` = `agents/scripts/gate/run-test-all.mjs` (build → check → pin → test:health → test:e2e) con `gate-cooldown.mjs` (huella de entradas en `.tmp/gate-huellas.json`).
- [HS-PRU-04] E2E: `agents/scripts/gate/e2e/run.ts` (autoservidor 8851+, reusa uno vivo) + `harness.ts` (Stagehand 4.1, atraviesa shadow roots, sin LLM en el gate).
- [HS-PRU-05] API real para los e2e: `agents/scripts/gate/e2e/api-real.ts` (levanta `main.ts` de la API con `DATA_DIR` temporal, puerto 8800-8849 y `ADMIN_CLAVE` fija) y `run.ts` la exporta a los procesos de prueba como `API_BASE`.
- [HS-PRU-06] El harness habla con la página por `page.evaluate`: Stagehand 4.1 valida el argumento con un esquema JSON (una clave con valor `undefined` dentro lo rechaza) y el texto de un elemento se lee de su sombra y de la de sus hijos (el nombre y el rol del menú de sesión los pinta el kit dentro de su sombra, no como texto propio).
- [HS-PRU-07] Con una API FORZADA (`localStorage['peon:api']`) una llamada que falla por red NO cambia de servidor: la forzada manda (W-GATE-07). Si se cambiara, el API de desarrollo (o el publicado) respondería 401 a una sesión que no es suya y el front cerraría la sesión del usuario (y en las pruebas, la de la prueba: se quedaría sin sesión a mitad de archivo y lo que viene después fallaría sin ser culpa del repo).
- [HS-PRU-08] El harness: `esperarAusente` da por ausente lo que NO existe (el `contar` devuelve `ok: false` cuando el selector no casa con nada; con un selector compuesto como `iswc-drawer.cajon[open]` el número nunca llega a `'0'`), y el texto de un elemento incluye el de las ranuras (el texto que llega por un `<slot>` es texto del elemento: sin esto, la etiqueta «Verificado» del puesto se perdía).
- [HS-PRU-09] Cada prueba e2e es INDEPENDIENTE: el cooldown del kit se salta una prueba en verde reciente (x1440) y puede ser justo la que deja la sesión puesta o la que registra a la persona; si una prueba dependiera de otra, el gate se pondría rojo sin que el repo hubiera cambiado. Por eso cada una arranca la app de cero (`arrancar`: recarga sin token) y entra por su cuenta (`entrar`), como en `1y.sesion-api-real.test.ts`.
- [HS-SYNC-01] `deno task sync:entregable` (`--check` drift, `--dry-run` plan) sobre `sync-entregable.ts`; gate `sync-protocolo.mjs`; checkpoint commit+push del mirror; el entregable nunca recibe commits automáticos.

## 5. Casos borde y errores

- [W-GATE-04] Un archivo de pruebas que no carga o no exporta su lista es rojo; un id repetido aborta antes de correr nada.

## 6. Pruebas (WHAT / HOW WEAK)

- [W-GATE-05] Cada `[W-*]` de las specs fundación tiene al menos una prueba que lo nombra.
- [W-GATE-06] Las pruebas de sesión (entrar, menú logueado, registrar, perfil, cajón y salir) corren contra la API REAL: el runner la levanta desde `PEON_API_DIR` con datos temporales y una clave de administrador fija; si el API no está a mano, la prueba se salta con su motivo (no es un fallo del front).
- [W-GATE-07] Una API forzada (`localStorage['peon:api']`) MANDA: el túnel publicado (`api-public.json`) no se cuela por delante, para que la app hable con el API que se quiere (pruebas, depuración) y no con el de producción.

## 7. Notas

Los e2e de esta app: `tests/e2e/01.acceso.test.ts` (app abierta, tema, paleta y layout), `tests/e2e/02.controllers.test.ts`
(el front consume los controllers que sirve su API) y `tests/e2e/1x.sesion.test.ts` (sesión contra la API real:
W-CAT-05 a W-CAT-09). Las capturas de cada estado quedan en `tests/e2e/.artifacts/` (ignorado por git).

Los casos base del kit son `tests/e2e/00.bienvenida` (Stagehand determinista) y `tests/vistas/bienvenida`
(dominio). Cada requisito nuevo suma su prueba con el mismo formato. **El gate no usa IA de pago**: Stagehand se
usa solo como navegador (el harness no tiene modelo, ni clave, ni fichero de credenciales), así que las acciones por
IA no existen en el repo.
