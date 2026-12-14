// @vendor is-webcomponents@98749424976db2982553b4ffde37e7f9519c5d9b dist/cdn/vendor-distributions/shared/tools/pin-update.mjs
// No editar: se cambia en el kit y se descarga con `deno task vendor:iswc`.
// @vendor 2026-10-13T21:34:50.004Z Jeff-Aporta/is-webcomponents@main src/vendor-distributions/shared/tools/pin-update.mjs
// @doc https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@main/agents/skills/iswc-foundation/references/06-pines-y-vendor.md
// pin-update.mjs — Protocolo de actualización y verificación de pines CDN, del lado del CONSUMIDOR.
//
// Regla (WT-2026-10-07, Jeff): el kit NO escribe en los consumidores. Cada consumidor
// vendoriza este script (dist/cdn/vendor-distributions/shared/tools/pin-update.mjs) y actualiza sus propios pines.
// Todo lo externo apunta a un SHA de 40 hex ya publicado (jsDelivr / raw.githack):
// nunca @main, @master, @latest, SHA corto ni GitHub Pages (siempre sirve la última versión). Excepción: los
// scripts ONLINE del kit (vendor.ts, pin-update.mjs, download-iconify.ts, render-lote.ts) se corren desde raw@main
// con --reload: esa URL no se cuenta como mutable (ver ONLINE).
//
// Transversal (Node y Deno): solo `node:fs`/`node:path`/`node:process`/`node:child_process` y fetch.
// Exporta sus funciones (`inventario`, `ultimoSha`, `ultimoPublicado`, `publicado`, `verificarLocal`,
// `actualizarPines`, `aMinMjs`, `vendorizarDeps`, `avisoVendorLegado`, `mensajeNoPublicado`, `protocolo`) y solo corre la CLI cuando se ejecuta directamente: `vendor.ts` lo lanza
// al terminar de vendorizar (protocolo de pines del vendor/update).
//
// USO (desde la raíz del consumidor)
//   pin-update.mjs                                   inventario: pines por SHA + refs mutables (exit 1 si hay)
//   pin-update.mjs --nuevo=<sha40>                   reemplaza TODOS los pines por <sha40>
//   pin-update.mjs --nuevo=ultimo [--local=<ruta>]   PROTOCOLO: HEAD de la rama en GitHub → se busca en el checkout
//                                                    local (si está accesible; si no, se dice y se sigue) → último
//                                                    commit PUBLICADO en jsDelivr (retrocede hasta 30) → se fija en todo
//   pin-update.mjs --nuevo=<sha40> --viejo=<sha40>   reemplaza solo esa cadena exacta
//   --repo=Owner/nombre        paquete gh (default Jeff-Aporta/is-webcomponents)
//   --rama=main                rama que se sigue para `ultimo`
//   --local=<ruta>             checkout local del kit (solo informativo: nunca falla por él)
//   --raices=a,b,c             rutas a barrer (default: front típico, ver RAICES)
//   --saltar=a,b               carpetas a ignorar (default node_modules,vendor,dist,.tmp-scss,.git)
//   --verificar=<ruta>         archivo que debe existir en el pin (default dist/cdn/core/loader.min.mjs)
//   --sin-deps                 no vendoriza `dist/cdn/deps.json` del SHA nuevo en `src/vendor/iswc-base/deps.json`
//   --dry-run                  muestra qué cambiaría, sin escribir
//
// Alias del kit: la entrada `"@jeff-aporta/iswc-base/": "…"` de `deno.json` y del `<script type="importmap">` de cada
// HTML se fija a la forma canónica `https://cdn.jsdelivr.net/gh/<repo>@<sha>/dist/cdn/` (aunque viniera por rama, por
// raw o con otro nombre del repo). Si apunta a otra cosa (una carpeta local), no se toca.
//
// Extensión (plan D2, F3): al re-pinear, `<ruta>.min.js` → `<ruta>.min.mjs` dentro de las URL del kit (jsDelivr,
// githack y Pages bajo `dist/cdn/`, y el alias `@jeff-aporta/iswc-base/`) solo para módulos del kit: `core/`, `lib/` y
// `<categoría>/<tag>`. Nunca terceros, `*.classic.js`, `*.preview.min.js` ni `vendor-distributions/`, `agents/skills/`, `build/`.
//
// Rutas runtime: las rutas `*.min.js` del kit armadas en código (`new URL('preview/x.min.js', L.selfBase)`) no son URL
// estáticas y no se reescriben; la salida las AVISA como `archivo:línea` (sugiere `.min.mjs`). No cambian el código de salida.
//
// deps.json (F4): con `--nuevo`, si el consumidor tiene `src/vendor/iswc-base/`, se baja `dist/cdn/deps.json` del SHA
// nuevo ahí (su build emite los `<link rel="modulepreload">` sin red). `--sin-deps` lo apaga. La carpeta con el
// nombre histórico (`src/vendor/iswc-root/`) se avisa y se propone renombrar; nunca se renombra sola.
//
// Salida: 0 ok · 1 heterogéneo o refs mutables (o deps.json no se pudo vendorizar) · 2 uso inválido ·
//         3 pin no publicado (nada se tocó; si el SHA es anterior a F3 se dice) · 4 sin red (no se pudo resolver
//         `ultimo`; nada se tocó).
//
// Perfil: shared. Vendor: NO se vendoriza: `vendor.ts` lo llama como función (inlineado en su bundle); a mano, el bundle `deno run -A --reload=https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/ https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/main/dist/cdn/vendor-distributions/shared/tools/pin-update.mjs`. Sin imports relativos.
// Skill: agents/skills/iswc-foundation/references/06-pines-y-vendor.md
// Doc: https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@main/agents/skills/iswc-foundation/references/06-pines-y-vendor.md
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

