# 80 — Los controllers de cliente los carga el API

> Alcance: cómo consume el front los controllers de cliente de DER (`GET {api}/public-controllers`).
> Runbook del autor (DER): <https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@253f230e3e0a6a7d10f23698ed87362d2717ffbf/agents/runbooks/front-public-controllers.md> ·
> Hoja (DER): <https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@253f230e3e0a6a7d10f23698ed87362d2717ffbf/docs/050-Plugins/270-Public-controllers.md> ·
> Skill (DER): <https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@253f230e3e0a6a7d10f23698ed87362d2717ffbf/agents/skills/public-controllers.md>.

## 1. Propósito (WHAT)

El front **no define ni copia controllers**: no vendoriza el cliente de DER, no lleva su `zod` en el bundle y no
importa el paquete de DER.
El API es la fuente de verdad: publica un manifiesto y un módulo ES por plugin y por entidad, y el front los carga
por su URL (la URL lleva el hash del contenido: **la URL ES la versión**).

## 2. Requisitos WHAT

- [W-CTRL-01] El front pide el manifiesto (`GET {api}/public-controllers`) e importa el módulo que nombra por su URL con hash.
- [W-CTRL-02] Hay **un solo núcleo** en el front: el módulo servido importa su `core.<hash>.js` (un solo `registry`).
- [W-CTRL-03] El **token de sesión lo pone el front** (`crear({ baseUrl, token })`): el módulo servido no lleva sesión.
- [W-CTRL-04] El front no lleva copia de DER: ni `vendor/der/`, ni cliente propio (`createClient`), ni import directo de `@Jeff-Aporta/DER`.
- [W-CTRL-05] Los tipos que usa el front son los que publica el API (los `.d.ts` del módulo, guardados en `src/types/`).
- [W-CTRL-06] El **detector de vendor está en el gate**: si vuelve a aparecer `vendor/der`, un cliente vendorizado, un import de DER o unos schemas que redeclaran entidades del contrato, el gate sale con 1.
- [W-CTRL-10] El front pide el manifiesto y sus módulos al abrir la app (prueba e2e).
- [W-CTRL-11] El front llama a las rutas del API a través del módulo servido, sin su propio cliente (prueba e2e).

## 3. Guía HOW WEAK

- [HW-CTRL-01] El front carga el manifiesto y el módulo él mismo (`src/js/core/controllers.ts`): son diez líneas del mismo protocolo del runbook (manifiesto → módulo por su URL con hash → `crear({ baseUrl, token })`).

## 4. Contratos HOW STRONG

- [HS-CTRL-01] El detector se consume **por CDN con pin SHA** (el de DER): `agents/scripts/gate/detectar-vendor.mjs` (la tarea `deno task detectar:vendor`) y su `agents/scripts/gate/detector-import-map.json`.
- [HS-CTRL-02] Los tipos se bajan del API con `deno task controllers:tipos` y se guardan en `src/types/` (`NO EDITAR`: los genera el servidor); el `deno.json` los declara como `@peon/<modulo>`.
- [HS-CTRL-03] El detector corre en el gate como prueba de gobernanza (`tests/gobernanza/vendor-controllers.test.ts`), que es parte de `test:health` (y, por tanto, de `test:all`).

## 5. Casos borde y errores

- Un API que no responde o un módulo que no publica dan un error claro (`el API no sirvió el manifiesto`, `el API no publica el módulo «peon»`), nunca un `undefined` silencioso.
- Sin API a mano, las pruebas que lo necesitan **se saltan con su motivo**: no es un fallo del front.
- Los tipos servidos y los guardados se comparan: si el API publicó otra versión, `deno task controllers:tipos` los actualiza.

## 6. Pruebas (WHAT / HOW WEAK)

| Requisito | Prueba |
| --- | --- |
| W-CTRL-01, W-CTRL-04 | `tests/gobernanza/controllers-tipos.test.ts` (W-CTRL-01) y `tests/gobernanza/vendor-controllers.test.ts` (W-CTRL-04, el detector) |
| W-CTRL-05 | `tests/gobernanza/controllers-tipos.test.ts` (W-CTRL-02: los tipos son los que sirve el API) |
| W-CTRL-06 | `tests/gobernanza/vendor-controllers.test.ts` |
| W-CTRL-10, W-CTRL-11 | `tests/e2e/02.controllers.test.ts` (contra la API real) |

## 7. Notas

- El pin de DER del detector es `253f230e3e0a6a7d10f23698ed87362d2717ffbf` (SHA40 con `public-controllers`).
- El API que sirve los módulos es `api-peon` (su manifiesto responde en `GET {api}/public-controllers`).
- El front **no** declara el paquete `@Jeff-Aporta/DER/` en su `deno.json`: no lo importa; sólo lo usa el detector (con su propio `import-map`).
