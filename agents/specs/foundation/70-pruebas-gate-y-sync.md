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
- [W-GATE-08] Ninguna prueba se salta por falta de la API: el runner levanta la API real de pruebas y, si no puede, la puerta queda en rojo (0 saltadas; una puerta que no se puede probar es un fallo, no un verde).
- [W-SYNC-01] La única vía para actualizar el entregable es el sync, y su única autorización es el gate en verde (sin bypass).
- [W-SYNC-02] Viajan solo artefactos de la app (código publicable, build, HTML, vistas sin demos ni e2e, README); nunca pruebas ni specs.

## 3. Guía HOW WEAK

- [HW-GATE-01] Caja negra: la UI con Stagehand determinista; API y datos con los controladores de cliente; guardianes de estructura declarados como tales.

## 4. Contratos HOW STRONG

- [HS-PRU-01] Herramientas del kit por CDN con pin (aliases `@iswc/pruebas`, `@iswc/test-cooldown`, `@iswc/sync-entregable` del `deno.json`, al SHA del pin). El repo NO tiene carpeta `vendor`: `pin-update.mjs` se ejecuta online (tarea `pin`). El proceso hijo del runner se lanza con `--config deno.json` (un módulo remoto no hereda el mapa de imports del proceso que lo lanza).
- [HS-PRU-02] Pruebas en `tests/<area>/*.test.ts`, cada archivo `export default definirPruebas([...])`; `nombre` único (incluye el `[W-*]`), `categoria: 'what'|'how'`.
- [HS-PRU-03] `test:all` = `scripts/gate/run-test-all.mjs` (build → check → formato → pin → test:health → test:e2e) con `gate-cooldown.mjs` (huella de entradas en `.tmp/gate-huellas.json`).
- [HS-PRU-04] E2E: `scripts/gate/e2e/run.ts` (autoservidor 8851+, reusa uno vivo solo si sirve ESTA app: el mismo `index.html` y las mismas huellas del build) + `harness.ts` (Stagehand 4.1, atraviesa shadow roots, sin LLM en el gate).
- [HS-PRU-05] API real para las e2e: `scripts/gate/api-real.ts` (la busca —`PEON_API_DIR`, la hermana `../api-peon` o la del checkout principal—, levanta `main.ts` de la API con `DATA_DIR` temporal, puerto 8800-8849 y `ADMIN_CLAVE` de PRUEBA) y `run.ts` la exporta a los procesos de prueba como `API_BASE`. El runner de salud (`scripts/gate/test-health.mjs`) la levanta SOLO si algún archivo la necesita (lo declara con la marca `@necesita-api`).
- [HS-PRU-06] El guardián de las saltadas (`scripts/gate/sin-saltadas.ts`): los dos runners pasan su informe por él y salen en rojo si hubo pruebas saltadas (o si el informe no se entiende).
- [HS-SYNC-01] `deno task sync:entregable` (`--check` drift, `--dry-run` plan) sobre `sync-entregable.ts`; gate `sync-protocolo.mjs`; checkpoint commit+push del mirror; el entregable nunca recibe commits automáticos.

## 5. Casos borde y errores

- [W-GATE-04] Un archivo de pruebas que no carga o no exporta su lista es rojo; un id repetido aborta antes de correr nada.

## 6. Pruebas (WHAT / HOW WEAK)

- [W-GATE-05] Cada `[W-*]` de las specs fundación tiene al menos una prueba que lo nombra.
- [W-GATE-06] Las pruebas de sesión (entrar, menú logueado, registrar, perfil, cajón y salir) corren contra la API REAL: el runner la levanta (datos temporales y clave de administrador de PRUEBA) y la exporta como `API_BASE`; si la API no está a mano, la puerta queda en ROJO (no se salta nada).
- [W-GATE-07] Una API forzada (`localStorage['peon:api']`) MANDA: el túnel publicado (`api-public.json`) no se cuela por delante, para que la app hable con el API que se quiere (pruebas, depuración) y no con el de producción.

## 7. Notas

Los e2e de esta app: `tests/e2e/01.acceso.test.ts` (app abierta, tema, paleta y layout), `tests/e2e/02.controllers.test.ts`
(el front consume los controllers que sirve su API) y `tests/e2e/1x.sesion.test.ts` (sesión contra la API real:
W-CAT-05 a W-CAT-09). Las capturas de cada estado quedan en `tests/e2e/.artifacts/` (ignorado por git).

El guardián de las saltadas vive en `tests/gobernanza/sin-saltadas.test.ts`: comprueba que el guardián pone el
runner en rojo con una prueba saltada, que los dos runners lo usan y que ningún archivo de pruebas se puede
saltar. El runner de salud levanta la API solo si algún archivo la declara (marca `@necesita-api` en su
cabecera): hoy, `tests/gobernanza/controllers-tipos.test.ts` (compara `src/types/` con los tipos que sirve el API).

La app recién creada trae los casos base: `tests/e2e/00.bienvenida` (Stagehand determinista),
`tests/e2e/01.bienvenida-llm` (mismo flujo con `act()` de MiniMax; se salta sin `dev-token.json`) y
`tests/vistas/bienvenida` (dominio). Cada requisito nuevo suma su prueba con el mismo formato.