// Repo por defecto de `--repo`: mismo valor que `REPO_GITHUB` (src/core/cdn-ref.ts). Es el nombre REAL del repo en
// GitHub hoy; cambiará a `Jeff-Aporta/iswc-base` cuando se renombre, coordinado con las apps.
const REPO_GITHUB = 'Jeff-Aporta/is-webcomponents';
// Nombres del mismo repo. El canónico del kit es `iswc-base`; `is-webcomponents` es el real en GitHub hasta el rename e
// `iswc-root` es histórico (nunca existió: jsDelivr da 404). Se inventarían como pines del repo y, al pinear, se
// reescriben al nombre de `--repo`: hoy un `iswc-base@x` o `iswc-root@x` se corrige a `is-webcomponents@y`.
// Cuándo invertir: el día que el repo de GitHub se llame `iswc-base`, `REPO_GITHUB` pasa a `Jeff-Aporta/iswc-base` y
// el mapa sigue igual (cada nombre tiene a los otros dos como alias).
const NOMBRES_REPO = ['iswc-base', 'is-webcomponents', 'iswc-root'];
const ALIAS = Object.fromEntries(NOMBRES_REPO.map((n) => [n, NOMBRES_REPO.filter((o) => o !== n)]));
const RAICES_DEFAULT = ['index.html', 'sw.js', 'staticwebapp.config.json', 'manifest.json', 'deno.json', 'src', 'view', 'demo', 'public'];
/** Clave del alias del kit en `deno.json` y en los import maps (con barra final). */
export const ALIAS_KIT = '@jeff-aporta/iswc-base/';
const SALTAR_DEFAULT = ['node_modules', 'vendor', 'dist', '.tmp-scss', '.git'];
/** Carpeta vendor del kit en el consumidor (F1b) y la de nombre histórico que se avisa. */
export const VENDOR_KIT = 'src/vendor/iswc-base';
// El nombre histórico sale de la lista de alias (último de `NOMBRES_REPO`): así no viaja como literal suelto en los
// bundles online que inlinean este módulo (guardián `nomenclatura` N4).
export const VENDOR_LEGADO = `src/vendor/${NOMBRES_REPO[NOMBRES_REPO.length - 1]}`;
/** Carpetas de `dist/cdn/` que no son módulos del kit (copias para vendorizar, skills, build). */
const NO_MODULOS = '(?:vendor-distributions|skills|build)\\/';
const EXT = /\.(html|ts|js|mjs|json|css|scss|md)$/;
// Scripts ONLINE del kit (Jeff, 2026-10-13): CLI que los consumidores corren desde `@main` con `--reload` y que
// nadie importa con tipos. Su URL por rama NO es una ref mutable prohibida (es la forma canónica).
export const ONLINE = /raw\.githubusercontent\.com\/[^/\s]+\/[^/\s]+\/main\/(?:dist\/cdn\/)?(?:vendor-distributions\/(?:shared\/tools\/(?:vendor|pin-update)|client\/tools\/(?:download-iconify|render-lote))\.(?:ts|mjs)|skills\/[^/\s]+\/tools\/[^/\s]+\.(?:ts|mjs))\b|--reload=https:\/\/raw\.githubusercontent\.com\/[^/\s]+\/[^/\s]+\/(?![\w-])/;
// Cabecera `@vendor <ISO> <repo>@main <desde>` que el vendor escribe en lo vendorizado: dice de dónde se actualiza el
// archivo, no carga nada en tiempo de ejecución; no es una ref mutable (Jeff, 2026-10-13). Todos los envoltorios que
// escribe `vendor.ts` (`conCabecera`): `// …` (ts/js), `<!-- … -->` (md/html), `/* … */` (css) y `"$vendor": "…"` (json).
export const CABECERA_VENDOR = /^\s*(?:(?:\/\/|<!--|#|\/?\*)\s*@vendor\s|"\$vendor"\s*:)/;
export const SHA = /^[0-9a-f]{40}$/;
/** `GITHUB_TOKEN` (opcional) sube la cuota de la API de 60/h a 5000/h. */
const auth = () => (process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {});
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const log = (m) => console.log(`[pin] ${m}`);

/** Opciones normalizadas (de la CLI o de quien importa). */
export function opciones(o = {}) {
  const repo = String(o.repo || REPO_GITHUB);
  const nombre = repo.split('/')[1];
  const lista = (v, def) => (v ? (Array.isArray(v) ? v : String(v).split(',')).map((s) => s.trim()).filter(Boolean) : def);
  return {
    root: o.root ? String(o.root) : process.cwd(),
    repo,
    owner: repo.split('/')[0],
    nombre,
    nombres: [nombre, ...lista(o.alias, ALIAS[nombre] ?? [])],
    rama: String(o.rama || 'main'),
    verificar: String(o.verificar || 'dist/cdn/core/loader.min.mjs'),
    raices: lista(o.raices, RAICES_DEFAULT),
    saltar: new Set(lista(o.saltar, SALTAR_DEFAULT)),
    local: o.local ? String(o.local) : '',
    dryRun: !!o['dry-run'] || !!o.dryRun,
    sinDeps: !!o['sin-deps'] || !!o.sinDeps,
  };
}

function archivos(op) {
  const out = [];
  const walk = (p) => {
    for (const e of readdirSync(p, { withFileTypes: true })) {
      const q = join(p, e.name);
      if (e.isDirectory()) { if (!op.saltar.has(e.name)) walk(q); } else if (EXT.test(e.name)) out.push(q);
    }
  };
  for (const r of op.raices) {
    const p = join(op.root, r);
    if (!existsSync(p)) continue;
    if (EXT.test(r)) out.push(p); else walk(p);
  }
  return out;
}

function regexes(op) {
  const reNombres = `(?:${op.nombres.map(esc).join('|')})`;
  return {
    reNombres,
    rePin: new RegExp(`(${reNombres})@([0-9a-zA-Z._-]+)`, 'g'),
    // Forma raw por SHA (`raw.githubusercontent.com/<owner>/<repo>/<sha40>/…`): tan inmutable como `@sha`.
    // La usan los imports de `deno.json` (jsDelivr rechaza archivos nuevos de repos > 50 MB).
    reRaw: new RegExp(`(${esc(op.owner)}\\/)(${reNombres})\\/([0-9a-f]{40})\\/`, 'g'),
    reMutable: new RegExp([
      `${reNombres}@(main|master|latest|[0-9a-f]{7,39}\\b)`, // rama, latest o SHA corto
      `${esc(op.owner)}\\/${reNombres}\\/(main|master)\\/`, // raw.githack / githubusercontent por rama
      // GitHub Pages DEL KIT (sirve siempre la última versión). El sitio propio de la app (`iswc.host`) no es un pin.
      `[a-z0-9-]+\\.github\\.io\\/${reNombres}(?![\\w-])`,
    ].join('|'), 'i'),
    // Módulo del kit con la extensión anterior a F3: prefijo (URL del kit hasta `dist/cdn/`, o el alias) + ruta con
    // carpeta (`core/`, `lib/`, `<cat>/`) + nombre sin puntos + `.min.js` final: `x.classic.js` y `x.preview.min.js`
    // no casan (el nombre lleva punto).
    reMinJs: new RegExp(
      `((?:cdn\\.jsdelivr\\.net\\/gh\\/${esc(op.owner)}\\/${reNombres}@[0-9a-zA-Z._-]+|raw\\.githack\\.com\\/${esc(op.owner)}\\/${reNombres}\\/[0-9a-zA-Z._-]+|[a-z0-9-]+\\.github\\.io\\/${reNombres})\\/dist\\/cdn\\/|${esc(ALIAS_KIT)})` +
        `((?!${NO_MODULOS})[a-z0-9_-]+\\/(?:[\\w-]+\\/)*[\\w-]+)\\.min\\.js(?![\\w.])`,
      'gi',
    ),
  };
}

/** Reescribe `.min.js` → `.min.mjs` en las URL de módulos del kit. Devuelve el texto y cuántos cambió. */
export function aMinMjs(texto, op = opciones()) {
  const { reMinJs } = regexes(op);
  let n = 0;
  const salida = texto.replace(reMinJs, (_m, pre, ruta) => { n += 1; return `${pre}${ruta}.min.mjs`; });
  return { salida, n };
}

/** Pines por SHA (sha → archivos), refs mutables (`archivo:línea: texto`) y archivos con el nombre anterior del repo. */
export function inventario(op = opciones()) {
  const { rePin, reRaw, reMutable } = regexes(op);
  const rel = (f) => relative(op.root, f).replace(/\\/g, '/');
  const pines = new Map();
  const mutables = [];
  const legados = new Set();
  for (const f of archivos(op)) {
    const t = readFileSync(f, 'utf8');
    for (const m of t.matchAll(rePin)) {
      if (!SHA.test(m[2])) continue;
      pines.set(m[2], (pines.get(m[2]) ?? new Set()).add(rel(f)));
      if (m[1] !== op.nombre) legados.add(rel(f));
    }
    for (const m of t.matchAll(reRaw)) {
      pines.set(m[3], (pines.get(m[3]) ?? new Set()).add(rel(f)));
      if (m[2] !== op.nombre) legados.add(rel(f));
    }
    t.split('\n').forEach((l, i) => { if (reMutable.test(l) && !ONLINE.test(l) && !CABECERA_VENDOR.test(l)) mutables.push(`${rel(f)}:${i + 1}: ${l.trim().slice(0, 140)}`); });
  }
  return { pines, mutables, legados };
}

/** Literal de cadena (comilla simple, doble o backtick) que termina en `.min.js`. */
const LITERAL_MIN_JS = /(['"`])[^'"`\n]*\.min\.js\1/;
/** Base del kit en runtime: lo que un consumidor usa para construir rutas sin URL estática. */
const BASE_RUNTIME = /\b(?:selfBase|cdnUrl|baseUrl)\b|\bL\.host\b|\biswcLoader\.host\b/;

/**
 * Rutas `*.min.js` del kit construidas en runtime (`new URL('preview/x.min.js', L.selfBase)`): no son URL estáticas,
 * así que `aMinMjs` no las reescribe y dan 404 en un SHA posterior a F3. Solo se AVISAN (`archivo:línea: texto`),
 * nunca se reescriben. Una línea cuya URL estática `aMinMjs` ya corrige no cuenta.
 */
export function rutasRuntimeMinJs(op = opciones()) {
  const rel = (f) => relative(op.root, f).replace(/\\/g, '/');
  const avisos = [];
  for (const f of archivos(op)) {
    readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
      if (!LITERAL_MIN_JS.test(l) || !BASE_RUNTIME.test(l) || CABECERA_VENDOR.test(l)) return;
      if (aMinMjs(l, op).n) return;
      avisos.push(`${rel(f)}:${i + 1}: ${l.trim().slice(0, 140)}`);
    });
  }
  return avisos;
}

/** Texto del aviso de rutas runtime (vacío si no hay). */
export function avisoRutasRuntime(avisos) {
  if (!avisos.length) return '';
  return `AVISO: rutas .min.js del kit construidas en runtime (dan 404 en un SHA nuevo; cámbialas a .min.mjs a mano, no se reescriben):\n  ${avisos.join('\n  ')}`;
}

/** Estado HTTP de `ruta` en jsDelivr para ese SHA (0 sin red). */
async function estado(sha, ruta, op) {
  const u = `https://cdn.jsdelivr.net/gh/${op.repo}@${sha}/${ruta}`;
  const r = await fetch(u, { method: 'HEAD', signal: AbortSignal.timeout(20_000) }).catch(() => null);
  log(`verificación ${u} → ${r?.status ?? 'sin red'}`);
  return r?.status ?? 0;
}

/** `true` si `verificar` responde en jsDelivr para ese SHA. */
export async function publicado(sha, op = opciones()) {
  const s = await estado(sha, op.verificar, op);
  return s > 0 && s < 400;
}

/**
 * Mensaje de «no publicado». `anteriorF3`: el `.min.mjs` da 404 pero su `.min.js` sí responde, es decir, el SHA es
 * anterior a F3 (los módulos del kit se publicaban como `.min.js`): ese pin no sirve al bootstrap nuevo.
 */
export function mensajeNoPublicado(sha, op = opciones(), anteriorF3 = false) {
  if (anteriorF3) {
    return `[pin] ${op.repo}@${sha} es anterior a F3: publica \`${op.verificar.replace(/\.min\.mjs$/, '.min.js')}\` pero no \`${op.verificar}\` (404). Pinea un SHA posterior (\`--nuevo=ultimo\`). Nada se tocó.`;
  }
  return `[pin] ${op.repo}@${sha} no responde en jsDelivr (${op.verificar}): publícalo antes de pinear. Nada se tocó.`;
}

/** `true` si el SHA publica la variante `.min.js` del archivo de verificación pero no el `.min.mjs` (pre-F3). */
async function esAnteriorF3(sha, op) {
  if (!/\.min\.mjs$/.test(op.verificar)) return false;
  const s = await estado(sha, op.verificar.replace(/\.min\.mjs$/, '.min.js'), op);
  return s > 0 && s < 400;
}

/** Aviso si el consumidor aún tiene la carpeta vendor con el nombre histórico (no se renombra sola). */
export function avisoVendorLegado(op = opciones()) {
  if (!existsSync(join(op.root, VENDOR_LEGADO))) return '';
  const destino = existsSync(join(op.root, VENDOR_KIT)) ? ` (ya existe ${VENDOR_KIT}: fusiona a mano)` : '';
  return `ALERTA: ${VENDOR_LEGADO}/ usa el nombre histórico del kit; renómbrala a ${VENDOR_KIT}/ con \`git mv ${VENDOR_LEGADO} ${VENDOR_KIT}\`${destino} y corre el codemod de nomenclatura del kit con --raiz=. (no se renombra sola)`;
}

/**
 * Baja el grafo del kit del SHA a `src/vendor/iswc-base/deps.json` si el consumidor tiene esa carpeta, siempre con la
 * forma completa `{ sha, tags, core, v }` (la que leen los builds de las apps). Desde F7 `dist/cdn/deps.json` es solo un
 * índice (`categorias`: tag → categoría) y el cierre va en `dist/cdn/deps/<cat>.json`: se bajan las partes y se unen.
 * Un SHA anterior a F7 trae `tags` en el propio `deps.json` y se copia tal cual. `sha` del grafo es el SHA BASE del
 * build (el commit anterior al que lo publica): informativo, no se compara con el pin.
 * `{ estado: 'escrito' | 'sin-carpeta' | 'omitido' | 'error', ruta, motivo }`. `traer` es `fetch` (inyectable).
 */
export async function vendorizarDeps(sha, op = opciones(), traer = fetch) {
  const ruta = `${VENDOR_KIT}/deps.json`;
  if (op.sinDeps) return { estado: 'omitido', ruta, motivo: '--sin-deps' };
  if (!existsSync(join(op.root, VENDOR_KIT))) return { estado: 'sin-carpeta', ruta, motivo: `sin ${VENDOR_KIT}/` };
  const base = `https://cdn.jsdelivr.net/gh/${op.repo}@${sha}/dist/cdn/`;
  const bajar = async (rel) => {
    const r = await traer(`${base}${rel}`, { signal: AbortSignal.timeout(20_000) }).catch(() => null);
    if (!r?.ok) return { error: `${base}${rel} → ${r?.status ?? 'sin red'}` };
    try { return { json: JSON.parse(await r.text()) }; } catch { return { error: `${base}${rel} no es JSON` }; }
  };
  const indice = await bajar('deps.json');
  if (indice.error) return { estado: 'error', ruta, motivo: indice.error };
  let json = indice.json;
  if (json && typeof json === 'object' && json.categorias && typeof json.categorias === 'object') {
    const unido = { sha: json.sha, tags: {}, core: {}, v: {} };
    for (const cat of [...new Set([...Object.values(json.categorias), 'core'])].sort()) {
      const parte = await bajar(`deps/${cat}.json`);
      if (parte.error) return { estado: 'error', ruta, motivo: parte.error };
      Object.assign(unido.tags, parte.json.tags ?? {});
      Object.assign(unido.core, parte.json.core ?? {});
      Object.assign(unido.v, parte.json.v ?? {});
    }
    json = unido;
  }
  if (!json || typeof json !== 'object' || typeof json.tags !== 'object' || json.tags === null) {
    return { estado: 'error', ruta, motivo: `${base}deps.json no es un deps.json (falta \`tags\` o \`categorias\`)` };
  }
  if (!op.dryRun) writeFileSync(join(op.root, ruta), `${JSON.stringify(json)}\n`);
  return { estado: 'escrito', ruta, motivo: `${Object.keys(json.tags).length} tags ← ${op.repo}@${sha.slice(0, 12)}` };
}

/** SHA del HEAD de la rama en GitHub, o `''` sin red. */
export async function ultimoSha(op = opciones()) {
  const u = `https://api.github.com/repos/${op.repo}/commits/${op.rama}`;
  const r = await fetch(u, { headers: { Accept: 'application/vnd.github.sha', 'User-Agent': 'iswc-pin', ...auth() }, signal: AbortSignal.timeout(20_000) }).catch(() => null);
  let t = r?.ok ? (await r.text()).trim() : '';
  if (!SHA.test(t)) {
    // Sin API (cuota 60/h sin token): jsDelivr resuelve la rama a su sha.
    const j = await fetch(`https://data.jsdelivr.com/v1/package/resolve/gh/${op.repo}@${op.rama}`, { signal: AbortSignal.timeout(20_000) }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    t = SHA.test(String(j?.version ?? '')) ? String(j.version) : '';
    if (t) log(`HEAD de ${op.repo}@${op.rama} → ${t} (resuelto por jsDelivr; API de GitHub ${r?.status ?? 'sin red'})`);
  }
  if (!t) log(`HEAD de ${op.repo}@${op.rama} → sin respuesta (${r?.status ?? 'red'})`);
  else if (r?.ok) log(`HEAD de ${op.repo}@${op.rama} → ${t}`);
  return SHA.test(t) ? t : '';
}

/** Últimos SHA de la rama (el HEAD primero), o `[]` sin red. */
export async function ultimosShas(op = opciones(), n = 30) {
  const u = `https://api.github.com/repos/${op.repo}/commits?sha=${encodeURIComponent(op.rama)}&per_page=${n}`;
  const r = await fetch(u, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'iswc-pin', ...auth() }, signal: AbortSignal.timeout(20_000) }).catch(() => null);
  if (!r?.ok) return [];
  const lista = await r.json().catch(() => []);
  return Array.isArray(lista) ? lista.map((c) => String(c?.sha ?? '')).filter((s) => SHA.test(s)) : [];
}

/**
 * Último SHA PUBLICADO de la rama: el HEAD si jsDelivr ya lo sirve; si no, retrocede commit a commit.
 * `{ sha, head }` (`sha` vacío si ninguno está publicado; `head` vacío sin red).
 */
export async function ultimoPublicado(op = opciones()) {
  const head = await ultimoSha(op);
  if (!head) return { sha: '', head: '' };
  if (await publicado(head, op)) return { sha: head, head };
  log(`el HEAD ${head.slice(0, 12)} aún no está en jsDelivr: se busca el último publicado`);
  for (const sha of (await ultimosShas(op)).filter((s) => s !== head)) if (await publicado(sha, op)) return { sha, head };
  return { sha: '', head };
}

/**
 * Qué sabe el checkout local del SHA remoto. NUNCA falla: si la ruta no existe, no es un repo git o no se
 * puede leer, `accesible: false` con el motivo (ruta no accesible o mal configurada) y se sigue sin él.
 */
export function verificarLocal(local, sha = '') {
  if (!local) return { accesible: false, motivo: 'sin --local', head: '', tieneSha: null };
  if (!existsSync(local)) return { accesible: false, motivo: `no existe ${local} (ruta no accesible o mal configurada)`, head: '', tieneSha: null };
  const git = (...a) => execFileSync('git', ['-C', local, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  let head = '';
  try { head = git('rev-parse', 'HEAD'); } catch { return { accesible: false, motivo: `${local} no es un repo git accesible`, head: '', tieneSha: null }; }
  let tieneSha = null;
  if (sha) { try { git('cat-file', '-e', `${sha}^{commit}`); tieneSha = true; } catch { tieneSha = false; } }
  return { accesible: true, motivo: 'ok', head, tieneSha };
}

/** URL canónica del alias del kit para un SHA: la carpeta `dist/cdn/` publicada en jsDelivr. */
export const urlAlias = (sha, op = opciones()) => `https://cdn.jsdelivr.net/gh/${op.repo}@${sha}/dist/cdn/`;

/**
 * Entrada del alias del kit (`"@jeff-aporta/iswc-base/": "…"`) en un JSON o en el import map de un HTML → forma
 * canónica con `nuevo`. Solo si el valor es una URL de este repo (cualquier nombre); una ruta local se respeta.
 */
function fijarAlias(texto, nuevo, op, reNombres) {
  const reEntrada = new RegExp(`("${esc(ALIAS_KIT)}"\\s*:\\s*")([^"]*)(")`, 'g');
  const deEsteRepo = new RegExp(`${esc(op.owner)}\\/${reNombres}[@/]`);
  let n = 0;
  const salida = texto.replace(reEntrada, (m, pre, url, post) => {
    if (!deEsteRepo.test(url)) return m;
    const canonica = urlAlias(nuevo, op);
    if (url === canonica) return m;
    n += 1;
    return `${pre}${canonica}${post}`;
  });
  return { salida, n };
}

/** Reescribe los pines de `viejos` (o todos los que no sean `nuevo`) a `nuevo`. Devuelve reemplazos y archivos tocados. */
export function actualizarPines(nuevo, op = opciones(), viejos = null) {
  const { reNombres } = regexes(op);
  const rel = (f) => relative(op.root, f).replace(/\\/g, '/');
  const { pines } = inventario(op);
  const lista = viejos ?? [...pines.keys()].filter((s) => s !== nuevo);
  const shas = [...lista, nuevo].map(esc).join('|');
  // El nuevo SHA también entra: un pin ya al día pero con el nombre anterior del repo se renombra.
  const reViejo = new RegExp(`${reNombres}@(${shas})`, 'g');
  const reViejoRaw = new RegExp(`(${esc(op.owner)}\\/)${reNombres}\\/(?:${shas})\\/`, 'g');
  let n = 0;
  const tocados = [];
  for (const f of archivos(op)) {
    const t = readFileSync(f, 'utf8');
    const conAlias = fijarAlias(t, nuevo, op, reNombres);
    const conMjs = aMinMjs(conAlias.salida, op);
    n += conAlias.n + conMjs.n;
    const next = conMjs.salida
      .replace(reViejo, (m) => { const r = `${op.nombre}@${nuevo}`; if (m !== r) n += 1; return r; })
      .replace(reViejoRaw, (m, pre) => { const r = `${pre}${op.nombre}/${nuevo}/`; if (m !== r) n += 1; return r; });
    if (next === t) continue;
    tocados.push(rel(f));
    if (!op.dryRun) writeFileSync(f, next);
  }
  return { viejos: lista, n, tocados };
}

/**
 * Protocolo completo (`--nuevo=<sha40|ultimo>`): resuelve el SHA, informa del checkout local, verifica
 * que esté publicado y reescribe los pines. Devuelve el código de salida documentado arriba.
 */
export async function protocolo(nuevoPedido, op = opciones(), viejo = '') {
  let nuevo = String(nuevoPedido).toLowerCase();
  let head = nuevo;
  if (nuevo === 'ultimo') {
    const u = await ultimoPublicado(op);
    head = u.head;
    if (!u.head) { console.error(`[pin] sin red: no se pudo resolver el HEAD de ${op.repo}@${op.rama}. Nada se tocó.`); return 4; }
    if (!u.sha) { console.error(`[pin] ningún commit reciente de ${op.repo}@${op.rama} responde en jsDelivr (${op.verificar}). Nada se tocó.`); return 3; }
    nuevo = u.sha;
  }
  if (!SHA.test(nuevo)) {
    console.error(`[pin] --nuevo debe ser un SHA de 40 hex o "ultimo" (no rama, tag ni SHA corto): "${nuevoPedido}"`);
    return 2;
  }
  if (viejo && !SHA.test(String(viejo))) {
    console.error(`[pin] --viejo debe ser la cadena exacta de 40 hex: "${viejo}"`);
    return 2;
  }
  // Checkout local: solo información (¿tiene el SHA? ¿va por delante?). Nunca falla por él.
  if (op.local) {
    const l = verificarLocal(op.local, head);
    if (!l.accesible) log(`checkout local omitido: ${l.motivo}`);
    else {
      log(`checkout local ${op.local}: HEAD ${l.head.slice(0, 12)}${l.head === head ? ' = remoto' : ` ≠ remoto ${head.slice(0, 12)}`}${l.tieneSha === false ? ' (no tiene el SHA remoto: ¿pull pendiente?)' : l.tieneSha ? ' (tiene el SHA remoto)' : ''}`);
      if (l.head !== head && l.tieneSha) log('el checkout local va por delante del remoto: ¿push pendiente? Los pines siguen al último publicado');
    }
  }
  if (nuevoPedido !== 'ultimo' && !(await publicado(nuevo, op))) {
    console.error(mensajeNoPublicado(nuevo, op, await esAnteriorF3(nuevo, op)));
    return 3;
  }
  const legado = avisoVendorLegado(op);
  if (legado) log(legado);
  const r = actualizarPines(nuevo, op, viejo ? [String(viejo)] : null);
  log(`${r.viejos.map((s) => s.slice(0, 12)).join(', ') || '(ya homogéneo)'} → ${nuevo.slice(0, 12)} · ${r.n} reemplazos en ${r.tocados.length} archivos${op.dryRun ? ' (dry-run)' : ''}`);
  for (const f of r.tocados) log(`  ${f}`);
  let code = 0;
  const deps = await vendorizarDeps(nuevo, op);
  if (deps.estado === 'escrito') log(`${deps.ruta}: ${deps.motivo}${op.dryRun ? ' (dry-run)' : ''}`);
  else if (deps.estado === 'error') { log(`ALERTA: ${deps.ruta} no se pudo vendorizar: ${deps.motivo}`); code = 1; }
  else if (!legado) log(`deps.json no se vendoriza (${deps.motivo})`);
  const { mutables } = inventario(op);
  if (mutables.length) {
    log(`ALERTA: quedan refs mutables (corrígelas a mano):\n  ${mutables.join('\n  ')}`);
    return 1;
  }
  const runtime = avisoRutasRuntime(rutasRuntimeMinJs(op));
  if (runtime) log(runtime);
  if (!code) log('siguiente: build + tests del consumidor');
  return code;
}

/** Programa principal: `argv[1]` es la ruta (local) o la propia URL (online, `deno run -A https://…/pin-update.mjs`). */
function esPrincipal() {
  // Inlineado en el bundle de `vendor.mjs`, `import.meta` es el de vendor: solo es CLI si el módulo se llama pin-update.
  if (!/\/pin-update\.m?[jt]s(?:[?#].*)?$/.test(import.meta.url)) return false;
  if (import.meta.main === true) return true; // Deno (online, argv[1] es un relleno)
  const a = process.argv[1];
  if (!a) return false;
  if (import.meta.url === a) return true;
  try { return import.meta.url === pathToFileURL(a).href; } catch { return false; }
}

// CLI solo al ejecutarse directamente (importarlo no barre nada).
if (esPrincipal()) {
  const args = Object.fromEntries(process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, '').split('=');
    return [k, v.length ? v.join('=') : true];
  }));
  const op = opciones(args);
  log(`${op.repo} · raíces: ${op.raices.join(', ')}`);
  if (!args.nuevo) {
    const { pines, mutables, legados } = inventario(op);
    for (const [sha, fs] of pines) log(`  ${sha}  (${fs.size} archivos)`);
    if (!pines.size) log('  sin pines de este repo');
    if (pines.size > 1) log('  ALERTA: pines heterogéneos → --nuevo=<sha40|ultimo>');
    if (mutables.length) log(`  ALERTA: refs mutables:\n    ${mutables.join('\n    ')}`);
    if (legados.size) log(`  ALERTA: nombre anterior del repo (→ ${op.nombre}; se corrige con --nuevo):\n    ${[...legados].join('\n    ')}`);
    const vendorLegado = avisoVendorLegado(op);
    if (vendorLegado) log(`  ${vendorLegado}`);
    const runtime = avisoRutasRuntime(rutasRuntimeMinJs(op));
    if (runtime) log(`  ${runtime}`);
    process.exit(pines.size > 1 || mutables.length || legados.size || vendorLegado ? 1 : 0);
  }
  process.exit(await protocolo(String(args.nuevo), op, args.viejo ? String(args.viejo) : ''));
}
