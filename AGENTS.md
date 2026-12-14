# AGENTS.md — Peon en Marcha

Punto de entrada para cualquier agente. App de web components sobre el kit **iswc-base**, creada con
`create-iswc-app` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que
todas las apps iswc.

## Antes de tocar código

1. [`specs/README.md`](specs/README.md) → [`specs/especificar-what.md`](specs/especificar-what.md).
   Componentes del kit disponibles: [`specs/iswc/kit/catalog.md`](specs/iswc/kit/catalog.md) (no reinventes ninguno).
2. La spec fundación del área (`specs/foundation/NN-*.md`).
3. La skill de la tarea en [`specs/iswc/`](specs/iswc/README.md) (componente, demo, vista, pin).

## Comandos

```bash
deno install                 # dependencias (npm: por deno.json; sin package.json)
deno task icons              # íconos usados (+ extra de dl.js) → assets/iconify/<set>/<n>.svg (va dentro de build)
deno task build              # icons + src/ + view/ → dist/cdn/ (SCSS, ?v=<hash>, registrador)
deno task dev                # build en vigilancia
deno task serve              # http://127.0.0.1:4200/
deno task check              # typecheck
deno task test:all           # build → check → pin → test:health → test:e2e (cooldown x600)
deno task pin                # inventario de pines (un SHA, sin refs mutables)
deno task pin --nuevo=<sha40|ultimo> && deno task kit:skill   # subir el kit (pin + copia de su skill)
deno task controllers:tipos          # baja los tipos que sirve el API (src/types/) y los declara en deno.json
deno task detectar:vendor            # el detector de controllers de DER vendorizados (sale con 1 si hay hallazgos)
deno task sync:entregable    # solo si existe el par _entregable: gate en verde → copia
```

## Reglas duras

1. Vanilla + Web Components, Deno. Cero React/MUI/JSX/Babel, cero bundler en runtime.
2. UI con el kit (`iswc-*`): no reinventar botones, campos, diálogos, tablas, toasts, iconos ni formatos.
3. Colores solo por tokens `--iswc-*`; estilos en `.scss` hermano del componente.
4. Cada componente: `.ts` + `.scss` + `.md` + `.json`, registrado UNA vez en `src/js/kit-tags.ts` y en
   `view/demo/manifest.json`.
5. Tipos SOLO en ficheros `schemas.ts` (uno por area: `src/js/consts/schemas.ts`, `src/js/core/schemas.ts`, `src/js/components/peon/schemas.ts`, `view/<vista>/components/schemas.ts`); Zod para lo complejo; datos externos se parsean, nunca `as`. Ninguna carpeta `schemas/`.
6. Pines fijos: un SHA de 40 hex del kit en toda la app (runtime y herramientas). Nunca `@main`.
7. SIN carpeta `vendor`: las herramientas del kit (pruebas, cooldown, sync) se consumen por CDN con pin, con los alias `@iswc/*` del `deno.json`. Lo único que se copia del kit es su skill (documentación, en `specs/iswc/kit/`): `deno task kit:skill` la refresca al pin.
8. Specs WHAT primero; pruebas de caja negra en `tests/` con el formato común del kit.
9. Íconos: `<iswc-icon icon="set:nombre">` con el id literal; viven en `assets/` (no se piden a mano a la
   API). Un id armado en ejecución va en `extra` de `assets/dl.js`. Detalle: `10-iconos.md` del estándar.
10. Hecho = `deno task test:all` en verde.
11. SIN vendor de DER: los controllers de cliente los carga el API (`GET {api}/public-controllers`, el manifiesto y el módulo ES por su URL con hash). El front no los define ni los copia: sin `vendor/der/`, sin cliente propio y sin importar `@Jeff-Aporta/DER`; el token de sesión lo pone el front. El detector de vendor está en el gate (`deno task detectar:vendor`): detalle en [`specs/foundation/80-public-controllers.md`](specs/foundation/80-public-controllers.md).

## Layout

```
front-peon/
├── index.html                  ← shell (<peon-app>)
├── deno.json · tsconfig.json   ← `iswc.host`: dónde se publica la app
├── assets/                     ← dl.js (rutas) · iconify/<set>/<n>.svg
├── src/
│   ├── types/                 ← los tipos que sirve el API (los `.d.ts` del módulo; NO EDITAR)
│   ├── js/
│   │   ├── iswc.ts             ← pin canónico del kit
│   │   ├── kit-tags.ts         ← REGISTRO ÚNICO de tags (kit, app, vistas)
│   │   ├── boot.ts             ← tema antes del primer pintado (script plano)
│   │   ├── base/               ← componente.ts, zod.ts, props-registro.ts
│   │   ├── consts/schemas.ts   ← los tipos y schemas de `consts/` (Zod; los tipos salen de aquí)
│   │   ├── core/ · dominio/    ← lógica compartida sin DOM
│   │   └── components/peon/    ← componentes transversales + all.ts
│   ├── styles/                 ← _tokens.scss, _mixins.scss, app.scss
│   └── utils/build.ts          ← build (+ schemas.ts)
├── view/<vista>/               ← index.html, README.md, demo/, components/, utils/
├── view/demo/                  ← galería de componentes (manifest.json)
├── scripts/{build,gate,skills}/
├── tests/<area>/*.test.ts      ← pruebas (formato común del kit)
├── specs/                      ← FOUNDATION, W2H, especificar-what, foundation/, iswc/
└── dist/cdn/                   ← artefactos del build (se versionan: es lo que se sirve)
```
