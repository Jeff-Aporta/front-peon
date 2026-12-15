---
name: peon-asistente
description: Chat con el asistente de la campaña sobre los componentes `crm-chat-*` del CRM (plugin): hilos, herramientas, puesto de la Registraduría, notas de voz y «Reportar un error».
---

# `<peon-asistente>`

Chat con el asistente de la campaña. La conversación (cabecera, burbujas y compositor) la ponen los
componentes `crm-chat-*` del CRM, cargados como **plugin** del loader de iswc-base (`core/plugin-crm.ts`:
repo `Jeff-Aporta/crm`, SHA fijo, prefijo `crm-`, sin rutas locales); el componente es el anfitrión: conoce
la API de peon, el hilo y el contexto de la campaña.

- **Cuándo usarlo:** Donde haga falta hablar con el asistente; desde otras pantallas, con `abrirChat(contexto)`
  (cajón), y en la vista «Asistente».
- **El puesto de la Registraduría:** la herramienta «Puesto» (en la fila de herramientas) deja pegar el
  resultado oficial, leerlo de una imagen (OCR en el navegador) o dictarlo; lo que se lee se pone en el
  campo para que el asistente lo procese. Es la única vía de captura asistida de la app (la pantalla de
  registro ya no la tiene).
- **Cuándo no:** Sin el permiso `chat_con_vps` no se muestra.
- **Degradación:** el repo del CRM es privado y hoy no hay un origen público que sirva su `dist/cdn/`. Si el
  plugin no llega, el chat se pinta con la superficie propia (Markdown, widgets y acciones de noticia) y el
  asistente sigue funcionando igual.

## Anatomía

```
<peon-asistente>
  #shadow-root
    .chat[data-superficie="crm|propia"]
      .cabeza-chat        ← mis chats, título del hilo, buscar y «Reportar un error»
      .buscar             ← búsqueda dentro del chat
      .hilos              ← lista de chats (hilos) con buscador
      .herramientas       ← barra de herramientas (según el contexto) y «Puesto»
      .aviso              ← avisos (canal caído, error de lectura)
      .borrador-caja      ← el borrador pendiente (lo que las herramientas dejan listo)
      .superficie-crm     ← <crm-chat-conversacion> del CRM (plugin) + <crm-chat-adjuntos>
      .lineas             ← (degradación) burbujas propias, en Markdown, con widgets y acciones
      .escribir           ← (degradación) compositor propio: clip, cámara, micrófono/enviar
    iswc-dialog.dialogo-reporte ← «Reportar un error» (plugin `errores` de DER)
```

## Atributos observados

<!-- exclude: Atributos observados -->

## Props

| Prop | Tipo | Default | Qué hace |
| --- | --- | --- | --- |
| `contexto` | `{ tipo, id, titulo, fragmento, pantalla }` | `null` | Lo que se cita (noticia y fragmento, o pantalla). |
| `compacto` | `boolean` | `false` | Versión de cajón. |
| `hilo` | `string` | `""` | Hilo fijo («general», «noticia:12», «pagina:inicio»). Vacío = el que se deduce del contexto. |
| `hiloTitulo` | `string` | `null` | Título del hilo (se guarda en la lista de chats). |

## Eventos

<!-- exclude: Eventos -->

## Slots

<!-- exclude: Slots -->

## Ejemplos

```html
<peon-asistente></peon-asistente>
<script type="module">
  document.querySelector('peon-asistente').props = {"compacto": false};
</script>
```
