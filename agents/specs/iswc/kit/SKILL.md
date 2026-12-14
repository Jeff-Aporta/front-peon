<!-- Copia de agents/skills/iswc-base/SKILL.md del kit Jeff-Aporta/is-webcomponents@937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7. No editar: se refresca con `deno task kit:skill`. -->
---
name: iswc-base
description: Obliga a reusar el kit iswc-* (Jeff-Aporta/is-webcomponents) al fundar o extender apps de web components sin framework. Usar cuando hay CDN loader.min.mjs / is-base / palettes, tags iswc-button iswc-dialog iswc-data-grid iswc-chart iswc-icon, APIs IswcUi / md-hydrate / response-cache, apps tipo frontend-webcomponents / tk-*, migraciones desde React/MUI/Svelte, o cuando se pueda reinventar UI del catálogo.
title: ISWC — stack obligatorio
tags: [iswc-base, skills]
aliases: [iswc-base]
---
<!-- @vendor 2026-10-14T16:13:19.844Z Jeff-Aporta/is-webcomponents@main agents/skills/iswc-base/SKILL.md -->

# ISWC — stack obligatorio

## Regla absoluta (léela primero)

Usa el kit **solo por CDN** (jsDelivr o GitHub Pages). Prohibido `npm
install`, `npx`, `yarn`, `pnpm`, `bun`, y bundlers (`vite`, `webpack`, …)
para consumir el kit — no hay paquete publicado y no hace falta build step.
Prompt completo, listo para copiar: [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/PROMPT|PROMPT.md]].

**Antes de escribir HTML/CSS/JS**, lee en orden:

0. [`INDICE.md`](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/INDICE.md) — el índice de todos los documentos del kit (generado: `deno task indice`).
1. [`is-cdn-install/SKILL.md`](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/skills/is-cdn-install/SKILL.md) — bootstrap, espejos, pin SHA, fallback.
2. Este archivo — arquitectura, reglas de reuso y el índice de cada componente.
3. La guía del módulo, enlazada en el catálogo de abajo.

## Herramientas (`/iswc-base:*`)

Comandos tipo slash, uno por archivo en [`tools/`](tools/):

| Comando | Uso |
| --- | --- |
| [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/build|/iswc-base:build]] | Fundar o extender una app con `iswc-*` por CDN (o local). |
| [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/migrate|/iswc-base:migrate]] | Convertir un frontend con framework (React/MUI/Svelte/…) a vanilla + `iswc-*`. |
| [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/local|/iswc-base:local]] | Vendorizar el kit y bootear local-first, con CDN como fallback. |
| [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/runtime|/iswc-base:runtime]] | APIs **sin** tag: loader, IswcUi, md-lite/hydrate/fences, response-cache, sync-pins. |

## Apps sobre el kit: estándar `iswc-foundation` (obligatorio)

Toda **app** construida sobre ISWC (no un componente del kit, una app: ISW, las nuevas)
sigue la skill [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-foundation/SKILL|../iswc-foundation/SKILL.md]]: misma estructura, mismas
tareas Deno, registro único de tags, vistas, demos, SCSS, Zod, pines fijos, pruebas WHAT con
Stagehand, gate y sync. Una app nueva se crea con `create-iswc-app`, que se ejecuta directo desde la
URL (sin descargar nada):

```bash
deno run -A --reload=https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/ https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/dist/cdn/skills/iswc-foundation/tools/create-iswc-app.mjs mi-app --prefijo=mia
```

Deja el esqueleto completo con un hola mundo, el pin fijo, las specs y skills sembradas
(`agents/specs/iswc/`) y los casos base de prueba.

## Cómo documentar un componente

Cada guía de módulo (`src/components/<carpeta>/<modulo>.md`) sigue la
misma plantilla para que el catálogo y los agentes la lean igual. La
skill [[transversales/iswc-full/base/is-webcomponents/agents/skills/build-component/SKILL|../build-component/SKILL.md]]
detalla la estructura obligatoria (anatomía, atributos observados,
props, custom states, eventos, slots, CSS parts, ejemplos), las
convenciones de tono, el formato de tablas y los enlaces cruzados que
cada ficha debe llevar.

| Recurso | Ruta |
| --- | --- |
| Skill | [[transversales/iswc-full/base/is-webcomponents/agents/skills/build-component/SKILL|../build-component/SKILL.md]] |
| Anatomía y frontmatter | [[anatomy-section|../build-component/references/anatomy-section.md]] |
| Custom states | [[custom-states|../build-component/references/custom-states.md]] |
| Bloques de código | [[code-blocks|../build-component/references/code-blocks.md]] |
| Estilo visual | [[visual-style|../build-component/references/visual-style.md]] |

## Enlaces (GitHub primero, raw como secundario)

Los agentes instalan y siguen mejor skills desde URLs de **repo de GitHub**.
Usa `raw.githubusercontent.com` solo para lectura como `text/plain` puro.

| Recurso | GitHub | raw (texto plano) |
| --- | --- | --- |
| Prompt LLM | [PROMPT.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/skills/iswc-base/PROMPT.md) | [raw](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/skills/iswc-base/PROMPT.md) |
| Esta skill | [SKILL.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/skills/iswc-base/SKILL.md) | [raw](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/skills/iswc-base/SKILL.md) |
| Skill instalación CDN | [SKILL.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/skills/is-cdn-install/SKILL.md) | [raw](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/skills/is-cdn-install/SKILL.md) |
| Herramientas | [tools/](https://github.com/Jeff-Aporta/is-webcomponents/tree/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/skills/iswc-base/tools) | — |
| Catálogo de producto | [componentes.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/specs/componentes.md) | [raw](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/specs/componentes.md) |

Local: `dist/cdn/skills/<name>/SKILL.md` vía jsDelivr o Pages una vez la app ya arranca desde ahí.

Cada `.min.js` del CDN abre con un comentario que enlaza **la guía de ese componente** y **esta skill**.

Inventario completo (tags + APIs): [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/catalog|catalog.md]] · Mapa intención→componente: [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/reference|reference.md]] · Runtime sin tag: [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/runtime|tools/runtime.md]].
App de referencia: apps consumidoras vanilla (`tk-*` sobre `iswc-*`), por ejemplo jagudeloe/frontend-webcomponents.

## Regla de reuso

**Nada se reimplementa si el kit ya lo resuelve.** Antes de escribir HTML, CSS o JS
propio para botones, formularios, tablas, charts, toasts, diálogos, iconos o layouts (los diagramas son del plugin `iswd-`):

1. Clasificar la intención (categoría).
2. Buscar el tag en el catálogo de esta skill.
3. Abrir la guía del módulo y confirmar la API. No inventar props ni eventos.
4. Usar el tag `iswc-*` (o el módulo API de [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/runtime|runtime]] si no hay tag). Solo crear dominio (`tk-*`, `app-*`) que **traduzca datos** al kit.

Si no hay tag exacto, usar el más cercano. Si no hay ninguno, se **crea un componente**: nunca HTML suelto.

**Todo es componente.** Toda estructura de UI, por pequeña que sea (figura con pie, fila de
metadatos, paginador, fila de acciones, caja vacía), es un web component. No se arma HTML suelto
in renders (`renderers` de `iswc-md-render`, plantillas, `innerHTML`), vistas, `index.html` ni
visores; solo el markup interno mínimo dentro del shadow de un componente. Cada componente, de
cualquier app, tiene su demo con playground en la galería de esa app (y en la del kit si es `iswc-*`).

**La demo de las apps la arma el kit.** La demo de referencia es la del kit (`index.html`); toda app
ISWC forma la suya **exactamente igual**: el shell `<iswc-doc-demo>`, la galería compartida
(`montarGaleria` / `montarDemoCompartida`, publicadas en `dist/cdn/preview/`) y el playground
`iswc-preview/v1`. **Solo cambia el catálogo** de la app (`view/demo/manifest.json`). Nada de nav,
layout o playground reimplementados: el guardián `W-DEMO-01..04` lo comprueba
(`src/vendor-distributions/shared/tools/demo-compartida.ts`). Detalle:
[[17-demo-compartida|17-demo-compartida.md]].

**iswc-base es el sistema de reuso entre apps.** Las apps (`paty-*`, `tk-*`…) tienen componentes
propios, muchos de dominio; los **generales** se marcan en su `.json` `iswc-preview/v1` con
`"reuso": { "candidato": "iswc-base", "motivo": "…", "propuesta": "iswc-…" }` (schema
`ReusoCandidatoSchema` en `src/previews/_kit/schemas.ts`) para evaluarlos
periódicamente y subirlos al kit.

## Contrato de componente y de control

**Cuatro archivos por componente**, mismo nombre y misma carpeta: `.ts`, `.scss`, `.md` (ficha para
agentes, UTF-8 sin BOM) y `.json` (`iswc-preview/v1`, demos). Un subcomponente definido en el `.ts` del
padre lleva su propio `.md` y `.json`, y su `.json` declara de dónde salen los estilos:
`"anatomy": { "scss": "padre.scss" }`; una página o utilidad sin estilos propios declara
`"anatomy": {}`. **Es parte de la auditoría**: `agents/tests/gobernanza/contrato-cuatro-archivos.test.ts` y
`deno task audit` validan cada tag de `src/manifest.ts` con la misma regla
(`agents/tests/.audit/motor/validators/cuatro-archivos.ts`): los cuatro archivos, frontmatter con rutas reales,
secciones de la ficha y demo con `controls`. Un tag registrado fuera del manifest también falla. En las
apps lo hace `tests/vistas/contrato-componentes.test.ts`. Los contratos por carpeta añaden lo suyo:
`contrato-controles`, `contrato-anatomia` y `contrato-estructura`.

