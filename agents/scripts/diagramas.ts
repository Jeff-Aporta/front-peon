/**
 * `agents/scripts/diagramas.ts` — el mapa de vistas del front, en **SVG y PNG**.
 *
 * Las vistas salen del codigo (las carpetas de `view/`): el diagrama lo pinta el plugin de
 * diagramas del kit (`iswd-*`) con Playwright en headless, a traves de la herramienta de DER
 * (`tools/diagramas.ts`, por CDN con pin SHA).
 *
 * ```bash
 * deno task diagramas
 * ISWC_KIT=<ruta del kit> ISWC_PLUGIN=<ruta del plugin de diagramas> deno task diagramas
 * ```
 *
 * Lo que sale: `docs/999-Adjuntos/diagramas/fuentes/vistas-front-peon.json` (la fuente),
 * `vistas-front-peon.svg` y `vistas-front-peon.png` (los adjuntos que enlaza la hoja).
 *
 * El import va por el alias `@Jeff-Aporta/DER-diagramas/` (no por `@Jeff-Aporta/DER/`): el detector de
 * vendor del front prohibe importar DER directamente, y el front no usa el contrato (eso lo sirve el API).
 */
import { escribirFuentes, fuenteDe, renderizar } from "@Jeff-Aporta/DER-diagramas/tools/diagramas.ts";
import { existsSync, readFileSync, readdirSync } from "node:fs";

/** La carpeta de los adjuntos (las fuentes y los pintados). */
const CARPETA = "docs/999-Adjuntos/diagramas";

/** La carpeta de las vistas del front (una por pantalla). */
const VISTAS = "view";

/** Un nodo del diagrama (una vista). */
type Nodo = { id: string; label: string; shape?: string; desc?: string };

/** El nombre de una vista, en bonito ("chat-demo" → "Chat demo"). */
function titulo(vista: string): string {
  return vista.split(/[-_]/).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");
}

/** La primera linea del README de la vista (lo que dice de si misma). */
function descripcion(vista: string): string | undefined {
  const archivo = `${VISTAS}/${vista}/README.md`;
  if (!existsSync(archivo)) return undefined;
  const primera = readFileSync(archivo, "utf8").split("\n").find((l) => l.trim() && !l.startsWith("#"));
  return primera?.trim();
}

const vistas = readdirSync(VISTAS, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
const nodes: Nodo[] = [{ id: "inicio", label: "Inicio", shape: "stadium" }];
for (const vista of vistas) {
  const nodo: Nodo = { id: vista, label: titulo(vista) };
  const desc = descripcion(vista);
  if (desc) nodo.desc = desc;
  nodes.push(nodo);
}
const edges = vistas.map((vista) => ({ from: "inicio", to: vista }));
const payload = { flowchart: { title: "front-peon · mapa de vistas", direction: "LR", nodes, edges } };
const fuentes = [fuenteDe("vistas-front-peon", payload, { tag: "iswd-flowchart", script: "js/components/iswd/vistas/iswd-flowchart.min.mjs", module: "front-peon" })];
escribirFuentes(`${CARPETA}/fuentes`, fuentes);
const resultado = await renderizar({ carpeta: `${CARPETA}/fuentes`, salida: CARPETA });
console.log(`Diagramas: ${resultado.renderizados.length} pintados · ${resultado.sinCambios.length} sin cambios · ${resultado.fallidos.length} fallidos (SVG y PNG en ${CARPETA}/).`);
for (const fallo of resultado.fallidos) console.error(`  FALLO ${fallo.slug}: ${fallo.motivo}`);
Deno.exit(resultado.fallidos.length ? 1 : 0);
