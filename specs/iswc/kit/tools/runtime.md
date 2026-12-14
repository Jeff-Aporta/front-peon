<!-- Copia de agents/skills/iswc-base/tools/runtime.md del kit Jeff-Aporta/is-webcomponents@98749424976db2982553b4ffde37e7f9519c5d9b. No editar: se refresca con `deno task vendor:iswc`. -->
---
title: /iswc-base:runtime — APIs sin custom element
tags: [iswc-base, skills]
aliases: [runtime]
---

<!-- @vendor 2026-10-14T16:13:19.844Z Jeff-Aporta/is-webcomponents@main agents/skills/iswc-base/tools/runtime.md -->
# `/iswc-base:runtime` — APIs sin custom element

Herramientas del kit que **no** son tags `iswc-*`. Los agentes deben conocerlas
igual que el catálogo de componentes: no reinventar loader, hydrate MD, caché ni `IswcUi`.

Índice compacto (siempre en la skill): sección **Módulos API** de [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/SKILL|../SKILL.md]].  
Inventario: [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/catalog|../catalog.md]] § Módulos API.

---

## 1. `iswcLoader` — `core/loader.min.mjs`

Guía larga: [`cdn/loader.md`](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/98749424976db2982553b4ffde37e7f9519c5d9b/src/cdn/loader.md).

| API | Efecto |
| --- | --- |
| `loadCSSBase()` / `loadCSSPalettesDefault()` | CSS de documento |
| `load(...ids)` | Tags, categorías o `'all'` → `{ loaded, skipped }` |
| `has(id)` / `getLoaded()` / `resetLoaded()` | Anti-redundancia |
| `ensure(tag)` | Lazy load de un tag |
| `pin(ref)` / `unpin()` / `resolvePin()` | Pin branch/SHA |
| `configure({ host, sha, mirrors, preferSelf, v, query })` | Host / espejos / bust |
| `listBases()` / `fallbackBases()` | Cadena de espejos |
| `shaDefault` / `shaFromUrl` / `host` / `selfBase` / `repo` | Pin y orígenes |
| `assetUrl(href)` / `hashes` | `?h=` del build |
| `sheets.install` / `warm*` | Cache de CSS (apps) |
| `registerApp(map)` | Tags de la app fuera del catálogo |
| `loadPageStyles` / `loadPageModules` | Galería / paths de página |

**Fallback fijo:** jsDelivr → raw.githack → GitHub Pages (sticky del que responde).  
**SHA:** quemado en el bundle; no hace falta `configure({ host })` si importas `@<sha>/…`.

Pines de apps consumidoras: `deno task sync:pins` (`agents/scripts/sync-pins.mjs`).

---

## 2. `IswcUi` / `Ui` — `helpers/ui.min.mjs`

Guía: [`helpers/ui.md`](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/98749424976db2982553b4ffde37e7f9519c5d9b/src/components/helpers/ui.md).

| Export | Uso |
| --- | --- |
| `html` | Template → `DocumentFragment` |
| `adoptCss(shadow, import.meta.url)` | CSS hermano (compat para código externo al kit; el kit usa `static css` de `IswcElement`) |
| `define(tag, class)` | `customElements.define` idempotente |
| `css` / `el` / `raw` / `esc` | Prototipos / DOM |
| `crearComponente` / `jsonScript` / `fecha` / `rec` | Fábrica y utils |

**No** sustituye tags del kit. Patrón dominio externo: `tk-*` + `.css` hermano + `adoptCss`. Componentes del propio kit: molde `IswcElement` (`static tag/css/observed/deps` + `define(Clase)`, ver `agents/specs/componentes.md`).

---

## 3. Pipeline Markdown

| Módulo | CDN | Rol |
| --- | --- | --- |
| `md-lite` | `helpers/md-lite.min.mjs` | MD → HTML |
| `md-iswc-fences` | `helpers/md-iswc-fences.min.mjs` | ` ```iswc-* ` → diagrama |
| `md-hydrate` | `helpers/md-hydrate.min.mjs` | ensure tags + `<iswc-code>` |
| `md-editor-api` | `helpers/md-editor-api.min.mjs` | CRUD del editor |

Tags de producto: `<iswc-md-render>`, `<iswc-md-editor>`.  
Guías: `helpers/utils/md-lite.md`, `md-iswc-fences.md`, `md-hydrate.md`, `md-editor-api.md`.

---

## 4. `response-cache` — `helpers/response-cache.min.mjs`

SWR en IndexedDB (`createResponseCache`, `IswcResponseCache`, `canonico`).  
Guía: [`helpers/utils/response-cache.md`](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/98749424976db2982553b4ffde37e7f9519c5d9b/src/components/helpers/utils/response-cache.md).

---

## 5. Core (base de elementos)

| Módulo CDN | Rol |
| --- | --- |
| `core/iswc-element.min.mjs` | Molde de los componentes (shadow, hojas base compartidas, `define`, `emit`) |
| `core/iswc-reactive.min.mjs` | `IswcReactive`: `@prop`/`@state`/`@watch`, repintado, `estado()`, `t()` |
| `core/plantilla.min.mjs` | `html`/`svg`/`repetir` para `render()` |
| `core/iswc-form-control.min.mjs` | `IswcFormControl`: base de los controles de formulario |
| `core/localize.min.mjs` | Idioma heredado, `registrarTerminos`, `formato` (`Intl`) |
| `core/attrs.min.mjs` | Enums (`INTENT`, `TONE`), `withStyleAttrs`, normalizadores |

Apps consumidoras **no** reimplementan esta capa; extienden vía `IswcUi.define` + tags.

### Enlaces cortos (`core/url-corta.min.mjs`)

Si la app publica enlaces cortos (`sitio.com#u-<codigo>`: un link de pago, un acceso de un solo
uso…), el kit los resuelve solo: al cargar la app detecta el fragmento, pregunta a tu server
dónde está el destino y lleva allí. Si el enlace ya no sirve (anulado, usado, caducado o
inexistente) **no** redirige: muestra el estado con `<iswc-empty-state>`.

