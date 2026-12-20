// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * refrescar-kit-skill.mjs — la COPIA de la skill del kit (`agents/specs/iswc/kit/`) al pin de la app.
 *
 *   deno task kit:skill
 *
 * La skill del kit (el catálogo de componentes) es DOCUMENTACION del kit: no se consume en runtime, asi que
 * se copia al pin (como estaba) en vez de consumirse por CDN. Lo que se consume en runtime (las herramientas
 * del kit: pruebas, cooldown, sync) va por CDN con pin, con los alias del `deno.json` (`@iswc/*`): el repo NO
 * tiene carpeta `vendor` (ver `AGENTS.md`).
 *
 * La copia lleva cabecera «No editar» y se refresca desde el CDN del pin; nunca desde un checkout local.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const REPO = 'Jeff-Aporta/is-webcomponents';
const pin = (await Deno.readTextFile(join(ROOT, 'src', 'js', 'iswc.ts'))).match(/@([0-9a-f]{40})\//)?.[1];
if (!pin) {
  console.error('kit:skill: src/js/iswc.ts no declara un pin de 40 hex');
  Deno.exit(2);
}

/** Ficheros de la skill del kit que se copian (los que el kit publica en `agents/skills/iswc-base/`). */
const SKILL_KIT = [
  'SKILL.md',
  'catalog.md',
  'reference.md',
  'PROMPT.md',
  'tools/build.md',
  'tools/local.md',
  'tools/migrate.md',
  'tools/runtime.md',
];

/** La skill vive en `agents/skills/` desde la migracion; los pines OLD la sirven en `skills/`. */
const BASES = ['agents/skills', 'skills'];
const baseSkills = await (async () => {
  for (const base of BASES) {
    const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${pin}/${base}/iswc-base/SKILL.md`, { method: 'HEAD' });
    if (r.ok) {
      await r.body?.cancel();
      return base;
    }
    await r.body?.cancel();
  }
  return null;
})();
if (!baseSkills) {
  console.error(`kit:skill: la skill del kit no responde en ${BASES.map((b) => `${REPO}@${pin}/${b}/iswc-base`).join(' ni en ')}`);
  Deno.exit(2);
}

/** Los enlaces `main` del texto se fijan al SHA (nunca una ref mutable). */
const fijar = (md) => md
  .replaceAll('Jeff-Aporta/is-webcomponents', REPO)
  .replace(new RegExp(`(github\\.com/${REPO}/(?:blob|tree))/main/`, 'g'), `$1/${pin}/`)
  .replace(new RegExp(`(raw\\.githubusercontent\\.com/${REPO})/main/`, 'g'), `$1/${pin}/`)
  .replace(/\]\(\.\.\/((?!catalog\.md|reference\.md|SKILL\.md|PROMPT\.md)[a-z0-9-]+\/[^)]*)\)/g, `](https://raw.githubusercontent.com/${REPO}/${pin}/${baseSkills}/$1)`);

let escritos = 0;
for (const rel of SKILL_KIT) {
  const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${pin}/${baseSkills}/iswc-base/${rel}`);
  if (!r.ok) {
    console.warn(`kit:skill: sin ${baseSkills}/iswc-base/${rel} en ${pin.slice(0, 12)} (${r.status})`);
    continue;
  }
  const destino = join(ROOT, 'agents', 'specs', 'iswc', 'kit', rel);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, `<!-- Copia de ${baseSkills}/iswc-base/${rel} del kit ${REPO}@${pin}. No editar: se refresca con \`deno task kit:skill\`. -->\n${fijar(await r.text())}`);
  escritos += 1;
}
console.log(`kit:skill: ${escritos} ficheros <- is-webcomponents@${pin.slice(0, 12)}`);
