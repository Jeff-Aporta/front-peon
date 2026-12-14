<!-- Copia de agents/skills/iswc-base/catalog.md del kit Jeff-Aporta/is-webcomponents@937a06bf5914f752e29fdc7b26cc9ebb7dabf0c7. No editar: se refresca con `deno task kit:skill`. -->
# Catálogo iswc-* (inventario completo)

Fuente viva: regenerar con `node agents/scripts/sondas/sync-skill-catalog.mjs`.
Skill general: [SKILL.md](SKILL.md) · Runtime sin tag: [tools/runtime.md](tools/runtime.md).

## Categorías

| Carpeta | Propósito |
| --- | --- |
| `actions` | Acciones, comandos, menús |
| `charts` / `data-viz` | Series, distribuciones, mapas |
| `code` | Editor / visor de código |
| `data` | Grid, stats, transfer, kanban, pivot |
| `feedback` | Toast, tag, skeleton, progress, CDN snippet |
| `forms` | Captura y validación |
| `helpers` | Formato, observers, MD, popover, APIs módulo |
| `layout` | Regiones, dialog, drawer, demo, dock |
| `media` | Iconos, avatar, video |
| `navigation` | Tabs, tree, stepper, breadcrumb, carousel |
| `overlays` | Command palette, PDF, window |
| `preview` | Shell de galería (no producto) |
| `cdn` / `core` | Loader y base CE (sin tag de producto) |

## Módulos API (sin custom element)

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

## Tags por categoría

### layout

