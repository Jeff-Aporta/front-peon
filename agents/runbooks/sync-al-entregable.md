---
name: sync-al-entregable
title: "Llevar el front al entregable"
description: "Copiar los artefactos del front al entregable (mirror -> _entregable) con la única autorización que existe: el gate en verde, y después el checkpoint del mirror."
Estado: vigente
Autor: Jeff Aporta
tags: [agents, runbooks, sync, entregable, gate]
disparadores:
  - "hay que publicar el front"
  - "el entregable está viejo"
  - "sync:entregable"
  - "comprobar si el entregable tiene drift"
---

# Llevar el front al entregable

> **El QUÉ**: el entregable es la copia servible de la app. El **gate en verde es la única autorización**: no hay
> `--skip-gate` ni `--aprobado-por` (el script sale con 2 si se le pasan). El sync es **unidireccional**: el
> entregable nunca recibe commits ni push automático (los hace la persona).

## Cuándo se repite

Cuando la app se ha cambiado y hay que llevarla a la copia servible, y para comprobar si el entregable está al día.

## Rutas

| Qué | PC | VPS |
|---|---|---|
| El repo (el mirror) | `D:/VPS/projs/peon-en-marcha/front-peon` | `/root/work/projs/peon-en-marcha/front-peon` |
| El entregable | `../../_entregable/front-peon` (o `$ENTREGABLE`) | el mismo |
| El script | `agents/scripts/gate/sync-to-entregable.mjs` | el mismo |

## Pasos

1. **Comprobar el drift** (no escribe nada):
   `deno task sync:entregable --check`
   - **Verifica**: sale con 0 (sin drift) o con 1 y la lista de lo que difiere.
   - **Si falla**: sale con 2 si el entregable no existe: entonces este repo no usa el comando.

2. **El gate en verde** (la autorización):
   `deno task test:all`
   - **Verifica**: `peor exit = 0` y 0 saltadas.
   - **Si falla**: se arregla el paso rojo ([`gate-completo.md`](gate-completo.md)) y se repite. El sync **no** corre
     con el gate en rojo.

3. **Ver el plan sin escribir**:
   `deno task sync:entregable --dry-run`
   - **Verifica**: la lista de lo que se copiaría.
   - **Si falla**: si algo del `CONFIG` (las entradas que viajan) no cuadra, se mira `agents/scripts/gate/sync-to-entregable.mjs`.

4. **La copia**:
   `deno task sync:entregable`
   - **Verifica**: el entregable tiene los artefactos (`src/`, `dist/`, `index.html`, `view/` y `README.md`) y el
     `--check` del paso 1 sale con 0.
   - **Si falla**: lo bloqueado es `deno.json`, `deno.lock`, `.gitignore` y `node_modules/`: el entregable no los
     recibe (los gobierna el mirror).

5. **El checkpoint del mirror**: el sync deja el mirror con un commit (`feat: sync to entregable`) y su push.
   - **Verifica**: `git log --oneline -n 1` muestra el commit del sync y `git status` sale limpio.
   - **Si falla**: si el push falla por el túnel de la red, se repite sin el proxy de la sesión.

## Informe

```
SYNC: <verde|rojo> — <drift antes, copia y checkpoint>
```

## Lo que NO se toca

- **El entregable no recibe commits ni push**: los hace la persona.
- **Las demos y los e2e de cada vista no viajan**: solo viven en el mirror (`view/**/demo/**` y `view/**/stagehand/**`).