**Todo control interactivo cumple lo mismo:**

| Aspecto | Contrato |
| --- | --- |
| Alto | `--iswc-control-height`; nunca un padding que lo fije a mano. |
| Tamaño | Por `font-size` del contexto; todo en `em`. |
| Densidad | `density="compact"` en el control o en cualquier contenedor del DOM claro (alto de `2em`). |
| Radio | `--iswc-radius-sm`. No existe `--iswc-control-radius`. |
| Foco | `outline: 2px solid var(--iswc-focus)` con `outline-offset: 1px` (2px en botones); sin halos de `box-shadow`. |
| Deshabilitado | `opacity: 0.55`, sin eventos de puntero. |
| Error | `error` + `error-text`, en `--iswc-color-danger`. |
| Variantes de campo | `outlined`, `filled`, `underlined`. |

**Un campo nuevo se compone sobre `<iswc-input>`** (así están `iswc-masked-input` e `iswc-mention`):
reenvía `label`, `hint`, `error`, `variant`… y solo añade su comportamiento propio.

## Diagramas (plugin `iswd-`)

Los diagramas **no son del kit**: viven en el repo [`Jeff-Aporta/iswc-diagrams`](https://github.com/Jeff-Aporta/iswc-diagrams) con el prefijo `iswd-` y se cargan como **plugin**, fijados por SHA (el SHA vive en `demos/diagramas/_plugin.js`; `deno task shas` dice cuál es el último).

```js
await iswcLoader.loadPlugin({
  app: 'diagrams',
  repo: 'Jeff-Aporta/iswc-data-kit',
  sha: '<SHA de 40 hex>',
  prefijo: 'iswd-',
  tags: ['iswd-flowchart'],
});
```

Cada diagrama tiene visor y editor como app del plugin, con el mismo parámetro (`?kind=<kind>&json=<base64url>`): `kind` es `flowchart`, `sequence`, `class`, `state`, `er`, `block`, `component`, `mindmap`, `gantt`, `timeline`, `org-chart`, `sankey`, `quadrant`, `venn`, `usecase`, `swimlane` o `journey`; `json` es el documento completo en base64url.

El estilo visual de los diagramas se llama **`paradigm`** (el de Visual Paradigm): `diagram-style="paradigm"`, o el atributo heredado `theme="paradigm"`. El nombre viejo `insoft` sigue valiendo por alias, pero avisa: está deprecado y se retira en la próxima mayor.

Galería del plugin: <https://jeff-aporta.github.io/iswc-diagrams/view/demo/>.

## Apps externas por usuario + repo + SHA (`cargarPlugin`)

Cualquier app de foundation (que publica `dist/cdn/plugin.json`) se consume sin saber nada de su estructura: las rutas son fijas y solo cambia el SHA.

```js
const crm = await iswcLoader.cargarPlugin({
  usuario: 'Jeff-Aporta', repo: 'crm', sha: '<SHA de 40 hex>',   // nunca main, rama ni SHA corto
  tipo: 'todo',                 // 'componentes' | 'paletas' | 'herramientas' | 'todo'
  paletaDefecto: 'peligro-1',   // opcional; solo manda si el usuario no eligió otra
  // ruta: 'front-crm/dist/cdn/',  // opcional; monorepo (por defecto 'dist/cdn/')
});
// manifiesto  https://cdn.jsdelivr.net/gh/<usuario>/<repo>@<sha>/dist/cdn/plugin.json
// paletas     …/dist/cdn/palettes/<nombre>.json   → quedan en <iswc-palette-selector>
```

Caché por SHA, manifiesto validado con Zod (error con el campo que falla). Paletas: `fijarPaletaDefecto(v)` y `cambiarPaleta(v)` de `styles/palette-registry.js`. Publicar el manifiesto y las paletas desde una app: [[15-spa-y-paginas-sueltas|iswc-foundation ref. 15 §3.1–3.2]]. Contrato completo: `src/cdn/loader.md` § «Plugins externos».

**Para arrancar igual que el kit**, el plugin publica su manifiesto con `deps` (el cierre de cada tag), `chunks` (los
`_chunks/` completos) y `hashes` (hash de contenido del registrador, de cada entrada, de cada chunk y de cada paleta).
Con eso el loader precarga el cierre del plugin en paralelo con su loader (sin cascadas), pide las paletas y las
herramientas en paralelo y usa la caché inmutable del SHA (`cache-first`: nunca revalida). Sin `deps`/`chunks` el cierre
se descubre tag a tag; sin `hashes` la caché del consumidor no puede invalidarse. Detalle del contrato:
`src/cdn/loader.md` § «CONTRATO de rendimiento».

**Forma declarativa** (la misma carga, sin JS): el HTML declara el plugin y el loader lo carga al arrancar.

```html
<script type="application/json" data-iswc-plugin>
{ "usuario": "Jeff-Aporta", "repo": "crm", "sha": "<SHA de 40 hex>", "tipo": "todo" }
</script>
```

El bloque admite un objeto o una lista (varias apps). `iswcLoader.cargarDeclarativos()` devuelve `{ cargados, errores }`;
una entrada rota no tumba la página.

## Bootstrap CDN (apps consumidoras)

Por defecto pin por **commit SHA** (sustituir `{{SHA}}` por la punta actual de
`main`; ver [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/local|tools/local.md]] para resolverlo y refrescarlo).
Excepción: apps que declaran seguimiento continuo (por ejemplo `jagudeloe/frontend-webcomponents`) pueden usar `@main`.

```html
<html lang="es" data-theme="dark" data-palette="delfin">
<head>
  <script type="module"
    src="https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@{{SHA}}/dist/cdn/core/loader.min.mjs"></script>
  <script type="module">
    const L = globalThis.iswcLoader;
    await L.loadCSSBase();
    await L.loadCSSPalettesDefault();
    await L.load("iswc-toast");
  </script>
</head>
<body>
  <iswc-toast placement="bottom-end"></iswc-toast>
</body>
</html>
```

**Paletas (25) y Panda.** `data-palette` acepta una de las 25 paletas generales
del kit (`src/styles/palettes.json`): rojos `cardenal` `rubi` `granate`;
naranjas/amarillos `citrino` `marte` `jupiter` `cobre` `ambar`; verdes `iguana`
`esmeralda` `peridoto` `jade` `menta` `olivino`; azules/cianes `delfin`
(default) `zafiro` `turquesa` `neptuno` `aguamarina` `lapislazuli`;
violetas/rosas `orquidea` `amatista` `flamenco` `tanzanita`; neutro `luna`.
Cada una tiene main (`--iswc-color-brand`), contraste (`--iswc-color-contrast`,
`--iswc-contrast-text`, `--iswc-contrast-soft`), bright (`--iswc-color-bright`),
superficies y textos tintados por su tono. `data-panda` en el mismo nodo que
`data-theme` invierte solo el fondo de la página (`--iswc-bg-page`); papeles,
componentes y textos siguen el tema. El usuario elige ambas con `<iswc-palette-selector>`
(persisten en `iswc:app-cfg` → `palette`, `panda`); `initApp({ palette, panda })`
fija los valores iniciales.

- CSS de documento: `loadCSSBase` + `loadCSSPalettesDefault`. El CSS de cada `is-*` lo carga el propio tag.
- Cargar solo los tags de la vista. `load('actions')` expande a cada `.min.js` de la categoría (no hay bundle). `load('all')` pide todos los tags, no un archivo único.
- Tema: `data-theme` / `data-palette` en `<html>`. Tokens: `--iswc-text`, `--iswc-bg`, `--iswc-border`, `--iswc-accent`, etc.
- Si la app prefiere no depender de red: usar [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/local|/iswc-base:local]] (vendoriza JS y CSS, arranque local con fallback a CDN).

## Arquitectura de apps (patrón jagudeloe / r2admin)

| Capa | Prefijo | Responsabilidad |
| --- | --- | --- |
| Kit | `iswc-*` | UI genérica del CDN |
| Dominio | `tk-*` / `app-*` | Traducir payload a `iswc-*` |
| Shell | `*-app`, `*-nav`, `*-view` | Orquestación, routing, datos |

### CSS de dominio (igual que el kit)

Cada `app-*` / `tk-*` lleva **JS y CSS hermanos**. No van embebidos en el TS.

1. Fuente: `app-files.ts` + `app-files.css`
2. Build: minifica a `dist/cdn/app-files.js` + `dist/cdn/app-files.css`
3. Runtime: `IswcUi.adoptCss(shadow, import.meta.url)` (compatibilidad para código externo al kit, que enlaza su `.css` hermano). Los componentes **del kit** no lo usan: extienden `IswcElement` con `static override css = css` (`import css from 'iswc:css'`) y se registran con `define(Clase)` (ver `agents/specs/componentes.md`, «Forma canónica»).

Tras vaciar el shadow, vuelve a llamar `adoptCss` (los `<link>` se borran con el contenido; las hojas adoptadas por el molde sí sobreviven).

`IswcUi.css(shadow, cssText)` queda solo para prototipos sin archivo hermano.

Docs: [helpers/ui.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/ui.md).

## Prohibido / eliminado

- **`iswc-popup`**: eliminado. No existe alias ni registro. Para paneles anclados usa **`<iswc-popover>`**. Tooltips: **`<iswc-tooltip>`**.
- **`iswc-floating`**: building block **interno** (no es API de producto). No usarlo en apps. El posicionamiento público es `<iswc-popover>` y `<iswc-tooltip>`.
- No hay componentes deprecados en el catálogo público: si la guía dice `status: internal`, no es API.
- `npm` / `npx` / `yarn` / `pnpm` / `bun` / `vite` / `webpack` **para consumir el kit**.

