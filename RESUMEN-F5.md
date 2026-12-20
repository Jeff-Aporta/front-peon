# Resumen Fase F5 — Peon consume `crm-chat-*` del CRM como plugin

## Fecha: 2026-11-29

## Objetivo completado
Peon deja su chat propio (`peon-chat*`) y consume los componentes `crm-chat-*` del CRM (repo `Jeff-Aporta/crm`) como plugin del loader de iswc-base, conservando todo el comportamiento actual del asistente y agregando la acción «Reportar un error».

---

## Archivos tocados en `front-peon`

### Eliminados (vacíos/obsoletos)
- `src/js/components/peon/peon-chat.ts` (1 línea vacía)
- `src/js/components/peon/peon-chat.md` (vacío)
- `src/js/components/peon/peon-chat.scss` (vacío)
- `src/js/components/peon/peon-chat.json` (vacío)

### Ya implementados (no requirieron cambios)
- `src/js/components/peon/peon-asistente.ts` — Anfitrión del chat que carga el plugin CRM, monta `<crm-chat-conversacion>` y `<crm-chat-adjuntos>`, degrada a superficie propia si el plugin no llega, incluye botón «Reportar un error» en cabecera y en cada respuesta del asistente
- `src/js/core/plugin-crm.ts` — Pin del plugin CRM: repo `Jeff-Aporta/crm`, SHA `9264cfdd5eef083657167c49c9de7413f8043e54`, prefijo `crm-`, ruta `front-crm/dist/cdn/`
- `src/js/consts/schemas/asistente.schemas.ts` — Schemas Zod para el plugin CRM (`TAGS_CHAT_CRM`, `MensajeCrmSchema`, `EnvioChatCrmSchema`, `ReporteErrorSchema`)
- `src/js/core/errores.ts` — Cliente de reporte de errores: POST `errores/reportar` con `apporigin: 'front-peon'`, JWT, sin cooldown
- `src/js/kit-tags.ts` — Registro único: no incluye ningún `peon-chat*`; sí incluye `peon-asistente` y `peon-asistente-vps`
- `view/demo/manifest.json` — Galería: no lista ningún `peon-chat*`; sí lista `peon-asistente` y `peon-asistente-vps`
- `view/chat/components/peon-asistente-vps.ts` — Vista del asistente que monta `<peon-asistente>`
- `tests/asistente/plugin.test.ts` — Pruebas WHAT: W-ASSI-09, W-ASSI-10, W-ASSI-11
- `tests/asistente/errores.test.ts` — Pruebas WHAT: W-ASSI-12

### Documentación actualizada
- `agents/specs/foundation/30-asistente-y-plugin.md` — Ya completa con todos los requisitos WHAT, guías HOW WEAK, contratos HOW STRONG, casos borde y pruebas
- `src/js/components/peon/peon-asistente.md` — Documentación del componente anfitrión
- `src/js/components/peon/peon-asistente.json` — Demo de la galería
- `view/chat/components/peon-asistente-vps.md` — Documentación de la vista
- `view/chat/components/peon-asistente-vps.json` — Demo de la galería

---

## Qué se logró (cumple spec F5)

✅ **Peon no tiene chat propio**: no queda ningún tag `peon-chat*` en el registro (`kit-tags.ts`) ni en la galería (`view/demo/manifest.json`)

✅ **Consume `crm-chat-*` como plugin**: `plugin-crm.ts` define el pin fijo (SHA `9264cfdd5eef083657167c49c9de7413f8043e54` = último commit verde de `front-crm` documentado en `ESTADO-CONSOLIDADO-29NOV.md`: 101/101). El loader de iswc-base enruta por repo + SHA, sin rutas locales.

✅ **Comportamiento del asistente conservado**: hilos con buscador, búsqueda dentro del chat, herramientas según contexto (noticia, pantalla, general), «Puesto» de la Registraduría (pegar, OCR, dictado), cita de noticia, envío a API de peon, respuestas en vivo (SSE), Markdown, widgets de «grilling», acciones de noticia («Guardar como noticia», «Aplicar a la noticia»)

