<!-- Copia de agents/skills/iswc-base/tools/build.md del kit Jeff-Aporta/is-webcomponents@98749424976db2982553b4ffde37e7f9519c5d9b. No editar: se refresca con `deno task vendor:iswc`. -->
---
title: /iswc-base:build
tags: [iswc-base, skills]
aliases: [build]
---

<!-- @vendor 2026-10-13T14:13:48.240Z Jeff-Aporta/is-webcomponents@main agents/skills/iswc-base/tools/build.md -->
# `/iswc-base:build`

Fundar una app nueva o extender una existente reusando el kit `is-*` por
CDN (o por copia local si la app ya corrió [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/local|/iswc-base:local]]).

## Cuándo usarlo

- El usuario pide crear una app/página/panel nuevo con UI.
- El usuario pide añadir una sección/feature a una app que ya usa `is-*`.
- Hay que decidir qué tag del kit cubre una necesidad de UI.

## Pasos

1. **Leer antes de escribir código:**
   - [[transversales/iswc-full/base/is-webcomponents/agents/skills/is-cdn-install/SKILL|../../is-cdn-install/SKILL.md]] — bootstrap, espejos, pin.
   - [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/SKILL|../SKILL.md]] — arquitectura de capas (kit / dominio / shell).
   - `agents/specs/componentes.md` — índice de categorías.
2. **Scaffold del HTML** con bootstrap CDN mínimo:

   ```html
   <html lang="es" data-theme="dark" data-palette="delfin">
   <head>
     <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@main/dist/cdn/core/is-base.min.css">
     <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@main/dist/cdn/core/palettes.min.css">
     <script type="module" src="https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@main/dist/cdn/all.min.js"></script>
   </head>
   <body>
     <iswc-toast placement="bottom-end"></iswc-toast>
   </body>
   </html>
   ```

   Si la app ya usa copia local (ver [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/local|local.md]]), apunta los `<link>`/`<script>`
   a `vendor/iswc-base/...` en vez de jsDelivr.
3. **Reusar tags existentes.** Para cada control visual: clasificar intención —
   abrir [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/catalog|../catalog.md]] o [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/reference|../reference.md]] — confirmar API en el MD del módulo
   (`src/components/<cat>/<modulo>.md`) — usar el tag. No inventar props/eventos.
4. **Arquitectura de capas** (patrón jagudeloe / r2admin):

   | Capa | Prefijo | Responsabilidad |
   | --- | --- | --- |
   | Kit | `is-*` | UI genérica del CDN |
   | Dominio | `tk-*` / `app-*` | Traducir payload — `is-*` |
   | Shell | `*-app`, `*-nav`, `*-view` | Orquestación, routing, datos |

   Solo crear un componente de dominio si el catálogo no tiene el tag exacto
   y el componente encapsula lógica de negocio (mapear JSON — varios `is-*`).
5. **Feedback global:** un único `<iswc-toast placement="bottom-end">` en el shell.
6. **CSS de dominio** igual que el kit: archivo hermano (`app-files.css`) +
   `IswcUi.adoptCss(shadow, import.meta.url)` en runtime (compat para apps externas; un componente que se sube al kit pasa a `IswcElement` con `static css`). Nunca `const CSS = \`—\`` embebido en el JS.
7. **Tema:** `data-theme` / `data-palette` en `<html>`; tokens `--iswc-text`,
   `--iswc-bg`, `--iswc-border`, `--iswc-accent`, etc. en el CSS propio.

## Checklist antes de entregar

- [ ] Cada control visual mapea a un `is-*` existente (o justificación explícita).
- [ ] Docs del módulo leídas; props/eventos según el MD, no inventados.
- [ ] Iconos vía `<iswc-icon icon="mdi:…">`.
- [ ] `data-theme` + `data-palette` presentes.
- [ ] Wrappers de dominio (`tk-*`/`app-*`) solo traducen datos — kit.
- [ ] Sin `iswc-popup` (usar `iswc-popover`/`iswc-tooltip`).
- [ ] CDN: pin `@<sha>` o `@main` justificado (o local-first si aplica).
- [ ] CSS de dominio en archivo hermano + `adoptCss` (app externa) o `static css` del molde (kit), no string embebido.

## Ver también

- [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/migrate|migrate.md]] — cuando la app de partida ya tiene un framework (React/MUI/Svelte/…).
- [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/tools/local|local.md]] — cuando conviene servir el kit sin depender de CDN.