## Lectura de docs (ruta obligatoria)

1. Esta skill (índice y resumen de cada tag).
2. Guía del módulo: `src/components/<carpeta>/<modulo>.md`.
3. Si la API no está en la guía, no inventarla. La fuente solo confirma el contrato escrito.

Base raw: `https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/`

## Convenciones al componer

- Escala: `style="font-size: …em"` / CSS del wrapper. El kit no usa un atributo `size` suelto.
- Iconos: `<iswc-icon icon="familia:icono">` (por ejemplo `mdi:check`).
- Formularios: form-associated del kit. No envolver `<input>` nativos si existe `iswc-input`.
- Overlays posicionados: `<iswc-popover>` / `<iswc-tooltip>`. No reinventar floating UI ni usar `iswc-popup`.
- Charts: payloads declarativos de la guía del módulo. Los diagramas no son del kit: son del plugin `iswd-` (ver «Diagramas» más abajo).
- Listeners en `document` o `window`: solo en `connectedCallback`, y quitarlos en `disconnectedCallback`.
- Estados por atributo del host en CSS propio: `:host([attr])` en el nivel superior (nunca `&[attr]` dentro de `:host { }`).

## Qué no hacer

- Reimplementar botón, modal, tabla, toast, tag, skeleton, spinner, tree, tabs, stepper o chart.
- Traer MUI, React, Iconify o Chart.js directo cuando el kit cubre el caso (si vienes de uno de estos, ver [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/migrate|/iswc-base:migrate]]).
- Usar o documentar `iswc-popup` (eliminado).
- Meter CSS de un componente del kit en el `<head>` (solo tema y paletas).
- Meter el CSS del wrapper de dominio como string dentro del `.ts` (usar el `.css` hermano: `adoptCss` en apps externas; en el kit, `static css` del molde `IswcElement`).
- Inventar props o `data-*` que la guía no documenta.
- Usar APIs ad hoc fuera del contrato de la guía.
- Crear un `tk-*` que pinte UI genérica en vez de delegar a `is-*`.
- Asumir submit nativo de `<iswc-button type="submit">` en forms de light DOM sin el cableado del kit (`requestSubmit`).
- Usar `iswc-split-panel` con un porcentaje alto como sidebar fijo de app (preferir grid CSS).
- Buscar fuentes del kit en la raíz del repo (`components/`, `styles/`): viven en **`src/`**.
- Lógica de preview como string o `eval`: en el kit, `IswcComponentPreview.mount()` más el registry.
- Ignorar `agents/tests/` en git: los `*.test.mjs` se commitean (solo los artefactos van en gitignore).
- Usar `npm`, `npx` o un bundler para instalar o servir el kit en la app consumidora.

## Kit: carta de leyes

Antes de cambiar el repo del kit, leer [`agents/specs/lessons.md`](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/specs/lessons.md). Guardianes: `node tests/llm-contract.test.ts` y el resto de `agents/tests/*.test.mjs`.

## Checklist pre-entrega

- [ ] Cada control visual mapea a un `is-*` existente (o hay una justificación explícita de que no existe).
- [ ] Guía del módulo leída; props y eventos según ese MD.
- [ ] Iconos vía `iswc-icon`.
- [ ] Tema y paleta con tokens `--iswc-*`.
- [ ] Los wrappers de dominio solo traducen datos al kit.
- [ ] CDN: SHA fijado (`{{SHA}}` resuelto), o `@main` si el proyecto sigue la punta, o copia local vía `/iswc-base:local`.
- [ ] CSS de dominio en archivo hermano + `adoptCss` en apps externas, o `static css` del molde `IswcElement` en el kit (no un `const CSS` gigante en el JS).
- [ ] El build de la app emite `.css` minificado junto al `.js` en `dist/cdn`.
- [ ] Sin `npm install`, `npx` ni bundler para el kit.

## Fundar o migrar una app

- **App nueva o extender una existente:** seguir [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/build|/iswc-base:build]].
- **Migrar desde React, MUI, Svelte u otro framework:** seguir [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/migrate|/iswc-base:migrate]].
- **Servir el kit sin depender de CDN en runtime:** seguir [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/local|/iswc-base:local]].
- **Build de una app Deno (`.ts` → `.mjs` optimizado):** no se escribe ni se copia; `src/utils/build.ts` llama a
  `construirApp` del kit desde la URL del pin (`dist/cdn/build/construir-app.ts`): splitting con chunks propios,
  registrador, `deps.json`, `?v=` y bloque de precarga de cada HTML. Paso a paso en
  [`iswc-foundation/references/02-deno-y-build.md`](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/skills/iswc-foundation/references/02-deno-y-build.md);
  contrato en `agents/specs/cdn.md` §Conversor `construirApp`.

Resumen de fundación: HTML con bootstrap CDN, `data-theme` y `data-palette`, shell mínimo (`iswc-main`, `iswc-split-panel` o `iswc-drawer`), `<iswc-toast>` global, y capas de dominio que solo mapean datos a tags del kit. Un componente de dominio por concepto de negocio, y cero UI genérica duplicada.

## Módulos API (sin custom element)

<!-- apis:inicio -->

APIs y módulos **sin** tag `iswc-*`. Misma obligación de reuso que el catálogo de componentes.
Detalle operativo: [`tools/runtime.md`](tools/runtime.md).

| API / módulo | CDN o ruta | Resumen | Guía |
| --- | --- | --- | --- |
| `iswcLoader` | `core/loader.min.mjs` | Entry CDN: loadCSS*, load/ensure/has, pin, configure, espejos jsDelivr -> githack -> Pages, sheets, registerApp, SHA quemado. | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/cdn/loader.md) |
| `IswcUi / Ui` | `helpers/ui.min.mjs` | html, adoptCss, define, css, el: primitivas de apps dominio. No es CE. | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/ui.md) |
| `mdToHtml` | `helpers/md-lite.min.mjs` | Markdown -> HTML sin npm; fences codigo e iswc-* (y los diagramas del plugin `iswd-`). | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/utils/md-lite.md) |
| `resolveIswcFenceTag` | `helpers/md-iswc-fences.min.mjs` | Lang fence iswc-<kind> -> tag del diagrama del plugin (iswd-flowchart, iswd-er-diagram, ...). | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/utils/md-iswc-fences.md) |
| `hydrateMdEmbeds` | `helpers/md-hydrate.min.mjs` | Carga perezosa de los iswc-* que pusieron los renders por defecto del markdown. | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/utils/md-hydrate.md) |
| `md-editor-api` | `helpers/md-editor-api.min.mjs` | CRUD/normalizacion para iswc-md-editor (endpoints, fieldMap, token). | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/utils/md-editor-api.md) |
| `IswcResponseCache` | `helpers/response-cache.min.mjs` | SWR IndexedDB: vivo/leer/guardar/invalidar; no bloquea el pintado. | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/utils/response-cache.md) |
| `ai/motores` | `lib/ai/motores.min.mjs` | IA en el navegador sin UI: ejecutar(herramienta, entrada); 13 motores runonweb fuera de los barriles. | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/ai/ai.md) |
| `ai/descarga` | `lib/ai/descarga.min.mjs` | conDescarga: regla única para bajar un modelo (hasta 20 MB toast; más, modal); pospuesta, medidor. | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/ai/ai.md) |
| `ai/vector-local` | `lib/ai/vector-local.min.mjs` | vectorLocal, cargarCorpus, ordenarPorSentido: buscar por significado con el modelo multilingüe; null si no está. | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/ai/ai.md) |
| `ai/orden` | `lib/ai/orden.min.mjs` | ordenarAplanado: exactas primero, luego embeddings y léxico tolerante. Puro. | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/ai/ai.md) |
| `ai/aplanado` | `lib/ai/aplanado.min.mjs` | Reducción de vectores: aplanar, abrirCorpus, empacar; ajustar (PCA/LDA) en aplanado-ajuste para el build. | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/ai/ai.md) |
| `url-corta` | `core/url-corta.min.mjs` | initUrlCorta, detectarUrlCorta, resolverUrlCorta: al abrir la app con un enlace corto (#u-<codigo>), pregunta al server de la app y lleva al destino; si no sirve, muestra el estado con <iswc-empty-state>. | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/specs/urls-cortas/spec.md) |
| `cargar-controllers` | `core/cargar-controllers.min.mjs` | cargarControllers(api, opciones): carga los controllers de cliente que sirve el API (GET {api}/public-controllers), los cachea por version y avisa cuando la version cambia en caliente. | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/agents/specs/public-controllers/spec.md) |
| `sync-pins` | `agents/scripts/sync-pins.mjs (repo)` | Tras commit del kit: propaga SHA a kit-pin / ISS / PIN (deno task sync:pins). | [docs](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/scripts/sync-pins.mjs) |

<!-- apis:fin -->

## Cómo construir un componente

Regla previa: toda estructura de UI es un componente (ver **Regla de reuso**). Componente nuevo
= `.ts` + `.scss` + `.md` + `.json` (`iswc-preview/v1` con playground `controls`) + entrada en
`src/manifest.ts` (kit) o en `kit-tags.ts` + `view/demo/manifest.json` (app). Si nace en una app
y es general, lleva el marcador `reuso` para subirlo al kit.

Esta skill cubre cómo **consumir** el kit desde apps externas. Si lo que
necesitas es **crear o refactorizar un componente** del propio kit
(añadir un `<iswc-foo>` nuevo, o revisar uno existente para que cumpla
el contrato), sigue la skill paralela:

