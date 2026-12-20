# AGENTS.md — Peon en Marcha

Punto de entrada para cualquier agente. App de web components sobre el kit **iswc-base**, creada con
`create-iswc-app` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que
todas las apps iswc.


<!-- INICIO ÍNDICE GENERADO POR migrar-agents.mjs -->
## Runbooks

- [README](agents/runbooks/README.md) — Los runbooks describen el **CÓMO**: los procedimientos repetibles ya resueltos, con los pasos numerados, la
- [gate-completo](agents/runbooks/gate-completo.md) — Correr la batería completa del front (deno task test:all: build, check, formato, pin, test:health y test:e2e), leer su resumen y qué hacer cuando cada paso sale en rojo.
- [sync-al-entregable](agents/runbooks/sync-al-entregable.md) — Copiar los artefactos del front al entregable (mirror -> _entregable) con la única autorización que existe: el gate en verde, y después el checkpoint del mirror.

## Especificaciones

- [FOUNDATION](agents/specs/FOUNDATION.md) — Prompt guía para lanzar agentes HOW «ciegos» que reconstruyan `src/` y `view/` SOLO a partir de
- [README](agents/specs/README.md) — Normativo**: `FOUNDATION.md`, `W2H.md` y `foundation/`.
- [W2H](agents/specs/W2H.md) — Pasos que sigue el agente que cambia Peon en Marcha para dejar `agents/specs/foundation/` al día, con foco en
- [WEBSOCKET](agents/specs/WEBSOCKET.md) — Cómo la app se entera de las cosas sin preguntar: el socket del servidor, el contrato de DER y el SSE de
- [especificar-what](agents/specs/especificar-what.md) — Cómo se escriben specs y pruebas en una app ISWC (estándar común). Úsala antes de escribir o cambiar una spec, una prueba o un comportamiento observable.
- [10-plataforma](agents/specs/foundation/10-plataforma.md) — Alcance: qué es Peon en Marcha, cómo arranca la página, las tareas de Deno, el build a `dist/cdn/` y los
- [20-componentes-y-vistas](agents/specs/foundation/20-componentes-y-vistas.md) — Alcance: cómo se define un componente `peon-*`, cómo se registra, cómo se define una vista
- [30-asistente-y-plugin](agents/specs/foundation/30-asistente-y-plugin.md) — Alcance: el chat con el asistente de la campaña (que lo pintan los componentes `crm-chat-*` del CRM,
- [70-pruebas-gate-y-sync](agents/specs/foundation/70-pruebas-gate-y-sync.md) — Alcance: el sistema común de pruebas del kit, la batería `test:all` y el sync al entregable.
- [80-public-controllers](agents/specs/foundation/80-public-controllers.md) — Alcance: cómo consume el front los controllers de cliente de DER (`GET {api}/public-controllers`).
- [README](agents/specs/foundation/README.md) — Desde estas specs se reconstruye la app (`../FOUNDATION.md`); se mantienen con
- [_BRIEF](agents/specs/foundation/_BRIEF.md) — Objetivo: specs AUTOSUFICIENTES. Si `src/` y `view/` se borran, agentes HOW «ciegos» deben poder
- [README](agents/specs/iswc/README.md) — Copias sembradas por `create-iswc-app` desde el kit (`iswc-base/skills/iswc-foundation`). Son el
- [actualizar-pin](agents/specs/iswc/actualizar-pin.md) — Subir el kit iswc-base a otro SHA en una app ISWC (pin congelado + copia de su skill + gate). Úsala para alinear la app con la última versión del kit, periódicamente.
- [demo-componente](agents/specs/iswc/demo-componente.md) — Escribir el playground .json (iswc-preview/v1) y registrar un componente en la galería de la app. Úsala al crear un componente o al cambiar su API pública.
- [PROMPT](agents/specs/iswc/kit/PROMPT.md) — ISWC (Instrucciones para LLM)
- [SKILL](agents/specs/iswc/kit/SKILL.md) — Obliga a reusar el kit iswc-* (Jeff-Aporta/is-webcomponents) al fundar o extender apps de web components sin framework. Usar cuando hay CDN loader.min.mjs / is-base / palettes, tags iswc-button iswc-dialog iswc-data-grid iswc-chart iswc-icon, APIs IswcUi / md-hydrate / response-cache, apps tipo frontend-webcomponents / tk-*, migraciones desde React/MUI/Svelte, o cuando se pueda reinventar UI del catálogo.
- [catalog](agents/specs/iswc/kit/catalog.md) — Fuente viva: regenerar con `node agents/scripts/sondas/sync-skill-catalog.mjs`.
- [reference](agents/specs/iswc/kit/reference.md) — Intención → componente is-
- [build](agents/specs/iswc/kit/tools/build.md) — /iswc-base:build
- [local](agents/specs/iswc/kit/tools/local.md) — /iswc-base:local
- [migrate](agents/specs/iswc/kit/tools/migrate.md) — /iswc-base:migrate
- [runtime](agents/specs/iswc/kit/tools/runtime.md) — /iswc-base:runtime — APIs sin custom element
- [nueva-vista](agents/specs/iswc/nueva-vista.md) — Crear una vista view/<v>/ en una app ISWC (shell, página aislada, demo, utils y registro). Úsala cuando nace un dominio nuevo de la app.
- [nuevo-componente](agents/specs/iswc/nuevo-componente.md) — Crear un componente peon-* en una app iswc. Úsala cada vez que nace una pieza visible nueva o se migra una existente al estándar.

## Skills

- [README](agents/skills/README.md) — Las skills son las **recetas del repo**: una por carpeta, con su `SKILL.md` (frontmatter con `name`, `description` y
- [SKILL](agents/skills/front-peon/SKILL.md) — Recetas para trabajar en el front de Peón en Marcha (web components sobre el kit iswc-base): correr el gate, añadir un componente peon-*, bajar los tipos del API, subir el pin del kit y llevar la app al entregable. Úsala al tocar este repo.

## Subproyectos

- [010-Mapa-de-vistas](docs/020-Vistas/010-Mapa-de-vistas.md) — Mapa de vistas
- [peon-acceso](src/js/components/peon/peon-acceso.md) — Formulario compacto - cambio obligatorio de la clave temporal (en un diálogo) o acceso por cédula y clave.
- [peon-app](src/js/components/peon/peon-app.md) — Shell de Peón en Marcha. Úsalo una sola vez, en index.html: panel izquierdo (o barra inferior en el celular) y la vista activa.
- [peon-asistente](src/js/components/peon/peon-asistente.md) — Chat con el asistente de la campaña sobre los componentes `crm-chat-*` del CRM (plugin): hilos, herramientas, puesto de la Registraduría, notas de voz y «Reportar un error».
- [peon-campana](src/js/components/peon/peon-campana.md) — Notificaciones al estilo de Facebook: contador rojo, lista con avatar y hora relativa, Todas/No leídas, título con (n) y aviso del navegador.
- [peon-ficha-persona](src/js/components/peon/peon-ficha-persona.md) — Ficha (diálogo) de una persona por su ref opaco: Datos, Votación y Bitácora.
- [peon-noticia](src/js/components/peon/peon-noticia.md) — Lector y editor de una noticia o página de la campaña (Markdown con HTML e iswc-*), con menú contextual «Enviar al VPS para editar».
- [peon-ajustes](view/ajustes/components/peon-ajustes.md) — Mi perfil, cambio de clave, sesión (servidor conectado y salir).
- [peon-asistente-vps](view/chat/components/peon-asistente-vps.md) — Vista del asistente: monta el anfitrión del chat `<peon-asistente>` (el chat lo pintan los componentes `crm-chat-*` del CRM).
- [peon-inicio](view/inicio/components/peon-inicio.md) — Portada de la campaña (candidato, accesos, últimas noticias, aviso legal), resumen del usuario y sus últimos registros.
- [peon-panel-lider](view/lider/components/peon-panel-lider.md) — Estado del equipo y registros en vivo, sin recargar.
- [peon-listado](view/listado/components/peon-listado.md) — Tabla de registros con búsqueda y filtros (municipio, puesto, estado).
- [peon-miembros](view/miembros/components/peon-miembros.md) — Miembros de la campaña y árbol de quién creó a quién.
- [peon-noticias](view/noticias/components/peon-noticias.md) — Noticias diarias y páginas de la campaña: el candidato, cómo votar, publicidad descargable y privacidad.
- [peon-perfiles](view/perfiles/components/peon-perfiles.md) — Administración de perfiles, mensajes de credencial, verificaciones y bitácora.
- [peon-registro](view/registro/components/peon-registro.md) — Registro de una persona con cédula, datos básicos y puesto de votación (el puesto se busca solo en la Registraduría).

## Documentación

- [README](README.md) — App de web components (vanilla, sin framework) sobre el kit
- [RESUMEN-F5](RESUMEN-F5.md) — Peon deja su chat propio (`peon-chat*`) y consume los componentes `crm-chat-*` del CRM (repo `Jeff-Aporta/crm`) como plugin del loader de iswc-base, conservando

<!-- FIN ÍNDICE GENERADO POR migrar-agents.mjs -->

## Antes de tocar código

1. [`agents/skills/front-peon/SKILL.md`](agents/skills/front-peon/SKILL.md): las recetas del repo (qué hacer y con qué comando).
2. [`agents/specs/README.md`](agents/specs/README.md) → [`agents/specs/especificar-what.md`](agents/specs/especificar-what.md).
   Componentes del kit disponibles: [`agents/specs/iswc/kit/catalog.md`](agents/specs/iswc/kit/catalog.md) (no reinventes ninguno).
3. La spec fundación del área (`agents/specs/foundation/NN-*.md`).
4. La skill de la tarea en [`agents/specs/iswc/`](agents/specs/iswc/README.md) (componente, demo, vista, pin).
5. El procedimiento repetible, si lo hay, en [`agents/runbooks/`](agents/runbooks/README.md) (gate, sync).

## Comandos

```bash
deno install                 # dependencias (npm: por deno.json; sin package.json)
deno task icons              # íconos usados (+ extra de dl.js) → src/assets/iconify/<set>/<n>.svg (va dentro de build)
deno task build              # icons + src/ + view/ → dist/cdn/ (SCSS, ?v=<hash>, registrador)
deno task dev                # build en vigilancia
deno task serve              # http://127.0.0.1:4200/
deno task check              # typecheck
deno task test:all           # build → check → formato → pin → test:health → test:e2e (cooldown x600)
deno task formato             # las tres reglas de formato del autor (una sentencia por línea, un type por línea, type sin interface)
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
7. SIN carpeta `vendor`: las herramientas del kit (pruebas, cooldown, sync) se consumen por CDN con pin, con los alias `@iswc/*` del `deno.json`. Lo único que se copia del kit es su skill (documentación, en `agents/specs/iswc/kit/`): `deno task kit:skill` la refresca al pin.
8. Specs WHAT primero; pruebas de caja negra en `tests/` con el formato común del kit.
9. Íconos: `<iswc-icon icon="set:nombre">` con el id literal; viven en `src/assets/` (no se piden a mano a la
   API). Un id armado en ejecución va en `extra` de `src/assets/dl.js`. Detalle: `10-iconos.md` del estándar.
10. Hecho = `deno task test:all` en verde.
11. SIN vendor de DER: los controllers de cliente los carga el API (`GET {api}/public-controllers`, el manifiesto y el módulo ES por su URL con hash). El front no los define ni los copia: sin `vendor/der/`, sin cliente propio y sin importar `@Jeff-Aporta/DER`; el token de sesión lo pone el front. El detector de vendor está en el gate (`deno task detectar:vendor`): detalle en [`agents/specs/foundation/80-public-controllers.md`](agents/specs/foundation/80-public-controllers.md).
12. FORMATO del autor (11-dic-2026): una sentencia por línea; un type por línea (el tipo no se reparte en varias líneas) y `type` en vez de `interface`. Lo comprueba el detector del repo (`agents/herramientas/check-formato.mjs`): `deno task formato` sale con 1 si hay violaciones, y la prueba `tests/gobernanza/formato-codigo.test.ts` lo hace fallar solo (está en el gate).
13. LA ESTRUCTURA MANDA: `agents/` con sus carpetas (`specs/`, `runbooks/`, `scripts/`, `herramientas/`, `skills/`) y este `AGENTS.md` como índice **sin huérfanos** (cada `.md` del repo enlazado). El estándar: `dsh-agentes/agents/ESTANDAR-AGENTES.md`.

## Layout

```
front-peon/
├── index.html                  ← shell (<peon-app>)
├── deno.json · tsconfig.json   ← `iswc.host`: dónde se publica la app
├── src/
│   ├── assets/                ← dl.js (rutas) · iconify/<set>/<n>.svg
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
├── agents/scripts/{build,gate,skills}/
├── tests/<area>/*.test.ts      ← pruebas (formato común del kit)
├── agents/specs/               ← FOUNDATION, W2H, especificar-what, foundation/, iswc/
├── agents/runbooks/            ← el CÓMO: el gate completo y el sync al entregable
├── agents/skills/              ← las recetas del repo (front-peon/SKILL.md)
├── agents/herramientas/        ← el detector de formato del autor (check-formato.mjs, codemod-formato.mjs)
└── dist/cdn/                   ← artefactos del build (se versionan: es lo que se sirve)
```
