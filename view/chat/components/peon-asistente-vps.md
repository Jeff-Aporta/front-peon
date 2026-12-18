<<<<<<<< HEAD:view/chat/components/peon-asistente-vps.md
---
name: peon-asistente-vps
description: Vista del asistente: monta el anfitrión del chat `<peon-asistente>` (el chat lo pintan los componentes `crm-chat-*` del CRM).
---

# `<peon-asistente-vps>`

Vista del asistente: monta el anfitrión del chat `<peon-asistente>` (el chat lo pintan los componentes
`crm-chat-*` del CRM, cargados como plugin).

- **Cuándo usarlo:** Lo monta `<peon-app>` al elegir «Asistente».
- **Cuándo no:** No la montes dentro de otra vista: se cambia con `ir(vista, pestana)`.

## Anatomía

```
<peon-asistente-vps>
  #shadow-root
    <iswc-tab-group url-key="chat">   ← pestañas del catálogo (core/catalogos.ts), paneles perezosos
      chat
```

## Atributos observados

<!-- exclude: Atributos observados -->

## Props

| Prop | Tipo | Default | Qué hace |
| --- | --- | --- | --- |
| `pestana` | `string` | `""` | Pestaña activa; vacío = la primera (`chat`). |

## Eventos

<!-- exclude: Eventos -->

## Slots

<!-- exclude: Slots -->

## Ejemplos

```html
<peon-asistente-vps></peon-asistente-vps>
<script type="module">
  document.querySelector('peon-asistente-vps').props = {"pestana": "chat"};
</script>
```
========

>>>>>>>> sync/backup-f9d8e2d:view/chat/components/peon-chat-vps.md