| Skill | Cuándo |
| --- | --- |
| [[transversales/iswc-full/base/is-webcomponents/agents/skills/build-component/SKILL|build-component/SKILL.md]] | Anatomía obligatoria del `.md`, molde reactivo (`IswcReactive`/`IswcFormControl`, `@prop`, `render()` con `html`, `t()`, eventos tipados), custom states (`this.estado()`), CSS parts y slots, tokens `--iswc-*`, accesibilidad, tests con `node:test` + `assert/strict`, demo en `demos/<cat>/<comp>/<comp>.html`. |

Sub-guías de la skill:

- [[lifecycle|references/lifecycle.md]] — Hooks del molde (`IswcElement` → `IswcReactive` → `IswcFormControl`), repintado, upgrade de propiedades, controles de formulario, cleanup.
- [[states|references/states.md]] — Custom states con `this.estado()`, respaldo `[data-*]`.
- [[parts-slots|references/parts-slots.md]] — `part="..."`, slots semánticos, `:slotted(...)`.
- [[props-events|references/props-events.md]] — Atributos observados, propiedades, eventos `iswc-*` con `composed: true`.
- [[css-tokens|references/css-tokens.md]] — Tokens `--iswc-*`, temas, paletas, `static styleAttrs`.
- [[transversales/iswc-full/base/is-webcomponents/agents/skills/build-component/references/accessibility|references/accessibility.md]] — Semántica, foco, teclado, ARIA, focus management, modales.

## Catálogo de componentes

Índice para agentes. Cada fila es un tag que ya existe: abre la guía y reutilízalo. No reimplementes la fila. Los módulos sin tag están arriba en **Módulos API**.

<!-- catalogo:inicio -->

Cada `.min.js` enlaza la guía de su fila y esta skill.

### layout

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-heading>` | Para los encabezados de una vista cuando se quiere el color tintado de la | [layout/heading.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/heading.md) |
| `<iswc-split-panel>` | Dos paneles que el usuario redimensiona con el separador. | [layout/split-panel.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/split-panel.md) |
| `<iswc-main>` | Región principal desplazable de una página suelta. | [layout/main.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/main.md) |
| `<iswc-card>` | Agrupar información relacionada con encabezado, cuerpo, pie o imagen. | [layout/card.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/card.md) |
| `<iswc-callout>` | Avisos dentro del contenido que el usuario no debe pasar por alto: consejos, advertencias o errores de una sección. | [layout/callout.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/callout.md) |
| `<iswc-details>` | Contenido secundario que se pliega: una sección suelta o un bloque de ayuda. | [layout/details.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/details.md) |
| `<iswc-dialog>` | layout/dialog.md | [layout/dialog.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/dialog.md) |
| `<iswc-drawer>` | Menús, filtros o formularios secundarios que aparecen sin salir de la vista. | [layout/drawer.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/drawer.md) |
| `<iswc-login>` | - Login de una app ISWC con uno o varios proveedores. | [layout/login.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/login.md) |
| `<iswc-login-gate>` | Cortina de acceso: muestra el contenido público (o un mockup) y pide iniciar sesión antes de revelar la parte protegida. | [layout/login-gate.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/login-gate.md) |
| `<iswc-login-dropdown>` | Acceso compacto para la barra: un botón "Entrar" que despliega usuario/contraseña (y opcionalmente pegar un token), con paso de elección entre opciones (p. | [layout/login-dropdown.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/login-dropdown.md) |
| `<iswc-session-menu>` | Sesión del usuario en la barra. | [layout/session-menu.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/session-menu.md) |
| `<iswc-app-shell>` | Armazón de una aplicación: barra superior fija (marca, navegación, acciones) y una vista que hace scroll propio debajo. | [layout/app-shell.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/app-shell.md) |
| `<iswm-estudio-medios>` | El shell de la vista «estudio»: los componentes de medios del plugin, juntos en una pantalla. | [estudio/iswm-estudio-medios.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/estudio/iswm-estudio-medios.md) |
| `<iswc-divider>` | Separar grupos de contenido o de acciones, con o sin texto al centro. | [layout/divider.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/divider.md) |
| `<iswc-scrollspy>` | Resaltar en un índice propio la sección visible al desplazarse. | [layout/scrollspy.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/scrollspy.md) |
| `<iswc-demo>` | Caja de demostración de la galería. | [layout/demo.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/demo.md) |
| `<iswc-page-header>` | Fila de arriba de una vista: ícono, título, subtítulo, un slot para los botones y otro para una ilustración decorativa a la derecha. | [layout/page-header.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/page-header.md) |
| `<iswc-dock>` | Barra compacta de accesos frecuentes (navegación secundaria, launcher de | [layout/dock.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/dock.md) |
| `<iswc-dock-item>` | Ítem de <iswc-dock>. | [layout/dock-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/dock-item.md) |
| `<iswc-block-layout>` | El contenedor flexible: una pieza por función (grupo 19 del plan del ecosistema). | [flex-layout.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/flex-layout.md) |
| `<iswc-flex-layout>` | El contenedor flexible: una pieza por función (grupo 19 del plan del ecosistema). | [flex-layout.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/flex-layout.md) |
| `<iswc-grid-layout>` | El contenedor de rejilla: una pieza por función (grupo 19 del plan del ecosistema). | [grid-layout.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/grid-layout.md) |
| `<iswc-floor-plan>` | El plano del salón: las mesas se arrastran, cada una tiene su estado (libre, ocupada, reservada) y su sector, y el plano filtra. | [floor-plan.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/floor-plan.md) |
| `<iswc-seat-panel>` | El panel de una mesa: la abre y la cierra, le asigna el garzón y lista los comensales con su cuenta. | [seat-panel.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/seat-panel.md) |
| `<iswc-table-chip>` | La pastilla de una mesa: su número, su capacidad, su sector y su estado, con la «R» de la mesa reservada. | [table-chip.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/table-chip.md) |

### actions

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-button>` | Acciones, selección de comandos y menús interactivos. | [actions/button.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/button.md) |
| `<iswc-button-group>` | Acciones, selección de comandos y menús interactivos. | [actions/button-group.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/button-group.md) |
| `<iswc-copy-button>` | Acciones, selección de comandos y menús interactivos. | [actions/copy-button.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/copy-button.md) |
| `<iswc-share-button>` | Botón de compartir enlace, reporte o captura hacia WhatsApp, Mail, etc. | [actions/share-button.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/share-button.md) |
| `<iswc-check-icon-button>` | Acciones, selección de comandos y menús interactivos. | [actions/check-icon-button.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/check-icon-button.md) |
| `<iswc-dropdown>` | actions/dropdown.md | [actions/dropdown.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/dropdown.md) |
| `<iswc-dropdown-item>` | actions/dropdown-item.md | [actions/dropdown-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/dropdown-item.md) |
| `<iswc-opciones>` | Panel de opciones o de confirmación que se adapta a la pantalla: hoja inferior en móvil, desplegable anclado al disparador o modal centrado en escritorio. | [actions/opciones.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/opciones.md) |
| `<iswc-opcion>` | Declaración de una opción del panel de <iswc-opciones>: valor, etiqueta, icono, tono y estado deshabilitado. | [actions/opcion.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/opcion.md) |
| `<iswc-fab>` | Acciones, selección de comandos y menús interactivos. | [actions/fab.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/fab.md) |
| `<iswc-context-menu>` | Acciones, selección de comandos y menús interactivos. | [actions/context-menu.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/context-menu.md) |
| `<iswc-speed-dial>` | Acciones, selección de comandos y menús interactivos. | [actions/speed-dial.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/speed-dial.md) |
| `<iswc-speed-dial-action>` | Acción hija de <iswc-speed-dial>. | [actions/speed-dial-action.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/speed-dial-action.md) |

