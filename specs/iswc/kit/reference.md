<!-- Copia de agents/skills/iswc-base/reference.md del kit Jeff-Aporta/is-webcomponents@98749424976db2982553b4ffde37e7f9519c5d9b. No editar: se refresca con `deno task vendor:iswc`. -->
---
title: Intención → componente is-
tags: [iswc-base, skills]
aliases: [reference]
---

<!-- @vendor 2026-10-13T14:13:48.240Z Jeff-Aporta/is-webcomponents@main agents/skills/iswc-base/reference.md -->
# Intención → componente is-*

Usar este mapa al elegir tag. API exacta: MD del módulo en el repo.

## Desambiguaciones

| Necesidad | Usar | Evitar |
| --- | --- | --- |
| Acción primaria/secundaria | `iswc-button` (+ `color`/`variant`) | `<button>` estilado a mano |
| Grupo de acciones | `iswc-button-group` | flex + botones sueltos |
| Copiar al portapapeles | `iswc-copy-button` | `navigator.clipboard` + UI propia |
| Menú de comandos | `iswc-dropdown` + `iswc-dropdown-item` | menú CSS casero |
| Menú que se adapta a la pantalla (hoja inferior en móvil, desplegable o modal en escritorio) | `iswc-opciones` + `iswc-opcion` | decidir el overlay a mano |
| Confirmación (sí/no) con el estilo del kit | `confirmar()` de `iswc-opciones` | `window.confirm()` |
| FAB | `iswc-fab` | botón fixed custom |
| Texto corto / largo | `iswc-input` / `iswc-textarea` | `<input>` / `<textarea>` nativos |
| Select simple | `iswc-select` | `<select>` estilado |
| Select con búsqueda | `iswc-combobox` | select + filtro casero |
| On/off | `iswc-switch` | checkbox fingiendo switch |
| Varias opciones visibles | `iswc-checkbox` / `iswc-radio-group` | inputs nativos |
| Cabecera de una vista | `iswc-page-header` | título + botones a mano |
| Lista vacía, cargando o con error | `iswc-empty-state` | caja suelta con ícono y texto |
| Persona: avatar, nombre, detalle | `iswc-person` | `iswc-avatar` + spans |
| Fila de indicadores | `iswc-stat-group` | rejilla propia de `iswc-stat` |
| Cliente activo (multi-tenant) | `iswc-tenant-selector` | `iswc-select` en cada app |
| OCR, voz a texto, traducción u otra IA con su pantalla | `iswc-ai-tool` | `runonweb` a mano |
| IA dentro de otro componente, sin UI | `ejecutar` de `lib/ai/motores.min.mjs` | importar `runonweb` o bajar modelos a mano |
| Buscar por significado en el navegador | `vectorLocal` + `ordenarPorSentido` de `lib/ai/vector-local.min.mjs` | modelo por defecto de `runonweb/embed` (inglés) |
| Búsqueda global con orden por significado | `iswc-semantic-search` | paleta + botón a mano |
| Carga en línea con texto | `iswc-loading` | spinner + span |
| Paso de un proceso (pendiente, hecho, error) | `iswc-status-pill` | etiqueta con spinner a mano |
| Log de un proceso | `iswc-trace-log` | lista de líneas a mano |
| Paginación numérica | `iswc-pagination` | botones numerados a mano |
| Ver o editar JSON en un diálogo | `iswc-json-dialog` | `iswc-dialog` + `iswc-code` + validación a mano |
| Respuesta que llega por partes | `iswc-stream-bubble` | burbuja propia con typewriter |
| Fecha / hora / rango | `iswc-date-*` / `iswc-time-*` documentados | flatpickr / input date crudo |
| Confirmar destrucutivo | `iswc-popconfirm` o `iswc-confirm-delete` (ISP) | `window.confirm` |
| Modal genérico | `iswc-dialog` | modal div + overlay propio |
| Panel lateral | `iswc-drawer` | aside fixed custom |
| Aviso en página | `iswc-callout` | Alert/banner casero |
| Chip / etiqueta | `iswc-tag` | span.pill |
| Contador sobre icono | `iswc-badge` | badge CSS |
| Toast | `iswc-toast` (+ items del kit) | snackbar React/MUI |
| Loading indeterminado | `iswc-spinner` / `iswc-loading-overlay` | spinners CSS |
| Placeholder carga | `iswc-skeleton` | shimmer casero |
| Tabla densas/datos | `iswc-data-grid` | `<table>` + sort propio |
| KPI / cifra | `iswc-stat` | h1 + CSS |
| Árbol archivos/nav | `iswc-tree` | ul anidado custom |
| Tabs | `iswc-tab-group` | tabs ARIA a mano |
| Pasos de flujo | `iswc-stepper` | stepper MUI/custom |
| Gráfica | `iswc-chart` o tipado | Chart.js / Recharts directo |
| Secuencia UML | `iswc-sequence-diagram` | mermaid suelto si el kit basta |
| Timeline | `iswc-timeline` | lista vertical custom |
| Icono | `iswc-icon` | Iconify script / img SVG |
| Formato fecha/número/bytes | `iswc-format-*` / `iswc-relative-time` | Intl wrappers propios |
| Form Acme | `iswc-form` (+ json2html/html2json) | form React |
| Toolbar de acciones ISP | `iswc-flex-options` | flex de botones nativos / reinventar FlexOptions |
| Tools hover ancladas | `iswc-popover` | `display:none` + recrear DOM; `iswc-floating` interno; `iswc-popover` (es click) |
| Título / texto ISP | `iswc-heading` / `iswc-text` | typography casera en apps ISP |
| Superficie contenido | `iswc-card` | card div |
| Colapsable | `iswc-details` | accordion casero |
| Shell scrolleable | `iswc-main` | main overflow custom sin token |
| Split resizable | `iswc-split-panel` | split.js |

