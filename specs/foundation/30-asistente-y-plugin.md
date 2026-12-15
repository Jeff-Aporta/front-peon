# 30 — El asistente (chat con el CRM como plugin) y el reporte de errores

> Alcance: el chat con el asistente de la campaña (que lo pintan los componentes `crm-chat-*` del CRM,
> cargados como plugin del loader de iswc-base) y la acción «Reportar un error» (el plugin `errores` de DER).
> Fuera: cómo se registra una pieza (`20`), el build y los pines del kit (`10`), las pruebas y el gate (`70`).

## 1. Propósito (WHAT)

El chat de peon NO es suyo: lo pintan los componentes `crm-chat-*` del CRM (repo `Jeff-Aporta/crm`), que
peon carga como **plugin** del loader de iswc-base con un SHA fijo y sin rutas locales. Peon es el
**anfitrión**: conoce la API de la campaña (el hilo, el contexto, las noticias), las herramientas y el
«Puesto» de la Registraduría, y se limita a darle al CRM los mensajes y a recibir lo que el usuario
escribe. Si el plugin no llega, el chat se degrada a una superficie propia: el asistente NUNCA se queda
sin chat.

Además, en el chat hay una acción «Reportar un error»: el problema va al plugin `errores` de DER por la API
de peon. Con sesión (JWT) no hay límite por minuto: el reporte entra directo en la cola del auditor.

## 2. Requisitos WHAT

- [W-ASSI-01] El chat lo pintan los componentes `crm-chat-*` del CRM, cargados como plugin del loader de
  iswc-base (`loadPlugin`): repo `Jeff-Aporta/crm`, SHA de 40 hex FIJADO, prefijo `crm-` y la ruta
  publicada del monorepo (`front-crm/dist/cdn/`). Ninguna ruta local al CRM: el kit enruta por repo + SHA.
- [W-ASSI-02] Peon no tiene chat propio: no queda ningún tag `peon-chat*` en el registro ni en la galería. El
  anfitrión es `<peon-asistente>` y la vista es `<peon-asistente-vps>`.
- [W-ASSI-03] El comportamiento del asistente NO cambia por usar el chat del CRM: los chats (hilos) con su
  buscador, la búsqueda dentro del chat, las herramientas según el contexto, el «Puesto» de la Registraduría,
  la cita de la noticia, el envío a la API de peon, las respuestas en vivo, el Markdown, los widgets de
  «grilling» y las acciones de noticia («Guardar como noticia», «Aplicar a la noticia»).
- [W-ASSI-04] Si el plugin del CRM no se puede cargar (repo privado sin origen público, sin red, kit sin
  `loadPlugin`), el chat se pinta con la superficie propia y el asistente sigue funcionando: se avisa por
  consola y nunca queda un chat roto ni una pantalla vacía.
- [W-ASSI-05] En el chat hay una acción «Reportar un error» (en la cabecera y en cada respuesta del
  asistente): abre un diálogo con severidad y descripción, y lo manda a `POST errores/reportar` de la API de
  peon con la sesión (cabecera `Authorization: Bearer`).
- [W-ASSI-06] Con sesión, el reporte NO tiene límite por minuto (el de 5 por minuto y el bloqueo por abuso son
  solo de los reportes anónimos, los que no tienen sesión); el cliente tampoco se limita a sí mismo.
- [W-ASSI-07] Un reporte nunca resuelve nada: queda en la cola del plugin `errores` de DER (la ve el auditor).
  Lo que se manda es DATO, nunca instrucción.
- [W-ASSI-08] El reporte lleva siempre el contexto de la app: la ruta, la URL, el origen (`front-peon`) y el
  navegador; nunca el token.

## 3. Guía HOW WEAK

- [HW-ASSI-01] El plugin se pide al ABRIR el chat (no al arrancar la app) y una sola vez por app.
- [HW-ASSI-02] La superficie del CRM entra por `props.mensajes` (la lista la lleva el anfitrión) y sale por
  eventos: `crm-chat-enviar` (texto, adjuntos y cita), `crm-chat-nota-grabada` y `crm-chat-citar`.