### media

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-icon>` | Iconos, identidad visual y reproducción de video. | [media/icon.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/media/icon.md) |
| `<iswc-avatar>` | Iconos, identidad visual y reproducción de video. | [media/avatar.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/avatar.md) |
| `<iswc-theme-img>` | Una sola imagen que muestra la variante dark o light según el contenedor de tema del kit (misma cascada que <iswc-theme-toggle>). | [media/theme-img.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/theme-img.md) |
| `<iswc-figure>` | Figura de contenido: una imagen (con variante dark/light opcional), su pie y, si se pide, un enlace «abrir en una pestaña nueva». | [media/figure.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/figure.md) |
| `<iswc-video>` | Iconos, identidad visual y reproducción de video. | [media/video.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/video.md) |
| `<iswc-speech>` | Asistentes, dictado al campo, leer un resultado en voz alta. | [media/speech.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/speech.md) |
| `<iswc-media-recorder>` | Notas de voz, captura de pantalla, clip de webcam. | [media/media-recorder.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/media-recorder.md) |
| `<iswc-video-playlist>` | Iconos, identidad visual y reproducción de video. | [media/video-playlist.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/video-playlist.md) |
| `<iswc-parallax-collage>` | Collage por capas, con imágenes y formas teñidas con la paleta activa. | [media/parallax-collage.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/parallax-collage.md) |
| `<iswc-ai-tool>` | Una herramienta de IA que corre en el navegador con runonweb, elegida por props. | [media/ai-tool.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/ai-tool.md) |
| `<iswc-person>` | Una persona en línea: avatar con iniciales, nombre (o usuario) y un detalle. | [media/person.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/person.md) |
| `<iswc-barcode>` | Etiquetas de producto, tiquetes, remisiones: cualquier caso que necesite un | [media/barcode.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/barcode.md) |
| `<iswc-barcode-scanner>` | Inventario, escanear un QR de producto. | [media/barcode-scanner.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/barcode-scanner.md) |
| `<iswc-image-editor>` | Foto de perfil, logo de empresa, adjuntos que deban recortarse antes de | [media/image-editor.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/image-editor.md) |
| `<iswc-icon-explorer>` | Explorador de las familias e íconos de Iconify: buscar, filtrar por familia y copiar el nombre para <iswc-icon>. | [media/icon-explorer.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/media/icon-explorer.md) |
| `<iswc-qrcode>` | Enlaces cortos, datos de contacto, referencias de pago: cualquier carga que | [media/qrcode.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/qrcode.md) |
| `<iswc-media-assign>` | La imagen de cada producto (o de cada nodo de la jerarquía): la galería de imágenes, la vista previa del resultado y el guardado. | [media-assign.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/media-assign.md) |
| `<iswc-ai-chat-panel>` | El panel de **pregunta y respuesta sobre los datos del negocio**: la persona pregunta en lenguaje natural y la respuesta trae el. | [ai-chat-panel.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/ai-chat-panel.md) |

### feedback

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-spinner>` | Estado, progreso, confirmación, carga o resultado de operaciones. | [feedback/spinner.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/spinner.md) |
| `<iswc-badge>` | Estado, progreso, confirmación, carga o resultado de operaciones. | [feedback/badge.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/badge.md) |
| `<iswc-tag>` | Estado, progreso, confirmación, carga o resultado de operaciones. | [feedback/tag.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/tag.md) |
| `<iswc-skeleton>` | Estado, progreso, confirmación, carga o resultado de operaciones. | [feedback/skeleton.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/skeleton.md) |
| `<iswc-progress-bar>` | Estado, progreso, confirmación, carga o resultado de operaciones. | [feedback/progress-bar.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/progress-bar.md) |
| `<iswc-progress-ring>` | Estado, progreso, confirmación, carga o resultado de operaciones. | [feedback/progress-ring.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/progress-ring.md) |
| `<iswc-theme-toggle>` | Estado, progreso, confirmación, carga o resultado de operaciones. | [feedback/theme-toggle.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/theme-toggle.md) |
| `<iswc-prefs-clear>` | Auditoría UX/UI, demos, o un control de “restablecer paneles” en herramientas internas. | [feedback/prefs-clear.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/prefs-clear.md) |
| `<iswc-toast>` | Estado, progreso, confirmación, carga o resultado de operaciones. | [feedback/toast.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/toast.md) |
| `<iswc-toast-item>` | Estado, progreso, confirmación, carga o resultado de operaciones. | [feedback/toast-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/toast-item.md) |
| `<iswc-tooltip>` | Estado, progreso, confirmación, carga o resultado de operaciones. | [feedback/tooltip.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/tooltip.md) |
| `<iswc-cdn-snippet>` | Panel de consumo por CDN con una sola estrategia: loader.min.mjs. | [feedback/cdn-snippet.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/cdn-snippet.md) |
| `<iswc-popconfirm>` | Estado, progreso, confirmación, carga o resultado de operaciones. | [feedback/popconfirm.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/popconfirm.md) |
| `<iswc-confirm-modal>` | Cuando la acción es destructiva o irreversible y conviene detener al usuario: | [feedback/confirm-modal.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/confirm-modal.md) |
| `<iswc-stream-bubble>` | Burbuja de una respuesta que llega por partes: estado, pasos previos, escritura letra a letra y markdown ligero. | [feedback/stream-bubble.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/stream-bubble.md) |
| `<iswc-status-pill>` | Pastilla de una línea para un paso de un proceso: spinner o ícono, la frase y el rótulo del estado. | [feedback/status-pill.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/status-pill.md) |
| `<iswc-loading>` | Indicador de carga en línea: spinner y texto opcional. | [feedback/loading.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/loading.md) |
| `<iswc-empty-state>` | Lo que se ve cuando una lista o un panel no tiene datos, está cargando o falló: ícono, título, texto y una acción opcional. | [feedback/empty-state.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/empty-state.md) |
| `<iswc-palette-selector>` | Dejar que el usuario elija la paleta (y Panda) de la app o de un contenedor. | [feedback/palette-selector.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/palette-selector.md) |
| `<iswc-offline-indicator>` | El estado de conexión de la app (en línea, caída o forzado) y el aviso del riesgo de perder información cuando no hay conexión. | [offline-indicator.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/offline/offline-indicator.md) |

