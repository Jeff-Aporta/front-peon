---
name: gate-completo
title: "Correr la batería completa del repo y arreglar el paso que sale en rojo"
description: "Correr la batería completa del front (deno task test:all: build, check, formato, pin, test:health y test:e2e), leer su resumen y qué hacer cuando cada paso sale en rojo."
Estado: vigente
Autor: Jeff Aporta
tags: [agents, runbooks, gate, deno, pruebas]
disparadores:
  - "toca correr el gate del front"
  - "deno task test:all sale en rojo"
  - "el build del front falla"
  - "los e2e del front fallan"
  - "hay que saber qué hace el gate"
---

# Correr la batería completa del repo y arreglar el paso que sale en rojo

> **El QUÉ**: el front solo está «hecho» cuando `deno task test:all` sale en verde y **0 saltadas**. Aquí el CÓMO:
> cómo se corre, qué mira cada paso y qué se hace cuando uno sale en rojo.

## Cuándo se repite

Cada vez que se toca `src/`, `view/`, `deno.json` o `agents/scripts/`, y **siempre** antes de publicar.

## Rutas

| Qué | PC | VPS |
|---|---|---|
| El repo | `D:/VPS/projs/peon-en-marcha/front-peon` | `/root/work/projs/peon-en-marcha/front-peon` |
| El runner | `agents/scripts/gate/run-test-all.mjs` | el mismo |
| El cooldown | `agents/scripts/gate/gate-cooldown.mjs` | el mismo |
| Los e2e | `agents/scripts/gate/e2e/` | el mismo |

## Pasos

1. **Correr la batería**:
   `deno task test:all`
   - **Verifica**: el resumen final dice `peor exit = 0` y cada paso sale `PASS`.
   - **Si falla**: el resumen nombra el paso (`build`, `check`, `formato`, `pin`, `test:health`, `test:e2e`): se arregla
     **ese** paso, no el siguiente. Con `--halt` (`deno task test:all:halt`) la batería corta en el primer rojo.

2. **`build`** (`deno task build`): los iconos, los estilos (`agents/scripts/build/build-scss.mjs`) y `src/utils/build.ts`
   (el grafo de módulos del kit, `?v=<hash>` y el registrador).
   - **Verifica**: `dist/cdn/` tiene los artefactos y el build no deja la salida vacía.
   - **Si falla**: si el error es de una regla de formato del autor, se arregla el **código**; si es de la red (el kit
     no baja), es el entorno: se repite sin el proxy de la sesión.

3. **`check`** (`deno task check`): el tipado de `src/`, `view/`, `agents/scripts/` y `tests/`.
   - **Verifica**: 0 errores de tipado.
   - **Si falla**: los tipos SOLO viven en los `schemas.ts` de su área (una sentencia por línea, un type por línea,
     `type` y no `interface`): `src/js/consts/schemas.ts`, `src/js/core/schemas.ts`,
     `src/js/components/peon/schemas.ts` o `view/<vista>/components/schemas.ts`. Un tipo nuevo en un script de
     `agents/scripts/` va a un `schemas.ts` de su carpeta (si no existe, se crea).

4. **`formato`** (`deno task formato`): las tres reglas de formato del autor, con el detector
   `agents/herramientas/check-formato.mjs`.
   - **Verifica**: sale con 0 (sin violaciones).
   - **Si falla**: el detector dice el fichero y la línea. Se arregla el código; el `codemod-formato.mjs` ayuda con
     lo mecánico (nunca se edita a mano un fichero generado).

5. **`pin`** (`deno task pin`): el inventario de pines: un solo SHA de 40 hex del kit, sin referencias mutables.
   - **Verifica**: el inventario sale con un único SHA.
   - **Si falla**: si hay dos SHA, hay una referencia mutable (`@main`) por el camino: se arregla el `deno.json` o el
     `index.html`, no el script.

6. **`test:health`** (`agents/scripts/gate/test-health.mjs`): las pruebas sin navegador (`tests/` menos `tests/e2e/`).
   - **Verifica**: verde y **0 saltadas**.
   - **Si falla**: si la prueba está sobre una ruta o un nombre que la app ya cambió a propósito, se **borra** la
     obsoleta y se siembra la mínima nueva (al QUÉ, no al CÓMO). Si es un fallo real, se arregla el código.

7. **`test:e2e`** (`agents/scripts/gate/e2e/run.ts`): los e2e en navegador (Stagehand determinista, sin IA de pago).
   - **Verifica**: verde y 0 saltadas.
   - **Si falla**: el e2e levanta la API real con `PEON_API_DIR=../api-peon`; si el rojo es del **API** (un módulo que
     el front importa y el API no exporta), el arreglo es del API, no del front.

8. **El entregable** (opcional): [`sync-al-entregable.md`](sync-al-entregable.md).
   - **Verifica**: el entregable tiene los artefactos del mirror y su drift es 0.

## Informe

```
GATE: <verde|rojo> — <pasos y el rojo, si lo hay, con su causa>
PRUEBAS: <total> (<saltadas> saltadas)
```

## Lo que NO se toca

- **`dist/cdn/`**: se versiona (es lo que se sirve) pero lo regenera el build; no se edita a mano.
- **`src/types/`**: los `.d.ts` los baja el API (`deno task controllers:tipos`); no se editan.
- **`agents/specs/iswc/kit/`**: es la copia de la skill del kit, la refresca `deno task kit:skill`.
- **El cooldown**: no se desactiva (`TEST_COOLDOWN=0` y `--sin-cooldown` son solo de diagnóstico).