```js
import { initUrlCorta } from '<kit>/dist/cdn/core/url-corta.min.mjs';

initUrlCorta({ server: 'https://api.miapp.com/api' });   // o <html data-url-server="…">
```

| API | Efecto |
| --- | --- |
| `initUrlCorta(opciones)` | Arranca la resolución: al cargar y en cada cambio de fragmento. |
| `detectarUrlCorta(fragmento)` | El enlace corto del fragmento (`{ tipo, codigo }`) o `null`. |
| `resolverUrlCorta(codigo, opciones)` | Pregunta al server: `{ estado, codigo, destino, url, unSoloUso }`. |

| Opción | Qué es |
| --- | --- |
| `server` | URL base del server de la app (la que resuelve `<server>/url/<codigo>`). También vale `data-url-server` en el `<html>`. |
| `headers` / `credentials` | Cabeceras y credenciales de la consulta al server. |
| `contenedor` | Dónde se pinta el estado (por defecto, el `<body>`). |
| `textos` | Textos del estado por estado (si no, los del kit traducidos). |

Tu server debe permitir la consulta desde el origen de la app (CORS) o estar en el mismo origen.
Si la app carga el kit por el loader, `<iswc-empty-state>` se pide solo; si no, llévalo en su
HTML. Spec: [`agents/specs/urls-cortas/spec.md`](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/98749424976db2982553b4ffde37e7f9519c5d9b/agents/specs/urls-cortas/spec.md).

---

## 6. Build de apps (hashes)

Cuando la app emite `dist/cdn` como el kit: `hashPorRuta`, `withAssetHash`, `stampDirectory`
en el vendor de build del kit (Paty ya lo importa). El loader pega `?h=` con `L.assetUrl`.

---

## 7. IA en el navegador — `lib/ai/`

Guía: [`src/ai/ai.md`](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/98749424976db2982553b4ffde37e7f9519c5d9b/src/ai/ai.md). Tag con UI: `<iswc-ai-tool>`.

| Módulo CDN | Exports |
| --- | --- |
| `lib/ai/motores.min.mjs` | `ejecutar(herramienta, entrada, opciones, parcial)`, `motor` |
| `lib/ai/descarga.min.mjs` | `conDescarga`, `pospuesta`, `medidor`, `LIMITE_MB` |
| `lib/ai/vector-local.min.mjs` | `vectorLocal`, `cargarCorpus`, `ordenarPorSentido` |
| `lib/ai/orden.min.mjs` | `ordenarAplanado`, `ORDEN_DEFECTO`, `coseno`, `normalizar`, `lexicoTolerante` |
| `lib/ai/aplanado.min.mjs` · `aplanado-ajuste.min.mjs` | `aplanar`, `abrirCorpus`, `empacar`; `ajustar` (build) |
| `lib/ai/herramientas.min.mjs` | `HERRAMIENTAS`, `herramienta`, `mbDe`, `pesoDe`, `MODELO_LOCAL` |

Se importan con la URL sellada del loader, para compartir estado con `<iswc-ai-tool>`:

```js
const L = globalThis.iswcLoader;
const { ejecutar } = await import(L.assetUrl(new URL('../lib/ai/motores.min.mjs', L.selfBase).href));
```

Reglas: nada de `runonweb` directo en una app ni en un componente; toda descarga pasa por `conDescarga` (hasta 20 MB toast; más, modal); el modelo de embeddings es `MODELO_LOCAL`, multilingüe.

---

## Checklist agente

- [ ] Arranque solo con loader + `loadCSS*` + `load` (no reinventar espejos).
- [ ] Wrappers de dominio usan `IswcUi.adoptCss` (compat externa), no CSS embebido gigante.
- [ ] MD embebido: `md-lite` → `hydrateMdEmbeds`, no un markdown npm paralelo.
- [ ] Lecturas remotas repetidas: `response-cache`, no un IndexedDB ad hoc.
- [ ] IA en el navegador: `lib/ai/`, no `runonweb` directo ni descargas propias.
- [ ] Tras commit del kit: `deno task sync:pins` en monorepo Acme.

### Controllers del API (`core/cargar-controllers.min.mjs`)

Si tu API es un DER con el endpoint `GET {api}/public-controllers`, la app **no vendoriza** los
controllers de cliente: el kit los carga del API (por version), los cachea y avisa cuando el API
despliega una version nueva.

```js
import { cargarControllers } from '<kit>/dist/cdn/core/cargar-controllers.min.mjs';

const control = await cargarControllers('https://api.miapp.com/api');
const catalogo = control.conectar('catalogo', { token });     // el cliente listo
const items = await catalogo.controllers['items'].list();
```

| API | Efecto |
| --- | --- |
| `cargarControllers(api, opciones)` | Lee el manifiesto, importa los módulos por version y devuelve los clientes. |
| `control.conectar(nombre, config)` | El cliente de un módulo (el token lo pone la app). |
| `control.recargar()` | Revalida el manifiesto; si la version cambio, recarga y avisa. |
| `control.vigilar(ms)` | Revalida solo cada `ms` (opt-in). |
| `control.parar()` | Deja de vigilar. |

El aviso de version nueva es el evento `iswc:controllers-version` en `window` (detalle: `api`,
`version`, `anterior`, `modulos`) y la opcion `alCambiarVersion`.

Spec: [[transversales/iswc-full/base/is-webcomponents/agents/specs/public-controllers/spec|agents/specs/public-controllers/spec.md]].