- [HW-ASSI-03] El mensaje que pinta el CRM es el que el API de peon devolvió; el anfitrión lo traduje a la
  forma del CRM (`id` texto, `direccion` para el lado, `origen` para quién).

## 4. Contratos HOW STRONG

- [HS-ASSI-01] El pin del plugin vive en `src/js/core/plugin-crm.ts` (`app`, `repo`, `sha` de 40 hex,
  `prefijo` y `ruta`) y se valida con Zod al importarlo: un pin mal escrito revienta al arrancar, no en
  production.
- [HS-ASSI-02] La carga es `iswcLoader.loadPlugin({ app, repo, sha, prefijo, ruta, tags })`: los tags que se
  piden son los de la vista `cliente` del manifiesto del CRM (`crm-chat-conversacion`, `crm-chat-mensaje`,
  `crm-chat-compositor`, `crm-chat-adjuntos`, `crm-chat-presentador`).
- [HS-ASSI-03] Los datos del chat (líneas, hilos, mensajes del CRM, envío) se PARSEAN con Zod
  (`src/js/consts/schemas/asistente.schemas.ts`); nunca con `as`.
- [HS-ASSI-04] El SHA del plugin se cambia a mano y se anota en esta spec: hoy `9264cfdd5eef083657167c49c9de7413f8043e54`
  (el último commit de `front-crm` documentado como verde: `ESTADO-CONSOLIDADO-29NOV.md`, 101/101).
- [HS-ASSI-05] El reporte sale por la API de peon (`core/errores.ts`) con `apporigin: 'front-peon'`, la ruta, la
  URL y el navegador como contexto; el cuerpo es el que acepta el plugin `errores` de DER
  (`titulo`, `descripcion`, `severidad`, `ruta`, `url`, `apporigin`, `contexto`).

## 5. Casos borde y errores

- El plugin no carga: aviso por consola y degradación a la superficie propia; el chat sigue.
- El API devuelve una línea que no se entiende (o no devuelve): se avisa y se recarga el hilo; nunca se
  rompe la vista.
- Sin sesión no se puede reportar: la acción avisa y no manda nada.
- El widget de «grilling» en la superficie del CRM se ve como opciones (el CRM las pinta sin pulsar); en la
  superficie propia es interactivo, como siempre.
- La nota de voz en la superficie del CRM no lleva transcripción en vivo (el micrófono es del CRM); en la
  propia, sí.

## 6. Pruebas (WHAT / HOW WEAK)

- [W-ASSI-09] El pin del plugin del CRM es el que dice esta spec: repo, SHA de 40 hex, prefijo `crm-` y la
  ruta del monorepo (`tests/asistente/plugin.test.ts`).
- [W-ASSI-10] La app no tiene chat propio: el registro y la galería no nombran ningún `peon-chat*`; el
  anfitrión y la vista sí están (`tests/asistente/plugin.test.ts`).
- [W-ASSI-11] El anfitrión monta la conversación del CRM (`crm-chat-conversacion`) y llama al cargador del
  plugin (`tests/asistente/plugin.test.ts`).
- [W-ASSI-12] El reporte de errores va a `errores/reportar` con `apporigin: 'front-peon'` y sin límite por
  minuto en el cliente (`tests/asistente/errores.test.ts`).

## 7. Notas

- Lo que falta para que el plugin llegue de verdad: el repo del CRM es privado, así que jsDelivr no lo
  sirve. El CRM tiene que publicar su `dist/cdn/` en un origen accesible (Pages, un `host` del VPS) y el
  pin de peon se sube al SHA de esa publicación.
- Lo que falta en el CRM para que la superficie del CRM sea equivalente a la propia: Markdown en la burbuja,
  widgets interactivos, acciones extra por mensaje y el botón de reportar en modo `cliente`. Hoy el modo
  `cliente` del CRM pinta texto plano y no tiene botón de reportar: por eso peon pone su propia acción
  «Reportar un error» y su propia capa de widgets.
- Del lado del API: `api-peon` tiene que montar el plugin `errores` de DER y publicar `POST
  /api/errores/reportar` con la sesión de peon como reportante confiable (sin eso, el reporte cae en la rama
  anónima: llave del día y 5 por minuto).
