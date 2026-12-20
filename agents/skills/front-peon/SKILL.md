---
name: front-peon
description: "Recetas para trabajar en el front de Peón en Marcha (web components sobre el kit iswc-base): correr el gate, añadir un componente peon-*, bajar los tipos del API, subir el pin del kit y llevar la app al entregable. Úsala al tocar este repo."
disparadores:
  - "toco el front de Peón en Marcha"
  - "añadir un componente al front"
  - "correr el gate del front"
  - "bajar los tipos del API"
  - "subir el pin del kit"
  - "publicar el front"
---

# Recetas del front de Peón en Marcha

> App de **web components** (vanilla, sin framework) sobre el kit **iswc-base**, con **Deno** como motor.
> Estas son las recetas que se repiten en este repo: qué hacer, con el comando exacto y cómo se comprueba.

## Mapa rápido

| Qué | Dónde |
|---|---|
| Los componentes transversales | `src/js/components/peon/` (cada uno: `.ts` + `.scss` + `.md` + `.json`) |
| El registro único de tags | `src/js/kit-tags.ts` |
| La galería de demos | `view/demo/manifest.json` |
| Las vistas | `view/<vista>/` (`index.html`, `README.md`, `demo/`, `components/`, `utils/`) |
| Los tipos que sirve el API | `src/types/` (los `.d.ts`: NO EDITAR) |
| Las pruebas | `tests/<area>/*.test.ts` (`asistente`, `e2e`, `estructura`, `gobernanza`, `iconos`, `puestos`, `vistas`) |
| El gate y sus scripts | `agents/scripts/gate/` (el runner, el cooldown, los e2e y el sync) |
| El detector de formato | `agents/herramientas/check-formato.mjs` |

## Receta 1 — Correr el gate (lo primero, siempre)

1. `deno task test:all`
2. **Verifica**: el resumen dice `peor exit = 0` y cada paso `PASS`.
3. **Si falla**: el resumen nombra el paso (build, check, formato, pin, test:health, test:e2e): se arregla **ese**.
   El procedimiento largo está en [`agents/runbooks/gate-completo.md`](../../runbooks/gate-completo.md).

## Receta 2 — Añadir un componente `peon-*`

1. Los cuatro ficheros, en `src/js/components/peon/`: `peon-<nombre>.ts`, `peon-<nombre>.scss`, `peon-<nombre>.md`
   (la documentación del componente) y `peon-<nombre>.json` (el playground `iswc-preview/v1`).
2. **Registrar el tag UNA vez** en `src/js/kit-tags.ts` y en la galería `view/demo/manifest.json`.
3. **Verifica**: `deno task check` (tipado) y `deno task build` (el SCSS hermano y el artefacto).
4. **Si falla**: si el tipo no cuadra, el tipo va en `src/js/components/peon/schemas.ts` (no en el componente); si el
   SCSS no compila, mira que use tokens `--iswc-*` y medidas en `em`.
5. El detalle normativo está en [`agents/specs/iswc/nuevo-componente.md`](../../specs/iswc/nuevo-componente.md) y en
   [`agents/specs/foundation/20-componentes-y-vistas.md`](../../specs/foundation/20-componentes-y-vistas.md).

## Receta 3 — Bajar los tipos que sirve el API

1. `deno task controllers:tipos`
2. **Verifica**: `src/types/` tiene los `.d.ts` nuevos y el `deno.json` declara el alias `@peon/<modulo>`.
3. **Si falla**: los tipos los genera el API: si el módulo no existe allí, el arreglo es del API (repo
   `peon-en-marcha`), no del front.

## Receta 4 — Subir el pin del kit

1. `deno task pin --nuevo=<sha40>` y después `deno task kit:skill` (refresca la copia de la skill del kit).
2. **Verifica**: `deno task pin` sale con un solo SHA de 40 hex y `agents/specs/iswc/kit/` está al día.
3. **Si falla**: si el pin no baja, es la red o el CDN, no el repo: se repite sin el proxy de la sesión.

## Receta 5 — Llevar la app al entregable

1. `deno task sync:entregable` (el gate en verde es la única autorización).
2. **Verifica**: `deno task sync:entregable --check` sale con 0 (sin drift).
3. **Si falla**: el procedimiento largo está en [`agents/runbooks/sync-al-entregable.md`](../../runbooks/sync-al-entregable.md).

## Lo que NO se toca

- **`dist/cdn/`**: lo regenera el build (`deno task build`); no se edita a mano.
- **`src/types/`**: los genera el API; no se editan.
- **`agents/specs/iswc/kit/`**: es la copia de la skill del kit; la refresca `deno task kit:skill`.
- **El cooldown del gate**: no se desactiva (`TEST_COOLDOWN=0` y `--sin-cooldown` son solo de diagnóstico).
- **Las pruebas**: no se saltan ni se adaptan para que pase; se arregla el código.