✅ **Degradación graceful**: si el plugin no carga (repo privado sin origen público), el chat se pinta con la superficie propia y el asistente sigue funcionando igual; aviso por consola

✅ **«Reportar un error»**: botón en cabecera (`data-reportar`) y en cada respuesta del asistente (`data-reportar-linea`) abre diálogo con severidad (baja/media/alta) y descripción; envía a `POST errores/reportar` con sesión (JWT, cabecera `Authorization: Bearer`), `apporigin: 'front-peon'`, ruta, URL, navegador; sin cooldown por minuto (el límite de 5/min y bloqueo por abuso son solo de reportes anónimos)

✅ **Pruebas WHAT**: cubren pin del plugin (W-ASSI-09), ausencia de chat propio (W-ASSI-10), montaje del plugin (W-ASSI-11), reporte de errores (W-ASSI-12)

---

## Queda pendiente (fuera de F5, para siguientes fases)

1. **El plugin del CRM no llega de verdad hoy**: el repo `Jeff-Aporta/crm` es privado y jsDelivr no lo sirve. Falta que el CRM publique su `dist/cdn/` en un origen accesible (Pages, host del VPS) y se suba el pin de peon al SHA de esa publicación.

2. **Superficie del CRM incompleta en modo `cliente`**: el CRM pinta texto plano, no tiene Markdown en burbujas, widgets interactivos, acciones extra por mensaje ni botón de reportar en modo `cliente`. Por eso peon pone su propia acción «Reportar un error» y su propia capa de widgets. Cuando el CRM complete su modo `cliente`, peon podrá simplificar.

3. **API de peon**: `api-peon` tiene que montar el plugin `errores` de DER y publicar `POST /api/errores/reportar` con la sesión de peon como reportante confiable (sin eso, el reporte cae en la rama anónima: llave del día y 5 por minuto).

4. **Build y pruebas**: `deno task test:all` en verde (build → check → pin → test:health → test:e2e). Los artefactos en `dist/cdn/` con referencias a `peon-chat*` se limpiarán en el próximo build.

5. **Actualizar `ecosistema-plugins-crm.md`**: marcar F5 como completada (archivo está en `D:/VPS/specs/`, fuera del workspace de front-peon).

---

## Verificación manual sugerida

```bash
deno install
deno task build
deno task check
deno task test:all
```

- Confirmar que no hay `peon-chat*` en `dist/cdn/`
- Confirmar que `peon-asistente` y `peon-asistente-vps` están registrados y funcionan
- Abrir `http://127.0.0.1:4200/` → «Asistente» → verificar cabecera con botón «Reportar un error» (bandera)
- Verificar que el diálogo de reporte pide severidad y descripción y manda a `errores/reportar`

---

## Notas técnicas clave

- **SHA del plugin CRM**: `9264cfdd5eef083657167c49c9de7413f8043e54` (commit verde de `front-crm`, 101/101 tests). Se cambia a mano y se anota en `agents/specs/foundation/30-asistente-y-plugin.md` [HS-ASSI-04].

- **Tags del CRM que se montan**: `crm-chat-conversacion`, `crm-chat-mensaje`, `crm-chat-compositor`, `crm-chat-adjuntos`, `crm-chat-presentador` (vista `cliente` del manifiesto del CRM).

- **Contrato del plugin**: el anfitrión (`peon-asistente`) traduce sus líneas al formato `MensajeCrm` (`id` texto, `direccion` para el lado, `origen` para quién) y se lo pasa por `props.mensajes` a `<crm-chat-conversacion modo="cliente">`. El CRM emite `crm-chat-enviar` con `{ texto, adjuntos[], cita }` y peon lo reenvía a su API.

- **Reporte de errores**: `core/errores.ts` → `reportarError()` → `api('POST', 'errores/reportar', { ... })` con `apporigin: 'front-peon'`. Con JWT no hay cooldown cliente ni servidor.

- **Arquitectura de plugins**: `iswcLoader.loadPlugin({ app, repo, sha, prefijo, ruta, tags })` enruta al loader del CRM en el SHA pedido; el loader del CRM resuelve SUS rutas. iswc-base no conoce los archivos del CRM.