## color vs variant

```html
<!-- Bien -->
<iswc-button color="brand" variant="filled">Guardar</iswc-button>
<iswc-tag color="success" variant="filled-outlined" pill>OK</iswc-tag>
<iswc-callout color="warning" icon="mdi:alert">Revisa el payload</iswc-callout>

<!-- Mal: color metido en variant / size inventado -->
<iswc-button variant="danger">…</iswc-button>
<iswc-button size="large">…</iswc-button>
```

Escala: subir `font-size` del contexto o del host.

## Patrón wrapper de dominio

Para código **externo al kit**, tras cargar `all.min.js` (incluye `helpers/ui`), usa `IswcUi` / `Ui` (`adoptCss` es compatibilidad: enlaza el `.css` hermano; los componentes del kit usan el molde `IswcElement` con `static css`, ver `agents/specs/componentes.md`):

```js
const { html, adoptCss, define, jsonScript } = IswcUi;

class TkBadges extends HTMLElement {
  #root = this.attachShadow({ mode: 'open' });
  connectedCallback() {
    this.#root.append(html`
      <iswc-tag color="${tono}" variant="filled-outlined" pill>${label}</iswc-tag>
    `);
    adoptCss(this.#root, import.meta.url); // tk-badges.css hermano
  }
}
define('tk-badges', TkBadges);
```

- Fuente: `tk-badges.ts` + `tk-badges.css`
- Dist: `tk-badges.js` + `tk-badges.css` (minificados)
- Mal: `const CSS = \`…\`` embebido + reinventar badge con `<span class="badge">`

CDN suelto: `…/dist/cdn/helpers/ui.min.mjs`. Docs: `src/components/helpers/ui.md`.

Referencia real: wrappers de dominio tipo `tk-badges` → `iswc-tag`, `tk-chart` → `iswc-chart`, `tk-block` → `iswc-callout` para kinds desconocidos.

## CDN y tema

```html
<link rel="stylesheet" href="…/dist/cdn/core/is-base.min.css">
<link rel="stylesheet" href="…/dist/cdn/core/palettes.min.css">
<script type="module" src="…/dist/cdn/all.min.js"></script>
```

`data-theme="dark|light"` · `data-palette="delfin|turquesa|…"` en `<html>`.  
`data-panda` (junto a `data-theme`) invierte las superficies. 25 paletas: ver `src/styles/palettes.json`; tokens nuevos `--iswc-color-contrast`, `--iswc-contrast-text`, `--iswc-color-bright`.  
CSS de app: preferir `var(--iswc-text)`, `var(--iswc-bg-soft)`, `var(--iswc-border-soft)`, `var(--iswc-accent)`.

## Cuando SÍ crear componente propio

Solo si:

1. El catálogo no tiene el tag (confirmado en LLM.md + categoría).
2. El componente encapsula **lógica de dominio** (mapear JSON de negocio → varios `is-*`).
3. No exporta una API genérica que compita con el kit.

Nombre: prefijo de app (`tk-`, `app-`, …), nunca `is-`.
