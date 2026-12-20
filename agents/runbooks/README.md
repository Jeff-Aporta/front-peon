# Runbooks (el CÓMO)

Los runbooks describen el **CÓMO**: los procedimientos repetibles ya resueltos, con los pasos numerados, la
**verificación** de cada paso y **qué hacer si falla**.

| Runbook | Para qué sirve |
|---|---|
| [gate-completo.md](gate-completo.md) | Correr la batería completa del repo (`deno task test:all`), leer su resumen y arreglar el paso que salga en rojo. |
| [sync-al-entregable.md](sync-al-entregable.md) | Llevar el front al entregable: el gate en verde da la autorización, y entonces se copian los artefactos y se hace el checkpoint. |

## Lo que NO es un runbook

- Las **specs** (`agents/specs/`) dicen el **QUÉ**: el comportamiento observable, los contratos y los criterios de aceptación.
- La **skill** (`agents/skills/front-peon/SKILL.md`) dice las **recetas del repo** en una sola página: qué hacer en cada tarea típica.
- La **spec fundación** (`agents/specs/foundation/NN-*.md`) es el contrato por área de la app.
