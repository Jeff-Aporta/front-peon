// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los CONTRATOS de la app (el nivel de `src/js/`).
 *
 * Los tipos viven aquí (y solo aquí): la lógica importa el tipo (`import type { … } from "./schemas.js"`), nunca lo
 * declara. Los de cada módulo están en su `schemas.ts` (los de `core/`, los de los componentes, los de `consts/`).
 */
import type { APP_TAGS, VIEW_TAGS } from './kit-tags.ts';

/** Un tag de la app (transversal o de vista): `peon-acceso`, `peon-inicio`… */
export type AppTag = (typeof APP_TAGS)[number] | (typeof VIEW_TAGS)[keyof typeof VIEW_TAGS][number];

/** El nombre de una vista de la app (la clave de `VIEW_TAGS`). */
export type VistaTag = keyof typeof VIEW_TAGS;