| Doc | Tags |
| --- | --- |
| [layout/heading.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/heading.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-heading>` |
| [layout/split-panel.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/split-panel.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-split-panel>` |
| [layout/main.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/main.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-main>` |
| [layout/card.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/card.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-card>` |
| [layout/callout.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/callout.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-callout>` |
| [layout/details.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/details.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-details>` |
| [layout/dialog.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/dialog.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-dialog>` |
| [layout/drawer.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/drawer.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-drawer>` |
| [layout/login.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/login.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-login>` |
| [layout/login-gate.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/login-gate.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-login-gate>` |
| [layout/login-dropdown.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/login-dropdown.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-login-dropdown>` |
| [layout/session-menu.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/session-menu.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-session-menu>` |
| [layout/app-shell.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/app-shell.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-app-shell>` |
| [estudio/iswm-estudio-medios.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/estudio/iswm-estudio-medios.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswm-estudio-medios>` |
| [layout/divider.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/divider.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-divider>` |
| [layout/scrollspy.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/scrollspy.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-scrollspy>` |
| [layout/demo.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/demo.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-demo>` |
| [layout/page-header.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/page-header.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-page-header>` |
| [layout/dock.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/dock.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-dock>` |
| [layout/dock-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/dock-item.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-dock-item>` |
| [layout/flex-layout.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/flex-layout.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-block-layout>` |
| [layout/flex-layout.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/flex-layout.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-flex-layout>` |
| [layout/grid-layout.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/grid-layout.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-grid-layout>` |
| [layout/floor-plan.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/floor-plan.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-floor-plan>` |
| [layout/seat-panel.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/seat-panel.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-seat-panel>` |
| [layout/table-chip.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/table-chip.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-table-chip>` |

### actions

| Doc | Tags |
| --- | --- |
| [actions/button.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/button.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-button>` |
| [actions/button-group.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/button-group.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-button-group>` |
| [actions/copy-button.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/copy-button.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-copy-button>` |
| [actions/share-button.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/share-button.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-share-button>` |
| [actions/check-icon-button.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/check-icon-button.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-check-icon-button>` |
| [actions/dropdown.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/dropdown.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-dropdown>` |
| [actions/dropdown-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/dropdown-item.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-dropdown-item>` |
| [actions/opciones.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/opciones.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-opciones>` |
| [actions/opcion.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/opcion.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-opcion>` |
| [actions/fab.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/fab.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-fab>` |
| [actions/context-menu.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/context-menu.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-context-menu>` |
| [actions/speed-dial.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/speed-dial.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-speed-dial>` |
| [actions/speed-dial-action.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/actions/speed-dial-action.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-speed-dial-action>` |

### media

| Doc | Tags |
| --- | --- |
| `media/icon.md` | `<iswc-icon>` |
| `media/icon-explorer.md` | `<iswc-icon-explorer>` |
| [media/avatar.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/avatar.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-avatar>` |
| [media/theme-img.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/theme-img.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-theme-img>` |
| [media/figure.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/figure.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-figure>` |
| [media/video.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/video.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-video>` |
| [media/speech.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/speech.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-speech>` |
| [media/media-recorder.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/media-recorder.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-media-recorder>` |
| [media/video-playlist.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/video-playlist.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-video-playlist>` |
| [media/parallax-collage.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/parallax-collage.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-parallax-collage>` |
| [media/ai-tool.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/ai-tool.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-ai-tool>` |
| [media/person.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/person.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-person>` |
| [media/barcode.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/barcode.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-barcode>` |
| [media/barcode-scanner.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/barcode-scanner.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-barcode-scanner>` |
| [media/image-editor.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/image-editor.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-image-editor>` |
| [media/qrcode.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/qrcode.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-qrcode>` |
| [media/media-assign.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/media-assign.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-media-assign>` |
| [media/ai-chat-panel.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/media/ai-chat-panel.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-ai-chat-panel>` |

### feedback

| Doc | Tags |
| --- | --- |
| [feedback/spinner.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/spinner.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-spinner>` |
| [feedback/badge.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/badge.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-badge>` |
| [feedback/tag.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/tag.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-tag>` |
| [feedback/skeleton.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/skeleton.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-skeleton>` |
| [feedback/progress-bar.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/progress-bar.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-progress-bar>` |
| [feedback/progress-ring.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/progress-ring.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-progress-ring>` |
| [feedback/theme-toggle.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/theme-toggle.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-theme-toggle>` |
| [feedback/prefs-clear.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/prefs-clear.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-prefs-clear>` |
| [feedback/toast.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/toast.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-toast>` |
| [feedback/toast-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/toast-item.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-toast-item>` |
| [feedback/tooltip.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/tooltip.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-tooltip>` |
| [feedback/cdn-snippet.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/cdn-snippet.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-cdn-snippet>` |
| [feedback/popconfirm.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/popconfirm.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-popconfirm>` |
| [feedback/confirm-modal.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/confirm-modal.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-confirm-modal>` |
| [feedback/stream-bubble.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/stream-bubble.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-stream-bubble>` |
| [feedback/status-pill.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/status-pill.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-status-pill>` |
| [feedback/loading.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/loading.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-loading>` |
| [feedback/empty-state.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/empty-state.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-empty-state>` |
| [feedback/palette-selector.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/feedback/palette-selector.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-palette-selector>` |
| [offline/offline-indicator.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/offline/offline-indicator.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-offline-indicator>` |

### helpers

| Doc | Tags |
| --- | --- |
| `helpers/popover.md` | `<iswc-popover>` |
| `helpers/ui.md` | `<iswc-ui>` |
| `helpers/lightbox.md` | `<iswc-lightbox>` |
| `helpers/relative-time.md` | `<iswc-relative-time>` |
| `helpers/format.md` | `<iswc-format>` |
| `helpers/observer.md` | `<iswc-observer>` |
| `helpers/wake-lock.md` | `<iswc-wake-lock>` |
| `helpers/offscreen-canvas.md` | `<iswc-offscreen-canvas>` |
| `helpers/format-date.md` | `<iswc-format-date>` |
| `helpers/format-number.md` | `<iswc-format-number>` |
| `helpers/format-bytes.md` | `<iswc-format-bytes>` |
| `helpers/intersection-observer.md` | `<iswc-intersection-observer>` |
| `helpers/mutation-observer.md` | `<iswc-mutation-observer>` |
| `helpers/resize-observer.md` | `<iswc-resize-observer>` |
| `helpers/md-render.md` | `<iswc-md-render>` |
| `helpers/floating.md` | `<iswc-floating>` |

### navigation

| Doc | Tags |
| --- | --- |
| [navigation/breadcrumb.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/breadcrumb.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-breadcrumb>` |
| [navigation/pager.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/pager.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-pager>` |
| [navigation/breadcrumb-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/breadcrumb-item.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-breadcrumb-item>` |
| [navigation/app-nav.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/app-nav.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-app-nav>` |
| [navigation/tab-group.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tab-group.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-tab-group>` |
| [navigation/tab.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tab.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-tab>` |
| [navigation/tab-panel.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tab-panel.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-tab-panel>` |
| [navigation/scroller.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/scroller.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-scroller>` |
| [navigation/carousel.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/carousel.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-carousel>` |
| [navigation/carousel-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/carousel-item.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-carousel-item>` |
| [navigation/tree.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tree.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-tree>` |
| [navigation/tree-item.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tree-item.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-tree-item>` |
| [navigation/stepper.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/stepper.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-stepper>` |
| [navigation/stepper-step.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/stepper-step.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-stepper-step>` |
| [navigation/pagination.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/pagination.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-pagination>` |
| [navigation/mega-menu.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/mega-menu.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-mega-menu>` |
| [navigation/tree-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/navigation/tree-view.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-tree-view>` |

### forms

| Doc | Tags |
| --- | --- |
| [forms/combobox.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/combobox.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-combobox>` |
| [forms/option.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/option.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-option>` |
| [forms/checkbox.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/checkbox.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-checkbox>` |
| [forms/switch.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/switch.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-switch>` |
| [forms/radio-group.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/radio-group.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-radio-group>` |
| [forms/radio.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/radio.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-radio>` |
| [forms/input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/input.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-input>` |
| [forms/textarea.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/textarea.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-textarea>` |
| [forms/slider.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/slider.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-slider>` |
| [forms/rating.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/rating.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-rating>` |
| [forms/select.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/select.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-select>` |
| [forms/color-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/color-picker.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-color-picker>` |
| [forms/file-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/file-input.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-file-input>` |
| [forms/date-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-picker.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-date-picker>` |
| [forms/month-calendar.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/month-calendar.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-month-calendar>` |
| [forms/year-calendar.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/year-calendar.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-year-calendar>` |
| [forms/date-range-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-range-picker.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-date-range-picker>` |
| [forms/time-clock.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/time-clock.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-time-clock>` |
| [forms/time-range-dial.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/time-range-dial.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-time-range-dial>` |
| [forms/digital-clock.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/digital-clock.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-digital-clock>` |
| [forms/date-field.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-field.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-date-field>` |
| [forms/time-field.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/time-field.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-time-field>` |
| [forms/date-time-field.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-time-field.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-date-time-field>` |
| [forms/date-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-input.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-date-input>` |
| [forms/time-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/time-input.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-time-input>` |
| [forms/date-time-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-time-input.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-date-time-input>` |
| [forms/date-range-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/date-range-input.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-date-range-input>` |
| [forms/md-editor.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/md-editor.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-md-editor>` |
| [forms/pin-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/pin-input.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-pin-input>` |
| [forms/tenant-selector.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/tenant-selector.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-tenant-selector>` |
| [forms/masked-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/masked-input.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-masked-input>` |
| [forms/inline-edit.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/inline-edit.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-inline-edit>` |
| [forms/mention.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/mention.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-mention>` |
| [forms/duration-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/duration-picker.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-duration-picker>` |
| [forms/dropzone.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/dropzone.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-dropzone>` |
| [forms/full-calendar.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/full-calendar.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-full-calendar>` |
| [forms/signature.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/signature.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-signature>` |
| [forms/rte.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/rte.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-rte>` |
| [forms/doc-editor.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/doc-editor.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-doc-editor>` |
| [forms/discount-control.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/discount-control.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-discount-control>` |
| [forms/modifier-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/modifier-picker.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-modifier-picker>` |
| [forms/money-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/money-input.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-money-input>` |
| [forms/tips-input.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/tips-input.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-tips-input>` |
| [forms/api-credentials.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/forms/api-credentials.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-api-credentials>` |
| [locales/branch-selector.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/locales/branch-selector.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-branch-selector>` |
| [reservas/reservation-form.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/reservas/reservation-form.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-reservation-form>` |

### code

| Doc | Tags |
| --- | --- |
| [code/code.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/code/code.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-code>` |

### data

| Doc | Tags |
| --- | --- |
| [data/data-grid.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/data-grid.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-data-grid>` |
| [data/stat.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/stat.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-stat>` |
| [data/trace-log.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/trace-log.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-trace-log>` |
| [data/stat-group.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/stat-group.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-stat-group>` |
| [data/meta-list.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/meta-list.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-meta-list>` |
| [data/transfer.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/transfer.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-transfer>` |
| [data/transfer-item.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/transfer-item.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-transfer-item>` |
| [data/audit-trail.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/audit-trail.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-audit-trail>` |
| [data/bulk-clone-progress.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/bulk-clone-progress.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-bulk-clone-progress>` |
| [data/export-bar.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/export-bar.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-export-bar>` |
| [data/kpi-dashboard.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/kpi-dashboard.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-kpi-dashboard>` |
| [data/permission-matrix.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/permission-matrix.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-permission-matrix>` |
| [data/purchase-order.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/purchase-order.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-purchase-order>` |
| [data/receiving-sheet.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/receiving-sheet.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-receiving-sheet>` |
| [data/recipe-editor.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/recipe-editor.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-recipe-editor>` |
| [data/report-filters.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/report-filters.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-report-filters>` |
| [data/stock-count.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/stock-count.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-stock-count>` |
| [data/stock-level.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/stock-level.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-stock-level>` |
| [data/unit-converter.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/unit-converter.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-unit-converter>` |
| [data/warehouse-tree.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/warehouse-tree.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-warehouse-tree>` |
| [panel/iswdt-panel.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/panel/iswdt-panel.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswdt-panel>` |
| [data/kanban.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/kanban.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-kanban>` |
| [data/kanban-column.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/kanban-column.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-kanban-column>` |
| [data/kanban-card.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/kanban-card.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-kanban-card>` |
| [data/pivot-table.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/pivot-table.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-pivot-table>` |
| [data/spreadsheet.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/spreadsheet.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-spreadsheet>` |
| [data/ag-grid.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/ag-grid.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-ag-grid>` |
| [cart/cart.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/cart/cart.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-cart>` |
| [cash/cash-count.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/cash/cash-count.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-cash-count>` |
| [cash/cash-session.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/cash/cash-session.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-cash-session>` |
| [cash/shift-prices.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/cash/shift-prices.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-shift-prices>` |
| [catalog/catalog-grid.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/catalog/catalog-grid.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-catalog-grid>` |
| [checkout/checkout-sheet.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/checkout/checkout-sheet.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-checkout-sheet>` |
| [checkout/split-bill.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/checkout/split-bill.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-split-bill>` |
| [delivery/courier-list.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/delivery/courier-list.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-courier-list>` |
| [delivery/delivery-board.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/delivery/delivery-board.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-delivery-board>` |
| [delivery/delivery-zone-map.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/delivery/delivery-zone-map.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-delivery-zone-map>` |
| [delivery/proof-of-delivery.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/delivery/proof-of-delivery.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-proof-of-delivery>` |
| [kds/kds-board.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/kds/kds-board.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-kds-board>` |
| [kds/prep-checklist.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/kds/prep-checklist.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-prep-checklist>` |
| [kds/ticket-item-row.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/kds/ticket-item-row.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-ticket-item-row>` |
| [ticket/ticket-preview.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/ticket/ticket-preview.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-ticket-preview>` |
| [crm/coupon-list.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/crm/coupon-list.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-coupon-list>` |
| [crm/customer-profile.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/crm/customer-profile.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-customer-profile>` |
| [fiscal/fiscal-document-list.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/fiscal/fiscal-document-list.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-fiscal-document-list>` |
| [fiscal/fiscal-document-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/fiscal/fiscal-document-view.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-fiscal-document-view>` |
| [integraciones/integration-catalog.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/integraciones/integration-catalog.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-integration-catalog>` |
| [ventas/order-void.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/ventas/order-void.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-order-void>` |
| [crm/promotion-builder.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/crm/promotion-builder.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-promotion-builder>` |
| [reservas/reservation-board.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/reservas/reservation-board.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-reservation-board>` |
| [crm/segment-picker.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/crm/segment-picker.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-segment-picker>` |
| [sincronizacion/sync-queue.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/sincronizacion/sync-queue.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-sync-queue>` |

### data-viz

| Doc | Tags |
| --- | --- |
| [charts/chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-chart>` |
| [charts/bar-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/bar-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-bar-chart>` |
| [charts/line-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/line-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-line-chart>` |
| [charts/pie-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/pie-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-pie-chart>` |
| [charts/doughnut-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/doughnut-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-doughnut-chart>` |
| [charts/radar-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/radar-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-radar-chart>` |
| [charts/polar-area-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/polar-area-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-polar-area-chart>` |
| [charts/scatter-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/scatter-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-scatter-chart>` |
| [charts/bubble-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/bubble-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-bubble-chart>` |
| [charts/sparkline.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/sparkline.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-sparkline>` |
| [charts/waterfall-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/waterfall-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-waterfall-chart>` |
| [charts/funnel-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/funnel-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-funnel-chart>` |
| [charts/treemap.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/charts/treemap.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-treemap>` |
| [data/gauge.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswdt/data/gauge.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-gauge>` |
| [data-viz/heatmap.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/data-viz/heatmap.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-heatmap>` |
| [data-viz/maps.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/data-viz/maps.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-maps>` |
| [data-viz/map-marker.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/data-viz/map-marker.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswc-map-marker>` |

### overlays

| Doc | Tags |
| --- | --- |
| [overlays/json-dialog.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/overlays/json-dialog.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-json-dialog>` |
| [overlays/semantic-search.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/overlays/semantic-search.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-semantic-search>` |
| [overlays/command-palette.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/overlays/command-palette.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-command-palette>` |
| [overlays/pdf-viewer.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/overlays/pdf-viewer.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-pdf-viewer>` |
| [overlays/window.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/overlays/window.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-window>` |

### diagrams

| Doc | Tags |
| --- | --- |
| [vistas/iswd-block-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-block-diagram.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-block-diagram>` |
| [vistas/iswd-class-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-class-diagram.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-class-diagram>` |
| [vistas/iswd-component-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-component-diagram.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-component-diagram>` |
| [vistas/iswd-diagram-lightbox.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-diagram-lightbox.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-diagram-lightbox>` |
| [vistas/iswd-er-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-er-diagram.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-er-diagram>` |
| [editores/iswd-er-editor.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/editores/iswd-er-editor.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-er-editor>` |
| [vistas/iswd-flowchart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-flowchart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-flowchart>` |
| [vistas/iswd-gantt.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-gantt.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-gantt>` |
| [vistas/iswd-journey-map.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-journey-map.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-journey-map>` |
| [vistas/iswd-mindmap.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-mindmap.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-mindmap>` |
| [vistas/iswd-org-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-org-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-org-chart>` |
| [vistas/iswd-quadrant-chart.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-quadrant-chart.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-quadrant-chart>` |
| [vistas/iswd-sankey-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-sankey-diagram.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-sankey-diagram>` |
| [vistas/iswd-sequence-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-sequence-diagram.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-sequence-diagram>` |
| [vistas/iswd-state-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-state-diagram.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-state-diagram>` |
| [vistas/iswd-swimlane-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-swimlane-diagram.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-swimlane-diagram>` |
| [vistas/iswd-timeline.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-timeline.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-timeline>` |
| [vistas/iswd-use-case-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-use-case-diagram.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-use-case-diagram>` |
| [vistas/iswd-venn-diagram.md](https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/src/js/components/iswd/vistas/iswd-venn-diagram.md) · plugin `Jeff-Aporta/iswc-data-kit` | `<iswd-venn-diagram>` |

### files

| Doc | Tags |
| --- | --- |
| [files/txt-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/txt-view.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-txt-view>` |
| [files/txt-edit.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/txt-edit.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-txt-edit>` |
| [files/csv-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/csv-view.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-csv-view>` |
| [files/csv-edit.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/csv-edit.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-csv-edit>` |
| [files/docx-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/docx-view.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-docx-view>` |
| [files/pptx-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/pptx-view.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-pptx-view>` |
| [files/file-view.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/file-view.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-file-view>` |
| [files/file-edit.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswm/files/file-edit.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-file-edit>` |

### preview

| Doc | Tags |
| --- | --- |
| `preview/playground.md` | `<iswc-playground>` |
| `preview/slots-pg.md` | `<iswc-slots-pg>` |
| `preview/examples-carousel.md` | `<iswc-examples-carousel>` |
| `preview/demo-section.md` | `<iswc-demo-section>` |
| [layout/preview-component.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/preview-component.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-preview-component>` |
| [layout/doc-demo.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/doc-demo.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-doc-demo>` |
| [layout/preview-controls.md](https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/src/js/components/iswu/layout/preview-controls.md) · plugin `Jeff-Aporta/iswc-ui-kit` | `<iswc-preview-controls>` |

### docs

| Doc | Tags |
| --- | --- |

## Plugins del ecosistema

Componentes que ya NO viven en el kit: los publica otra LIB y el kit los carga por el loader.

| Plugin | Repo | Tags |
| --- | --- | --- |
| `crm` | [Jeff-Aporta/muestralo-crm](https://github.com/Jeff-Aporta/muestralo-crm) ([docs](https://github.com/Jeff-Aporta/muestralo-crm/tree/main/https://github.com/Jeff-Aporta/muestralo-crm/blob/main/CONTEXTO-AGENTES.md,https://github.com/Jeff-Aporta/muestralo-crm/blob/main/front-crm/AGENTS.md)) | `crm-acceso-telefono`, `crm-app`, `crm-chat`, `crm-chat-adjuntos`, `crm-chat-bandeja`, `crm-chat-borrador`, `crm-chat-compositor`, `crm-chat-contacto`, `crm-chat-conversacion`, `crm-chat-mensaje`, `crm-chat-modo`, `crm-chat-observaciones`, `crm-chat-presentador`, `crm-contactos`, `crm-dashboard`, `crm-demo`, `crm-empresa`, `crm-errores`, `crm-legal`, `crm-notificaciones`, `crm-pagos-transacciones`, `crm-pagos-wompi`, `crm-reportar-error`, `crm-salud`, `crm-tiquetes` |
| `muestralo-cli` | [Jeff-Aporta/muestralo-cli](https://github.com/Jeff-Aporta/muestralo-cli) ([docs](https://github.com/Jeff-Aporta/muestralo-cli/tree/main/https://github.com/Jeff-Aporta/muestralo-cli/blob/main/AGENTS.md,https://github.com/Jeff-Aporta/muestralo-cli/blob/main/specs/FOUNDATION.md)) | `m2-app`, `m2-asistencia`, `m2-boton-whatsapp`, `m2-calificar`, `m2-carrito`, `m2-catalogo`, `m2-chat`, `m2-checkout`, `m2-estado-pedido`, `m2-fuera-servicio`, `m2-hero`, `m2-item-card`, `m2-item-detalle`, `m2-pago`, `m2-perfil`, `m2-recomendados`, `m2-reserva`, `m2-seccion`, `m2-vista-catalogo`, `m2-vista-carrito`, `m2-vista-checkout`, `m2-vista-cobro`, `m2-vista-pago`, `m2-vista-pedido`, `m2-vista-reserva` |
| `iswc-ui-kit` | [Jeff-Aporta/iswc-ui-kit](https://github.com/Jeff-Aporta/iswc-ui-kit) ([docs](https://github.com/Jeff-Aporta/iswc-ui-kit/tree/main/https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/AGENTS.md,https://github.com/Jeff-Aporta/iswc-ui-kit/blob/main/README.md)) | `iswc-ai-chat-panel`, `iswc-ai-tool`, `iswc-api-credentials`, `iswc-app-nav`, `iswc-app-shell`, `iswc-avatar`, `iswc-badge`, `iswc-barcode`, `iswc-barcode-scanner`, `iswc-block-layout`, `iswc-branch-selector`, `iswc-breadcrumb`, `iswc-breadcrumb-item`, `iswc-button`, `iswc-button-group`, `iswc-callout`, `iswc-card`, `iswc-carousel`, `iswc-carousel-item`, `iswc-cart`, `iswc-cash-count`, `iswc-cash-session`, `iswc-catalog-grid`, `iswc-cdn-snippet`, `iswc-check-icon-button`, `iswc-checkbox`, `iswc-checkout-sheet`, `iswc-code`, `iswc-color-picker`, `iswc-combobox`, `iswc-command-palette`, `iswc-confirm-modal`, `iswc-context-menu`, `iswc-copy-button`, `iswc-coupon-list`, `iswc-courier-list`, `iswc-csv-edit`, `iswc-csv-view`, `iswc-customer-profile`, `iswc-date-field`, `iswc-date-input`, `iswc-date-picker`, `iswc-date-range-input`, `iswc-date-range-picker`, `iswc-date-time-field`, `iswc-date-time-input`, `iswc-delivery-board`, `iswc-delivery-zone-map`, `iswc-demo`, `iswc-details`, `iswc-dialog`, `iswc-digital-clock`, `iswc-discount-control`, `iswc-divider`, `iswc-doc-demo`, `iswc-doc-editor`, `iswc-dock`, `iswc-dock-item`, `iswc-docx-view`, `iswc-drawer`, `iswc-dropdown`, `iswc-dropdown-item`, `iswc-dropzone`, `iswc-duration-picker`, `iswc-empty-state`, `iswc-fab`, `iswc-figure`, `iswc-file-edit`, `iswc-file-input`, `iswc-file-view`, `iswc-fiscal-document-list`, `iswc-fiscal-document-view`, `iswc-flex-layout`, `iswc-floor-plan`, `iswc-full-calendar`, `iswc-grid-layout`, `iswc-heading`, `iswc-image-editor`, `iswc-inline-edit`, `iswc-input`, `iswc-integration-catalog`, `iswc-json-dialog`, `iswc-kds-board`, `iswc-loading`, `iswc-login`, `iswc-login-dropdown`, `iswc-login-gate`, `iswc-main`, `iswc-masked-input`, `iswc-md-editor`, `iswc-media-assign`, `iswc-media-recorder`, `iswc-mega-menu`, `iswc-mention`, `iswc-modifier-picker`, `iswc-money-input`, `iswc-month-calendar`, `iswc-offline-indicator`, `iswc-opcion`, `iswc-opciones`, `iswc-option`, `iswc-order-void`, `iswc-page-header`, `iswc-pager`, `iswc-pagination`, `iswc-palette-selector`, `iswc-parallax-collage`, `iswc-pdf-viewer`, `iswc-person`, `iswc-pin-input`, `iswc-popconfirm`, `iswc-pptx-view`, `iswc-prefs-clear`, `iswc-prep-checklist`, `iswc-preview-component`, `iswc-preview-controls`, `iswc-progress-bar`, `iswc-progress-ring`, `iswc-promotion-builder`, `iswc-proof-of-delivery`, `iswc-qrcode`, `iswc-radio`, `iswc-radio-group`, `iswc-rating`, `iswc-reservation-board`, `iswc-reservation-form`, `iswc-rte`, `iswc-scroller`, `iswc-scrollspy`, `iswc-seat-panel`, `iswc-segment-picker`, `iswc-select`, `iswc-semantic-search`, `iswc-session-menu`, `iswc-share-button`, `iswc-shift-prices`, `iswc-signature`, `iswc-skeleton`, `iswc-slider`, `iswc-speech`, `iswc-speed-dial`, `iswc-speed-dial-action`, `iswc-spinner`, `iswc-split-bill`, `iswc-split-panel`, `iswc-status-pill`, `iswc-stepper`, `iswc-stepper-step`, `iswc-stream-bubble`, `iswc-switch`, `iswc-sync-queue`, `iswc-tab`, `iswc-tab-group`, `iswc-tab-panel`, `iswc-table-chip`, `iswc-tag`, `iswc-tenant-selector`, `iswc-textarea`, `iswc-theme-img`, `iswc-theme-toggle`, `iswc-ticket-item-row`, `iswc-ticket-preview`, `iswc-time-clock`, `iswc-time-field`, `iswc-time-input`, `iswc-time-range-dial`, `iswc-tips-input`, `iswc-toast`, `iswc-toast-item`, `iswc-tooltip`, `iswc-tree`, `iswc-tree-item`, `iswc-tree-view`, `iswc-txt-edit`, `iswc-txt-view`, `iswc-video`, `iswc-video-playlist`, `iswc-window`, `iswc-year-calendar`, `iswm-estudio-medios` |
| `iswc-data-kit` | [Jeff-Aporta/iswc-data-kit](https://github.com/Jeff-Aporta/iswc-data-kit) ([docs](https://github.com/Jeff-Aporta/iswc-data-kit/tree/main/https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/AGENTS.md,https://github.com/Jeff-Aporta/iswc-data-kit/blob/main/README.md)) | `iswc-ag-grid`, `iswc-audit-trail`, `iswc-bar-chart`, `iswc-bubble-chart`, `iswc-bulk-clone-progress`, `iswc-chart`, `iswc-data-grid`, `iswc-doughnut-chart`, `iswc-export-bar`, `iswc-funnel-chart`, `iswc-gauge`, `iswc-heatmap`, `iswc-kanban`, `iswc-kanban-card`, `iswc-kanban-column`, `iswc-kpi-dashboard`, `iswc-line-chart`, `iswc-map-marker`, `iswc-maps`, `iswc-meta-list`, `iswc-permission-matrix`, `iswc-pie-chart`, `iswc-pivot-table`, `iswc-polar-area-chart`, `iswc-purchase-order`, `iswc-radar-chart`, `iswc-receiving-sheet`, `iswc-recipe-editor`, `iswc-report-filters`, `iswc-scatter-chart`, `iswc-sparkline`, `iswc-spreadsheet`, `iswc-stat`, `iswc-stat-group`, `iswc-stock-count`, `iswc-stock-level`, `iswc-trace-log`, `iswc-transfer`, `iswc-transfer-item`, `iswc-treemap`, `iswc-unit-converter`, `iswc-warehouse-tree`, `iswc-waterfall-chart`, `iswd-block-diagram`, `iswd-class-diagram`, `iswd-component-diagram`, `iswd-diagram-lightbox`, `iswd-er-diagram`, `iswd-er-editor`, `iswd-flowchart`, `iswd-gantt`, `iswd-journey-map`, `iswd-mindmap`, `iswd-org-chart`, `iswd-quadrant-chart`, `iswd-sankey-diagram`, `iswd-sequence-diagram`, `iswd-state-diagram`, `iswd-swimlane-diagram`, `iswd-timeline`, `iswd-use-case-diagram`, `iswd-venn-diagram`, `iswdt-panel` |
| `iswc-docs-kit` | [Jeff-Aporta/iswc-docs-kit](https://github.com/Jeff-Aporta/iswc-docs-kit) ([docs](https://github.com/Jeff-Aporta/iswc-docs-kit/tree/main/https://github.com/Jeff-Aporta/iswc-docs-kit/blob/main/LLM-CDN.md)) | `docs-method`, `docs-path`, `docs-json`, `docs-doc`, `docs-home`, `docs-params`, `docs-body`, `docs-try`, `docs-auth`, `docs-export`, `docs-doc-reload`, `docs-doc-actions`, `docs-layout`, `docs-driver-switch`, `docs-viewer`, `docs-responses`, `docs-operation`, `docs-tag-group`, `docs-info`, `docs-server`, `docs-nav`, `docs-app`, `docs-minidoc-code`, `docs-minidoc-view`, `docs-minidoc` |
| `cola-agentes` | [Jeff-Aporta/cola-agentes](https://github.com/Jeff-Aporta/cola-agentes) ([docs](https://github.com/Jeff-Aporta/cola-agentes/tree/main/https://github.com/Jeff-Aporta/cola-agentes/blob/main/README.md)) | `cola-panel` |
| `frontend-avatar` | [Jeff-Aporta/frontend-avatar](https://github.com/Jeff-Aporta/frontend-avatar) ([docs](https://github.com/Jeff-Aporta/frontend-avatar/tree/main/https://github.com/Jeff-Aporta/frontend-avatar/blob/main/AGENTS.md)) | `av-abierto`, `av-acceso`, `av-admin`, `av-almacenamiento`, `av-app`, `av-asistencia-dia`, `av-asistente`, `av-avo-mensaje`, `av-boton-enlace`, `av-campana`, `av-canal-form`, `av-canales`, `av-caracteristicas`, `av-chat`, `av-chat-adjunto`, `av-chat-audio`, `av-chat-burbuja`, `av-chat-busqueda`, `av-chat-cabecera`, `av-chat-compositor`, `av-chat-demo`, `av-chat-emojis`, `av-chat-grupo-form`, `av-chat-info`, `av-chat-item`, `av-chat-lista`, `av-chat-llamada`, `av-chat-mensajes`, `av-chat-nuevo`, `av-chat-reacciones`, `av-chat-reenviar`, `av-chat-tema`, `av-chat-visor`, `av-cliente-form`, `av-comunidad`, `av-conversor`, `av-correo-carpetas`, `av-correo-lector`, `av-correo-lista`, `av-correo-redactar`, `av-correos`, `av-crm`, `av-embudo`, `av-embudo-grafica`, `av-empleado-form`, `av-empresa-form`, `av-equipos`, `av-escena`, `av-factura-form`, `av-finanzas`, `av-finanzas-grafica`, `av-finanzas-hoja`, `av-grafica`, `av-hero`, `av-inicio`, `av-inventario`, `av-invitar-form`, `av-kpis`, `av-link`, `av-logo`, `av-menu-lateral`, `av-miembros`, `av-migas`, `av-movimiento-form`, `av-notificaciones`, `av-organizacion`, `av-outlet`, `av-panel`, `av-pedido-form`, `av-perfil-selector`, `av-perfiles-lista`, `av-perfiles-tabla`, `av-pestanas`, `av-precios`, `av-producto-form`, `av-proveedor-form`, `av-proyecto-form`, `av-proyectos`, `av-reporte`, `av-roles`, `av-rrhh`, `av-rrhh-grafica`, `av-solicitud-form`, `av-solicitudes`, `av-stock-alertas`, `av-tabla`, `av-tablero`, `av-tarea-detalle`, `av-tarea-form`, `av-tareas-grafica`, `av-transaccion-form`, `av-usuario-form`, `av-usuarios` |
| `front-cocontable` | [Jeff-Aporta/front-cocontable](https://github.com/Jeff-Aporta/front-cocontable) ([docs](https://github.com/Jeff-Aporta/front-cocontable/tree/main/https://github.com/Jeff-Aporta/front-cocontable/blob/main/AGENTS.md)) | `coco-acceso`, `coco-ajustes`, `coco-app`, `coco-caja`, `coco-cartera`, `coco-catalogo`, `coco-comprobantes`, `coco-documentos`, `coco-factura`, `coco-ficha`, `coco-galeria`, `coco-informes`, `coco-inicio` |