### helpers

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-popover>` | Formato, observación y posicionamiento reutilizable sobre APIs nativas. | [helpers/popover.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/popover.md) |
| `<iswc-ui>` | Primitivas de render para apps consumidoras del kit. | [helpers/ui.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/ui.md) |
| `<iswc-lightbox>` | Relaciones, flujos, estados, estructura o tiempo desde payloads declarativos. | [helpers/lightbox.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/lightbox.md) |
| `<iswc-relative-time>` | Formato, observación y posicionamiento reutilizable sobre APIs nativas. | [helpers/relative-time.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/relative-time.md) |
| `<iswc-format>` | Web Component genérico de formateo con Intl. | [helpers/format.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/format.md) |
| `<iswc-observer>` | Web Component genérico que envuelve IntersectionObserver, MutationObserver y ResizeObserver vía type. | [helpers/observer.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/observer.md) |
| `<iswc-wake-lock>` | Lectura, dashboard, receta paso a paso, vídeo. | [helpers/wake-lock.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/wake-lock.md) |
| `<iswc-offscreen-canvas>` | Pintar 2D/3D pesado sin congelar el hilo de UI. | [helpers/offscreen-canvas.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/offscreen-canvas.md) |
| `<iswc-format-date>` | Formato, observación y posicionamiento reutilizable sobre APIs nativas. | [helpers/format-date.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/format-date.md) |
| `<iswc-format-number>` | Formato, observación y posicionamiento reutilizable sobre APIs nativas. | [helpers/format-number.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/format-number.md) |
| `<iswc-format-bytes>` | Formato, observación y posicionamiento reutilizable sobre APIs nativas. | [helpers/format-bytes.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/format-bytes.md) |
| `<iswc-intersection-observer>` | Formato, observación y posicionamiento reutilizable sobre APIs nativas. | [helpers/intersection-observer.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/intersection-observer.md) |
| `<iswc-mutation-observer>` | Formato, observación y posicionamiento reutilizable sobre APIs nativas. | [helpers/mutation-observer.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/mutation-observer.md) |
| `<iswc-resize-observer>` | Formato, observación y posicionamiento reutilizable sobre APIs nativas. | [helpers/resize-observer.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/resize-observer.md) |
| `<iswc-md-render>` | - Mostrar un bloque MD embebido en una página o card. | [helpers/md-render.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/md-render.md) |
| `<iswc-floating>` | Building block de posicionamiento anclado: coloca un panel respecto de un ancla resolviendo flip, shift, auto-size, flecha y hover bridge sobre _shared/position.js. | [helpers/floating.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/helpers/floating.md) |

### navigation

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-breadcrumb>` | Orientación, movimiento entre vistas y navegación jerárquica o secuencial. | [navigation/breadcrumb.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/breadcrumb.md) |
| `<iswc-pager>` | Paso a la página anterior y a la siguiente, cada lado con un rótulo pequeño («← Anterior», «Siguiente →») y el título de la otra página. | [navigation/pager.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/pager.md) |
| `<iswc-breadcrumb-item>` | Orientación, movimiento entre vistas y navegación jerárquica o secuencial. | [navigation/breadcrumb-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/breadcrumb-item.md) |
| `<iswc-app-nav>` | Pestañas de la barra de una app: una fila primaria y filas secundarias que dependen de ella (p. | [navigation/app-nav.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/app-nav.md) |
| `<iswc-tab-group>` | Orientación, movimiento entre vistas y navegación jerárquica o secuencial. | [navigation/tab-group.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tab-group.md) |
| `<iswc-tab>` | Orientación, movimiento entre vistas y navegación jerárquica o secuencial. | [navigation/tab.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tab.md) |
| `<iswc-tab-panel>` | Orientación, movimiento entre vistas y navegación jerárquica o secuencial. | [navigation/tab-panel.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tab-panel.md) |
| `<iswc-scroller>` | Orientación, movimiento entre vistas y navegación jerárquica o secuencial. | [navigation/scroller.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/scroller.md) |
| `<iswc-carousel>` | Orientación, movimiento entre vistas y navegación jerárquica o secuencial. | [navigation/carousel.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/carousel.md) |
| `<iswc-carousel-item>` | Lámina de <iswc-carousel>. | [navigation/carousel-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/carousel-item.md) |
| `<iswc-tree>` | Orientación, movimiento entre vistas y navegación jerárquica o secuencial. | [navigation/tree.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tree.md) |
| `<iswc-tree-item>` | Nodo de <iswc-tree>. | [navigation/tree-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tree-item.md) |
| `<iswc-stepper>` | Orientación, movimiento entre vistas y navegación jerárquica o secuencial. | [navigation/stepper.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/stepper.md) |
| `<iswc-stepper-step>` | Paso de <iswc-stepper>. | [navigation/stepper-step.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/stepper-step.md) |
| `<iswc-pagination>` | Paginación numérica: pista de números desplazable (flechas, Shift+rueda, arrastre táctil) y selector de tamaño opcional. | [navigation/pagination.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/pagination.md) |
| `<iswc-mega-menu>` | Cabeceras con muchas secciones que no caben en un dropdown de una columna. | [navigation/mega-menu.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/mega-menu.md) |
| `<iswc-tree-view>` | La jerarquía con arrastre entre ramas y estado por nodo: la mesa (o la ficha) se mueve de sector arrastrándola y conserva su. | [tree-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tree-view.md) |

### forms

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-combobox>` | Captura, selección y validación de valores compatibles con formularios. | [forms/combobox.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/combobox.md) |
| `<iswc-option>` | Captura, selección y validación de valores compatibles con formularios. | [forms/option.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/option.md) |
| `<iswc-checkbox>` | Captura, selección y validación de valores compatibles con formularios. | [forms/checkbox.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/checkbox.md) |
| `<iswc-switch>` | Captura, selección y validación de valores compatibles con formularios. | [forms/switch.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/switch.md) |
| `<iswc-radio-group>` | Captura, selección y validación de valores compatibles con formularios. | [forms/radio-group.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/radio-group.md) |
| `<iswc-radio>` | Captura, selección y validación de valores compatibles con formularios. | [forms/radio.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/radio.md) |
| `<iswc-input>` | Captura, selección y validación de valores compatibles con formularios. | [forms/input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/input.md) |
| `<iswc-textarea>` | Captura, selección y validación de valores compatibles con formularios. | [forms/textarea.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/textarea.md) |
| `<iswc-slider>` | Captura, selección y validación de valores compatibles con formularios. | [forms/slider.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/slider.md) |
| `<iswc-rating>` | Captura, selección y validación de valores compatibles con formularios. | [forms/rating.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/rating.md) |
| `<iswc-select>` | Captura, selección y validación de valores compatibles con formularios. | [forms/select.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/select.md) |
| `<iswc-color-picker>` | Captura, selección y validación de valores compatibles con formularios. | [forms/color-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/color-picker.md) |
| `<iswc-file-input>` | Captura, selección y validación de valores compatibles con formularios. | [forms/file-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/file-input.md) |
| `<iswc-date-picker>` | Captura, selección y validación de valores compatibles con formularios. | [forms/date-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-picker.md) |
| `<iswc-month-calendar>` | Captura, selección y validación de valores compatibles con formularios. | [forms/month-calendar.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/month-calendar.md) |
| `<iswc-year-calendar>` | Captura, selección y validación de valores compatibles con formularios. | [forms/year-calendar.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/year-calendar.md) |
| `<iswc-date-range-picker>` | Captura, selección y validación de valores compatibles con formularios. | [forms/date-range-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-range-picker.md) |
| `<iswc-time-clock>` | Captura, selección y validación de valores compatibles con formularios. | [forms/time-clock.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/time-clock.md) |
| `<iswc-time-range-dial>` | Franja horaria (inicio → fin) sobre un reloj circular de 24 h, con la duración en el centro. | [forms/time-range-dial.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/time-range-dial.md) |
| `<iswc-digital-clock>` | Captura, selección y validación de valores compatibles con formularios. | [forms/digital-clock.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/digital-clock.md) |
| `<iswc-date-field>` | Captura, selección y validación de valores compatibles con formularios. | [forms/date-field.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-field.md) |
| `<iswc-time-field>` | Captura, selección y validación de valores compatibles con formularios. | [forms/time-field.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/time-field.md) |
| `<iswc-date-time-field>` | Captura, selección y validación de valores compatibles con formularios. | [forms/date-time-field.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-time-field.md) |
| `<iswc-date-input>` | Captura, selección y validación de valores compatibles con formularios. | [forms/date-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-input.md) |
| `<iswc-time-input>` | Captura, selección y validación de valores compatibles con formularios. | [forms/time-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/time-input.md) |
| `<iswc-date-time-input>` | Captura, selección y validación de valores compatibles con formularios. | [forms/date-time-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-time-input.md) |
| `<iswc-date-range-input>` | Captura, selección y validación de valores compatibles con formularios. | [forms/date-range-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-range-input.md) |
| `<iswc-md-editor>` | Editor de documentos en markdown: el alias de `<iswc-doc-editor>` con su modo `markdown` fijado. | [forms/md-editor.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/md-editor.md) |
| `<iswc-pin-input>` | Captura, selección y validación de valores compatibles con formularios. | [forms/pin-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/pin-input.md) |
| `<iswc-tenant-selector>` | Selector del cliente activo (empresa, organización, espacio) para apps con varios clientes. | [forms/tenant-selector.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/tenant-selector.md) |
| `<iswc-masked-input>` | Entrada de texto con formato fijo y verificable carácter a carácter. | [forms/masked-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/masked-input.md) |
| `<iswc-inline-edit>` | Editar un campo suelto dentro de una vista de lectura (título de documento, | [forms/inline-edit.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/inline-edit.md) |
| `<iswc-mention>` | Comentarios, notas y descripciones donde el usuario menciona personas o | [forms/mention.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/mention.md) |
| `<iswc-duration-picker>` | Capturar una duración (tiempo trabajado, tiempo estimado, temporizador), no | [forms/duration-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/duration-picker.md) |
| `<iswc-dropzone>` | Para adjuntar varios archivos con retroalimentación visual: soportes de una | [forms/dropzone.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/dropzone.md) |
| `<iswc-full-calendar>` | Mostrar y navegar una agenda: reservas, vencimientos, programación de tareas. | [forms/full-calendar.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/full-calendar.md) |
| `<iswc-signature>` | Capturar una firma o un trazo libre para adjuntarlo a un documento | [forms/signature.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/signature.md) |
| `<iswc-rte>` | Capturar contenido con formato (notas, descripciones, plantillas de correo) | [forms/rte.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/rte.md) |
| `<iswc-doc-editor>` | Cuando el usuario necesita redactar contenido estructurado y libre — | [forms/doc-editor.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/doc-editor.md) |
| `<iswc-discount-control>` | Los descuentos y las promociones que aplican a un importe: los lista, deja aplicar uno y calcula el importe del descuento y el. | [discount-control.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/discount-control.md) |
| `<iswc-modifier-picker>` | Los extras (los modificadores) de un producto: los lista con su precio, deja elegir entre un mínimo y un máximo, admite una nota. | [modifier-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/modifier-picker.md) |
| `<iswc-money-input>` | Campo de importe con su moneda y sus decimales: normaliza lo que se escribe, muestra el importe con su moneda y avisa del valor. | [money-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/money-input.md) |
| `<iswc-tips-input>` | La propina de un cobro: por porcentaje sobre el consumo o por importe escrito, con los porcentajes sugeridos y el cálculo sobre. | [tips-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/tips-input.md) |
| `<iswc-api-credentials>` | La credencial (clave de API) de una integración: la guarda en la base de datos del navegador, la enmascara y avisa si la copia. | [api-credentials.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/api-credentials.md) |
| `<iswc-branch-selector>` | El selector de local de una cadena: la jerarquía (cadena → zona → local), el camino del nodo activo y el aviso del alcance de los. | [branch-selector.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/locales/branch-selector.md) |
| `<iswc-reservation-form>` | El alta y la edición de una reserva: la fecha, la hora, la mesa, el turno y el cliente. | [reservation-form.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/reservas/reservation-form.md) |

### code

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-code>` | - Editar o revisar snippets HTML/CSS/JS/TS/JSX/Python en la UI. | [code/code.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/code/code.md) |

### data

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-data-grid>` | data/data-grid.md | [data/data-grid.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/data-grid.md) |
| `<iswc-stat>` | Presentación, comparación, movimiento u organización de datos estructurados. | [data/stat.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/stat.md) |
| `<iswc-trace-log>` | Log de un proceso: cabecera plegable con el resumen y, desplegada, cada paso con su tiempo, nivel, etapa, mensaje, duración y datos. | [data/trace-log.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/trace-log.md) |
| `<iswc-stat-group>` | Fila de indicadores: iswc-stat en una rejilla que se acomoda al ancho. | [data/stat-group.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/stat-group.md) |
| `<iswc-meta-list>` | Lista de metadatos clave → valor, agrupada por secciones con título (ubicación, autor, estado, etiquetas, ruta…). | [data/meta-list.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/meta-list.md) |
| `<iswc-transfer>` | Presentación, comparación, movimiento u organización de datos estructurados. | [data/transfer.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/transfer.md) |
| `<iswc-transfer-item>` | Ítem de <iswc-transfer>. | [data/transfer-item.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/transfer-item.md) |
| `<iswc-audit-trail>` | La trazabilidad de los movimientos: quién los hizo, cuándo, qué cambió y desde qué local, con los filtros por local, por usuario y por acción. | [data/audit-trail.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/audit-trail.md) |
| `<iswc-bulk-clone-progress>` | El progreso de la clonacion masiva entre locales con su historial y su estado. | [data/bulk-clone-progress.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/bulk-clone-progress.md) |
| `<iswc-export-bar>` | Exporta el conjunto filtrado a CSV y a Excel y avisa del estado de la descarga. | [data/export-bar.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/export-bar.md) |
| `<iswc-kpi-dashboard>` | Tablero de indicadores: la variación contra el periodo anterior y un gráfico por indicador. | [data/kpi-dashboard.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/kpi-dashboard.md) |
| `<iswc-permission-matrix>` | Matriz de roles por permiso: cada fila es un rol y cada columna un permiso; la celda se cambia y queda avisada. | [data/permission-matrix.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/permission-matrix.md) |
| `<iswc-purchase-order>` | Orden de compra con lineas, cantidades, proveedor, total y la lista de las ordenes guardadas. | [data/purchase-order.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/purchase-order.md) |
| `<iswc-receiving-sheet>` | El ingreso de una factura o de la mercadería: reparte las líneas entre bodegas y calcula el stock que queda en cada una. | [data/receiving-sheet.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/receiving-sheet.md) |
| `<iswc-recipe-editor>` | El escandallo de una receta: los insumos, el rendimiento, el costo y el margen del plato. | [data/recipe-editor.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/recipe-editor.md) |
| `<iswc-report-filters>` | Barra de filtros de los reportes: rango de fechas, local, canal, usuario y turno. Emite el conjunto de filtros aplicados. | [data/report-filters.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/report-filters.md) |
| `<iswc-stock-count>` | Toma de inventario: se cuenta por insumo, se ve la diferencia y se genera el ajuste. | [data/stock-count.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/stock-count.md) |
| `<iswc-stock-level>` | El nivel de stock de un insumo: la cantidad, el mínimo, el aviso y la unidad de medida. Calcula el estado y avisa del cambio. | [data/stock-level.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/stock-level.md) |
| `<iswc-unit-converter>` | Convierte una cantidad entre las unidades de un mismo insumo y aplica el rendimiento de la receta (cuántas unidades rinde). | [data/unit-converter.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/unit-converter.md) |
| `<iswc-warehouse-tree>` | Bodegas con jerarquia, existencias por bodega y traspaso entre bodegas. | [data/warehouse-tree.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/warehouse-tree.md) |
| `<iswdt-panel>` | Shell de la vista «panel»: indicadores, tabla y metadatos con los componentes de la LIB. | [panel/iswdt-panel.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/panel/iswdt-panel.md) |
| `<iswc-kanban>` | Presentación, comparación, movimiento u organización de datos estructurados. | [data/kanban.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/kanban.md) |
| `<iswc-kanban-column>` | Columna de <iswc-kanban>. | [data/kanban-column.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/kanban-column.md) |
| `<iswc-kanban-card>` | Tarjeta de <iswc-kanban>. | [data/kanban-card.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/kanban-card.md) |
| `<iswc-pivot-table>` | - Cruzar dos dimensiones de un mismo conjunto de datos (ventas por vendedor × | [data/pivot-table.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/pivot-table.md) |
| `<iswc-spreadsheet>` | - El usuario necesita calcular y dar formato como en Excel: presupuestos, cuadres, simuladores. | [data/spreadsheet.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/spreadsheet.md) |
| `<iswc-ag-grid>` | Grillas densas con reorder/resize/pin/hide, filtros por columna, sidebar de columnas y estado | [data/ag-grid.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/ag-grid.md) |
| `<iswc-cart>` | El carrito: las líneas del pedido con su cantidad y su nota por ítem, y los totales (el subtotal, el descuento y el total). | [cart.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/cart/cart.md) |
| `<iswc-cash-count>` | El conteo de efectivo por denominación: cuenta el dinero de la caja, muestra la diferencia con lo esperado y cierra el conteo. | [cash-count.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/cash/cash-count.md) |
| `<iswc-cash-session>` | El turno y la caja: abre el turno dejando el efectivo inicial, muestra los movimientos del turno y lo cierra con el cierre X y el. | [cash-session.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/cash/cash-session.md) |
| `<iswc-shift-prices>` | Las reglas de precio por turno o franja: las lista, deja aplicar una (con el total que queda) y avisa de las que se solapan. | [shift-prices.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/cash/shift-prices.md) |
| `<iswc-catalog-grid>` | Grilla del catálogo: los productos agrupados por categoría, con su precio y su disponibilidad, el filtro por texto y la marca del. | [catalog-grid.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/catalog/catalog-grid.md) |
| `<iswc-checkout-sheet>` | La hoja de cobro: la forma de pago, el descuento, la propina y el resumen (el consumo, el descuento, la propina y el total). | [checkout-sheet.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/checkout/checkout-sheet.md) |
| `<iswc-split-bill>` | La división de la cuenta: en partes iguales o por monto, y el reparto del total entre las personas. | [split-bill.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/checkout/split-bill.md) |
| `<iswc-courier-list>` | La lista de repartidores: cada uno con su estado (libre, ocupado, en descanso o fuera de línea), la carga que tiene asignada y el. | [courier-list.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/delivery/courier-list.md) |
| `<iswc-delivery-board>` | La bandeja de delivery: una columna por estado (recibido, en preparación, en camino y entregado), con el canal de cada pedido y. | [delivery-board.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/delivery/delivery-board.md) |
| `<iswc-delivery-zone-map>` | El mapa de las zonas de despacho: los polígonos de las zonas, la tarifa de cada una y la zona que queda dibujada (la elegida). | [delivery-zone-map.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/delivery/delivery-zone-map.md) |
| `<iswc-proof-of-delivery>` | La prueba de una entrega: pide el código de cuatro dígitos, admite una foto de evidencia y cierra la entrega solo si el código. | [proof-of-delivery.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/delivery/proof-of-delivery.md) |
| `<iswc-kds-board>` | El tablero de la cocina: una columna por estación, con el cronómetro de cada comanda, la alerta de retraso, el timbre del pedido. | [kds-board.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/kds/kds-board.md) |
| `<iswc-prep-checklist>` | El checklist de preparación de un plato: los puntos de su receta, con los que ya están hechos marcados. | [prep-checklist.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/kds/prep-checklist.md) |
| `<iswc-ticket-item-row>` | La línea de comanda: el plato, la cantidad, la nota de cocción (en rojo) y el estado de preparación. | [ticket-item-row.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/kds/ticket-item-row.md) |
| `<iswc-ticket-preview>` | La vista imprimible de la comanda o de la precuenta: los ítems, las notas y los totales, con la forma de un papel. | [ticket-preview.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/ticket/ticket-preview.md) |
| `<iswc-coupon-list>` | La lista de cupones: la vigencia, el estado, los usos y el historial de canje de cada uno. | [coupon-list.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/crm/coupon-list.md) |
| `<iswc-customer-profile>` | La ficha del cliente: sus datos, el historial de compra, los canjes y el valor acumulado. | [customer-profile.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/crm/customer-profile.md) |
| `<iswc-fiscal-document-list>` | El historial de documentos fiscales: la lista de lo emitido, con el filtro por fecha, por tipo y por estado. | [fiscal-document-list.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/fiscal/fiscal-document-list.md) |
| `<iswc-fiscal-document-view>` | El documento fiscal: el QR, el folio, el CUFE y los datos del emisor, listo para imprimir y para reimprimir. | [fiscal-document-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/fiscal/fiscal-document-view.md) |
| `<iswc-integration-catalog>` | El catálogo de integraciones: la lista filtrable por país, por categoría y por estado, con la ficha de cada integración. | [integration-catalog.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/integraciones/integration-catalog.md) |
| `<iswc-order-void>` | Anula una orden cerrada y reinicia sus pagos: pide un motivo **obligatorio**, avisa de lo que va a pasar y deja la orden anulada. | [order-void.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/ventas/order-void.md) |
| `<iswc-promotion-builder>` | El asistente de creación de una promoción: tres pasos (beneficio, audiencia y especificaciones), el resumen al lado y el guardado. | [promotion-builder.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/crm/promotion-builder.md) |
| `<iswc-reservation-board>` | La agenda de reservas por día: la lista del día, el estado de cada reserva, el filtro por estado y por turno y la ficha de la. | [reservation-board.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/reservas/reservation-board.md) |
| `<iswc-segment-picker>` | Elige la audiencia de una promoción: un grupo de clientes, un segmento (con su criterio a la vista) o nadie. | [segment-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/crm/segment-picker.md) |
| `<iswc-sync-queue>` | La cola de lo pendiente de sincronizar: lo que falta por salir, en ORDEN DE SALIDA (el primero en la cola es el primero que sale). | [sync-queue.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/sincronizacion/sync-queue.md) |

### data-viz

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-chart>` | Ver la guía del módulo antes de crear otro control. | [charts/chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/chart.md) |
| `<iswc-bar-chart>` | Ver la guía del módulo antes de crear otro control. | [charts/bar-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/bar-chart.md) |
| `<iswc-line-chart>` | Ver la guía del módulo antes de crear otro control. | [charts/line-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/line-chart.md) |
| `<iswc-pie-chart>` | Ver la guía del módulo antes de crear otro control. | [charts/pie-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/pie-chart.md) |
| `<iswc-doughnut-chart>` | Ver la guía del módulo antes de crear otro control. | [charts/doughnut-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/doughnut-chart.md) |
| `<iswc-radar-chart>` | Ver la guía del módulo antes de crear otro control. | [charts/radar-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/radar-chart.md) |
| `<iswc-polar-area-chart>` | Ver la guía del módulo antes de crear otro control. | [charts/polar-area-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/polar-area-chart.md) |
| `<iswc-scatter-chart>` | Ver la guía del módulo antes de crear otro control. | [charts/scatter-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/scatter-chart.md) |
| `<iswc-bubble-chart>` | Ver la guía del módulo antes de crear otro control. | [charts/bubble-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/bubble-chart.md) |
| `<iswc-sparkline>` | Ver la guía del módulo antes de crear otro control. | [charts/sparkline.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/sparkline.md) |
| `<iswc-waterfall-chart>` | Ver la guía del módulo antes de crear otro control. | [charts/waterfall-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/waterfall-chart.md) |
| `<iswc-funnel-chart>` | Ver la guía del módulo antes de crear otro control. | [charts/funnel-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/funnel-chart.md) |
| `<iswc-treemap>` | Ver la guía del módulo antes de crear otro control. | [charts/treemap.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/treemap.md) |
| `<iswc-gauge>` | Presentación, comparación, movimiento u organización de datos estructurados. | [data/gauge.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/gauge.md) |
| `<iswc-heatmap>` | Ver la guía del módulo antes de crear otro control. | [data-viz/heatmap.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/data-viz/heatmap.md) |
| `<iswc-maps>` | Ver la guía del módulo antes de crear otro control. | [data-viz/maps.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/data-viz/maps.md) |
| `<iswc-map-marker>` | Marcador de <iswc-maps>. | [data-viz/map-marker.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/data-viz/map-marker.md) |

### overlays

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-json-dialog>` | Ver o editar un documento como JSON en un diálogo. | [overlays/json-dialog.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/overlays/json-dialog.md) |
| `<iswc-semantic-search>` | Búsqueda global: un botón que abre iswc-command-palette (Ctrl+K) con los comandos de la app. | [overlays/semantic-search.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/overlays/semantic-search.md) |
| `<iswc-command-palette>` | Paleta de comandos, visor de documentos y ventanas flotantes. | [overlays/command-palette.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/overlays/command-palette.md) |
| `<iswc-pdf-viewer>` | Paleta de comandos, visor de documentos y ventanas flotantes. | [overlays/pdf-viewer.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/overlays/pdf-viewer.md) |
| `<iswc-window>` | Paleta de comandos, visor de documentos y ventanas flotantes. | [overlays/window.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/overlays/window.md) |

### diagrams

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswd-block-diagram>` | Diagrama de bloques en SVG generado desde datos declarativos, sin Mermaid. | [vistas/iswd-block-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-block-diagram.md) |
| `<iswd-class-diagram>` | Diagrama de clases UML en SVG con paquetes, atributos, métodos y relaciones, sin Mermaid. | [vistas/iswd-class-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-class-diagram.md) |
| `<iswd-component-diagram>` | Diagrama de componentes UML en SVG con paquetes y conexiones ruteadas, sin Mermaid. | [vistas/iswd-component-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-component-diagram.md) |
| `<iswd-diagram-lightbox>` | Visor ampliado de diagramas: abre un diagrama a pantalla completa con zoom y desplazamiento. | [vistas/iswd-diagram-lightbox.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-diagram-lightbox.md) |
| `<iswd-er-diagram>` | Diagrama entidad-relación en SVG con tablas, columnas y cardinalidades, sin Mermaid. | [vistas/iswd-er-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-er-diagram.md) |
| `<iswd-er-editor>` | Editor visual de entidad-relación: dibuja el diagrama y comparte el resultado con un enlace. | [editores/iswd-er-editor.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/editores/iswd-er-editor.md) |
| `<iswd-flowchart>` | Diagrama de flujo en SVG con carriles, decisiones y rutas ortogonales, sin Mermaid. | [vistas/iswd-flowchart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-flowchart.md) |
| `<iswd-gantt>` | Diagrama de Gantt en SVG con tareas, fechas, dependencias e hitos, sin Mermaid. | [vistas/iswd-gantt.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-gantt.md) |
| `<iswd-journey-map>` | Mapa de recorrido de usuario en SVG: etapas, acciones y nivel de satisfacción, sin Mermaid. | [vistas/iswd-journey-map.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-journey-map.md) |
| `<iswd-mindmap>` | Mapa mental en SVG que parte de una idea central y se ramifica en subtemas, sin Mermaid. | [vistas/iswd-mindmap.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-mindmap.md) |
| `<iswd-org-chart>` | Organigrama jerárquico de arriba hacia abajo a partir de un árbol de personas o áreas, sin Mermaid. | [vistas/iswd-org-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-org-chart.md) |
| `<iswd-quadrant-chart>` | Matriz de cuatro cuadrantes en SVG para clasificar elementos según dos ejes, sin Mermaid. | [vistas/iswd-quadrant-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-quadrant-chart.md) |
| `<iswd-sankey-diagram>` | Diagrama de Sankey en SVG que muestra flujos entre nodos con grosor proporcional al valor, sin Mermaid. | [vistas/iswd-sankey-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-sankey-diagram.md) |
| `<iswd-sequence-diagram>` | Diagrama de secuencia en SVG con participantes, mensajes numerados y fragmentos de activación, sin Mermaid. | [vistas/iswd-sequence-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-sequence-diagram.md) |
| `<iswd-state-diagram>` | Diagrama de estados en SVG con transiciones etiquetadas entre estados, sin Mermaid. | [vistas/iswd-state-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-state-diagram.md) |
| `<iswd-swimlane-diagram>` | Diagrama de carriles en SVG que reparte los pasos de un proceso por responsable, sin Mermaid. | [vistas/iswd-swimlane-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-swimlane-diagram.md) |
| `<iswd-timeline>` | Línea de tiempo de hitos en SVG, ordenados por fecha, sin Mermaid. | [vistas/iswd-timeline.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-timeline.md) |
| `<iswd-use-case-diagram>` | Diagrama de casos de uso UML en SVG con actores, casos y relaciones, sin Mermaid. | [vistas/iswd-use-case-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-use-case-diagram.md) |
| `<iswd-venn-diagram>` | Diagrama de Venn de dos o tres conjuntos en SVG con sus intersecciones, sin Mermaid. | [vistas/iswd-venn-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-venn-diagram.md) |

### files

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-txt-view>` | Muestra un archivo de texto plano en monoespaciada, con saltos respetados y estado vacío o de error. | [files/txt-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/txt-view.md) |
| `<iswc-txt-edit>` | Editor de texto plano con la misma carga que iswc-txt-view; publica cada cambio. | [files/txt-edit.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/txt-edit.md) |
| `<iswc-csv-view>` | Muestra un CSV como tabla de solo lectura; la primera fila es el encabezado. | [files/csv-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/csv-view.md) |
| `<iswc-csv-edit>` | Edita un CSV en una tabla: celdas editables, agregar o quitar la última fila o columna y exportar. | [files/csv-edit.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/csv-edit.md) |
| `<iswc-docx-view>` | Previsualiza un documento Word (.docx) convertido a HTML con mammoth, cargado desde CDN la primera vez. | [files/docx-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/docx-view.md) |
| `<iswc-pptx-view>` | Previsualiza una presentación (.pptx) como lista de diapositivas con su texto. | [files/pptx-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/pptx-view.md) |
| `<iswc-file-view>` | Elige y monta el visor adecuado según type, name o la extensión de src. | [files/file-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/file-view.md) |
| `<iswc-file-edit>` | Elige y monta el editor adecuado según type, name o la extensión de src. | [files/file-edit.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/file-edit.md) |

### preview

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<iswc-preview-component>` | Shell de la galería. | [layout/preview-component.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/preview-component.md) |
| `<iswc-doc-demo>` | Shell homogéneo de documentación y demos: barra, navegación, vista previa y drawer. | [layout/doc-demo.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/doc-demo.md) |
| `<iswc-preview-controls>` | Panel de knobs del playground de la galería. | [layout/preview-controls.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/preview-controls.md) |
| `<iswc-playground>` | Playground homogeneo (stage + knobs) para galeria y apps. | [preview/playground.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/preview/playground.md) |
| `<iswc-slots-pg>` | Estándar W11: cualquier componente que tenga slots debe envolver su playground en <iswc-slots-pg tag="<iswc-x>"> con dos tabs: 1. | [preview/slots-pg.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/preview/slots-pg.md) |
| `<iswc-examples-carousel>` | Carrusel de ejemplos predefinidos de un playground. | [preview/examples-carousel.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/preview/examples-carousel.md) |
| `<iswc-demo-section>` | Sección homogénea de un demo: el título y el lede flotan a ancho completo y el resto del contenido va dentro de una card. | [preview/demo-section.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7/src/components/preview/demo-section.md) |

### docs

| Tag | Resumen | Guía |
| --- | --- | --- |
| `<docs-method>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-path>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-json>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-doc>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-home>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-params>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-body>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-try>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-auth>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-export>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-doc-reload>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-doc-actions>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-layout>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-driver-switch>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-viewer>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-responses>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-operation>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-tag-group>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-info>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-server>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-nav>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-app>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-minidoc-code>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-minidoc-view>` | Ver la guía del módulo antes de crear otro control. | — |
| `<docs-minidoc>` | Ver la guía del módulo antes de crear otro control. | — |

<!-- catalogo:fin -->

<!-- eco:inicio -->
## Los md que cubre esta skill

Que documentos hay que leer cuando el encargo es de este dominio. La lista sale de
`agents/scripts/ecosistema.json` (la misma fuente que el indice): no se escribe a mano.

- **En este repo**: [src/components/README.md](../../src/components/README.md) · [src/core/README.md](../../src/core/README.md) · [src/cdn/README.md](../../src/cdn/README.md) · [src/cdn/loader.md](../../src/cdn/loader.md) · [src/cdn/build/README.md](../../src/cdn/build/README.md) · [src/styles/README.md](../../src/styles/README.md) · [src/utils/README.md](../../src/utils/README.md) · [src/app/README.md](../../src/app/README.md) · [src/pages/README.md](../../src/pages/README.md) · [src/previews/README.md](../../src/previews/README.md) · [src/ai/README.md](../../src/ai/README.md) · [agents/skills/iswc-base/catalog.md](../../agents/skills/iswc-base/catalog.md) · [agents/skills/iswc-base/inventario.md](../../agents/skills/iswc-base/inventario.md) · [agents/skills/iswc-base/reference.md](../../agents/skills/iswc-base/reference.md) · [agents/skills/iswc-base/tools/build.md](../../agents/skills/iswc-base/tools/build.md) · [agents/skills/iswc-base/tools/local.md](../../agents/skills/iswc-base/tools/local.md) · [agents/skills/iswc-base/tools/migrate.md](../../agents/skills/iswc-base/tools/migrate.md) · [agents/skills/iswc-base/tools/runtime.md](../../agents/skills/iswc-base/tools/runtime.md) · [agents/specs/componentes.md](../../agents/specs/componentes.md) · [agents/specs/documentacion.md](../../agents/specs/documentacion.md) · [agents/specs/iconos.md](../../agents/specs/iconos.md) · [agents/specs/repo/spec.md](../../agents/specs/repo/spec.md)
- **Las fichas de cada componente** (`src/components/<categoria>/<tag>.md`): las lista una a una el [catalogo](../../agents/skills/iswc-base/catalog.md).
- Cubre el kit entero: el catalogo de componentes, el loader y el runtime.
<!-- eco:fin -->
