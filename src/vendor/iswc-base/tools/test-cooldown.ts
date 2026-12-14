// @vendor is-webcomponents@98749424976db2982553b4ffde37e7f9519c5d9b dist/cdn/vendor-distributions/shared/testing/test-cooldown.ts
// No editar: se cambia en el kit y se descarga con `deno task vendor:iswc`.
// @vendor 2026-12-11T00:00:00.000Z Jeff-Aporta/is-webcomponents@main src/vendor-distributions/shared/testing/test-cooldown.ts
// @doc https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@main/agents/skills/iswc-foundation/references/07-pruebas-y-gate.md
// test-cooldown.ts — Cooldown de tests proporcional a su duración. La memoria
// vive en el SQLite de LOGS de tests (tabla `salud_cooldowns`, columna `contexto`),
// el mismo fichero donde se guardan las trazas de `e2e` y de `consistencia`; el
// JSON legacy se migra una vez (los cooldowns vigentes conservan su `until`).
//
// Regla: un test que pasa en verde no se vuelve a correr durante
// `duración × 1440` (proporcional): 1 min -> 24 h, 30 s -> 12 h, 1 s -> 24 min,
// 13 ms -> 18.720 ms (casi inmediato). Solo el verde actualiza el cooldown: un
// test en rojo guarda `until: -1` (queda auditado que falló y no aplica
// cooldown) y corre siempre hasta que pase. Calibración WT-2026-10-07 (Jeff): antes era
// 30 min por hora (x0,5); x60 (2026-10-07), x360, x600 (WT-2026-10-08) y x1440 (Jeff 2026-10-12: un dia por minuto; los lentos
// retrasaban los sync y el CI/CD): un verde es senal de que en un buen rato no hace falta repetirlo;
// si un test cambio y hay que probarlo ya, se pone su `until` en -1 a mano.
//
// Transversal (Node y Deno): depende de `node:fs`/`node:path`/`node:process`
// y del MÓDULO COMPARTIDO `deno-utils` (la escritura atómica vive allí, una sola
// implementación: `vendor/deno-utils/ficheros/atomico.mjs`, pin por SHA en
// `vendor/deno-utils/vendor.json`). Cada proyecto lo adapta con las opciones (ruta del JSON,
// factor, desactivarlo, reloj).
//
// VARIAS INSTANCIAS SOBRE EL MISMO JSON (2026-10-13): `record()` y `entries()` releen el archivo justo
// antes de usarlo y `record()` fusiona SOLO la entrada que graba (leer fresco -> una entrada -> tmp +
// rename). Nunca se escribe la caché completa: antes, el gate del sync (cargado al inicio) pisaba al
// grabar las 241 entradas que el runner de tests (proceso hijo) acababa de escribir. `check()` sigue
// con caché: una lectura por proceso basta para decidir si se salta.
//
// COLA ESTÁNDAR (antes `test-queue.ts`): N trabajadores (3 por defecto, `TEST_CONCURRENCY`) toman la
// siguiente tarea apenas terminan la anterior; `runQueue`, `testConcurrency`, `TEST_CONCURRENCY`.
//
//   const cd = createTestCooldown({ dbPath: ".tmp/test-cooldown.json" });
//   const r = await cd.run("tests/x.test.ts::mi test", () => miTest());
//   if (r.skipped) console.log(`skip ${formatMs(r.remainingMs)}`);
//
// Perfil: shared. Vendor: `dist/cdn/vendor-distributions/shared/testing/test-cooldown.ts` → carpeta `ISU/` del consumidor (`tools/vendor.ts`, pin por fecha ISO). Imports relativos que deben viajar con él: `../schemas.ts` (sección `test-cooldown`) y `../../../../vendor/deno-utils/ficheros/atomico.mjs` (el módulo compartido `deno-utils`: el consumidor lo da de alta en su `vendor.json` con `vendor/deno-utils/ficheros/atomico.mjs` → `vendor/deno-utils/ficheros/atomico.mjs`, y lo saca del kit con el pin del `vendor/deno-utils/vendor.json` del kit).
//
// COOLDOWN DE LLAVES (jueces LLM y JEV, estándar entre apps): una llave que falla por saldo, key
// rechazada o cuota queda 24 h fuera (`cooldownHasta` ISO en su entrada del archivo de llaves); el
// mismo `-1` a mano la reactiva. Un juez caído NUNCA es error: solo aviso (ver `jueces.ts`).
// Skill: agents/skills/iswc-foundation/references/07-pruebas-y-gate.md
// Doc: https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@main/agents/skills/iswc-foundation/references/07-pruebas-y-gate.md
// Doc (jueces): https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@main/agents/skills/iswc-foundation/references/12-jueces.md

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import process from "node:process";

import { escribirAtomico } from "../../../../vendor/deno-utils/ficheros/atomico.mjs";
import { abrirLogsSqlite, hayDriverSqlite, migrarCooldownsJsonSqlite } from "./salud-sqlite.ts";
import { ZEntradaLlave } from "./schemas.ts";
import type { EstadoLlave, OpcionesCola, TEntradaLlave, TestCooldown, TestCooldownCheck, TestCooldownEntry, TestCooldownOptions, TestCooldownRun } from "./schemas.ts";

/** Factor estándar: 1440 min (24 h, un día) de cooldown por cada minuto de ejecución. */
export const COOLDOWN_FACTOR = 1440;

/** Cooldown de una corrida verde: `duración × factor`, proporcional. */
export function cooldownMs(durationMs: number, factor = COOLDOWN_FACTOR): number {
    return Math.max(0, Math.round(durationMs * factor));
}

/** `95000` → `"1m 35s"`. */
export function formatMs(ms: number): string {
    const s = Math.max(0, Math.round(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h ? `${h}h ${m}m` : m ? `${m}m ${r}s` : `${r}s`;
}

/** Id estable de un test: archivo (con `/`) + nombre. */
export function testId(file: string, name: string): string {
    return `${file.replace(/\\/g, "/")}::${name}`;
}

export function createTestCooldown(opts: TestCooldownOptions): TestCooldown {
    const factor = opts.factor ?? COOLDOWN_FACTOR;
    const now = opts.now ?? Date.now;
    let db: Record<string, TestCooldownEntry> | null = null;

    /** Lectura FRESCA del archivo (JSON corrupto o ausente = vacío: nunca rompe la corrida). */
    const leer = (): Record<string, TestCooldownEntry> => {
        try {
            const v: unknown = existsSync(opts.dbPath) ? JSON.parse(readFileSync(opts.dbPath, "utf8")) : {};
            return v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, TestCooldownEntry> : {};
        } catch {
            return {};
        }
    };

    /** Caché por proceso: solo para `check` (decidir si se salta). */
    const load = (): Record<string, TestCooldownEntry> => (db ??= leer());

    // Escritura atómica de UNA entrada: se relee el archivo justo antes (otra instancia o proceso pudo
    // grabar en medio), se aplica solo `id` y se escribe por tmp + rename (el módulo compartido
    // `deno-utils`, pin en `vendor/deno-utils/vendor.json`). Nunca la caché completa.
    const grabar = (id: string, entrada: TestCooldownEntry): void => {
        const fresco = leer();
        fresco[id] = entrada;
        escribirAtomico(opts.dbPath, JSON.stringify(fresco, null, 2) + "\n");
        if (db) db[id] = entrada;
    };

    const check = (id: string): TestCooldownCheck => {
        if (opts.disabled) return { skip: false };
        const e = load()[id];
        const t = now();
        return e && e.until > t ? { skip: true, until: e.until, remainingMs: e.until - t } : { skip: false };
    };

    const record = (id: string, durationMs: number, ok: boolean, factorCooldown = 1): void => {
        if (opts.disabled) return;
        const t = now();
        const ms = cooldownMs(durationMs, factor * factorCooldown);
        grabar(id, ok
            // `cooldownMin`: solo para quien lee el JSON (minutos entre okAt y until); el runner no lo usa.
            ? { durationMs, okAt: t, until: t + ms, cooldownMin: Math.round(ms / 600) / 100, ...(factorCooldown !== 1 ? { factorCooldown } : {}) }
            : { durationMs, okAt: null, until: -1, failAt: t });
    };

    /** Corre `fn` si no está en cooldown; mide, registra y relanza si falla. */
    const run = async <T>(id: string, fn: () => T | Promise<T>): Promise<TestCooldownRun<T>> => {
        const c = check(id);
        if (c.skip) return { skipped: true, until: c.until, remainingMs: c.remainingMs };
        const t0 = now();
        try {
            const value = await fn();
            const durationMs = now() - t0;
            record(id, durationMs, true);
            return { skipped: false, durationMs, value };
        } catch (e) {
            record(id, now() - t0, false);
            throw e;
        }
    };

    return { check, record, run, entries: () => leer() };
}

/**
 * Cooldown sobre el SQLite de logs (tabla `salud_cooldowns`, contexto `e2e`).
 * Es la memoria que usa el gate; el JSON legacy se migra con `migrarCooldownsJsonSqlite`.
 */
export function createTestCooldownSqlite(opts: TestCooldownOptions & { app?: string }): TestCooldown {
    const factor = opts.factor ?? COOLDOWN_FACTOR;
    const now = opts.now ?? Date.now;
    const app = opts.app ?? (process.env.TEST_COOLDOWN_APP ?? basename(process.cwd()));
    const db = abrirLogsSqlite(opts.dbPath);
    const leer = (id: string): TestCooldownEntry | null => {
        const fila = db.prepare("SELECT duracion_ms, ok_at, until, fail_at FROM salud_cooldowns WHERE app = ? AND contexto = ? AND clave = ?").get(app, "e2e", id);
        if (!fila) return null;
        const until = Number(fila.until ?? -1);
        const okAt = fila.ok_at === null ? null : Number(fila.ok_at);
        return {
            durationMs: Number(fila.duracion_ms ?? 0),
            okAt,
            until,
            ...(okAt !== null ? { cooldownMin: Math.round((until - okAt) / 600) / 100 } : {}),
            ...(fila.fail_at === null ? {} : { failAt: Number(fila.fail_at) }),
        };
    };

    const check = (id: string): TestCooldownCheck => {
        if (opts.disabled) return { skip: false };
        const e = leer(id);
        const t = now();
        if (e && e.until > t) return { skip: true, until: e.until, remainingMs: e.until - t };
        return { skip: false };
    };

    const record = (id: string, durationMs: number, ok: boolean, factorCooldown = 1): void => {
        if (opts.disabled) return;
        const t = now();
        const ms = cooldownMs(durationMs, factor * factorCooldown);
        db.prepare("INSERT INTO salud_cooldowns (app, contexto, clave, duracion_ms, ok_at, until, fail_at, registrado) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (app, contexto, clave) DO UPDATE SET duracion_ms = excluded.duracion_ms, ok_at = excluded.ok_at, until = excluded.until, fail_at = excluded.fail_at, registrado = excluded.registrado").run(
            app,
            "e2e",
            id,
            ms,
            ok ? t : null,
            ok ? t + ms : -1,
            ok ? null : t,
            t,
        );
    };

    const run = async <T>(id: string, fn: () => T | Promise<T>): Promise<TestCooldownRun<T>> => {
        const c = check(id);
        if (c.skip) return { skipped: true, until: c.until, remainingMs: c.remainingMs };
        const t0 = now();
        try {
            const value = await fn();
            const durationMs = now() - t0;
            record(id, durationMs, true);
            return { skipped: false, durationMs, value };
        } catch (e) {
            record(id, now() - t0, false);
            throw e;
        }
    };

    const entries = (): Record<string, TestCooldownEntry> => {
        const filas = db.prepare("SELECT clave, duracion_ms, ok_at, until, fail_at FROM salud_cooldowns WHERE app = ? AND contexto = ?").all(app, "e2e");
        const out: Record<string, TestCooldownEntry> = {};
        for (const f of filas) {
            const until = Number(f.until ?? -1);
            const okAt = f.ok_at === null ? null : Number(f.ok_at);
            out[String(f.clave)] = {
                durationMs: Number(f.duracion_ms ?? 0),
                okAt,
                until,
                ...(okAt !== null ? { cooldownMin: Math.round((until - okAt) / 600) / 100 } : {}),
                ...(f.fail_at === null ? {} : { failAt: Number(f.fail_at) }),
            };
        }
        return out;
    };

    return { check, record, run, entries };
}

/**
 * Cooldown con la configuración estándar de los proyectos is-*:
 *   TEST_COOLDOWN_DB  ruta del SQLite de logs (default `<cwd>/.tmp/test-cooldown.sqlite`)
 *   TEST_COOLDOWN=0   o `--sin-cooldown` en argv: corre todo y no registra.
 *
 * Si `TEST_COOLDOWN_DB` apunta a un `.json`, se usa la memoria legacy en JSON (compatibilidad).
 * Si el consumidor no ha registrado el motor SQLite (`globalThis.__iswcAbrirSqlite`), se usa la
 * memoria legacy en JSON: el cooldown nunca se pierde por no tener SQLite.
 * Al abrir el SQLite se migra el cooldown legacy (`.tmp/test-cooldown.json`): los cooldowns
 * vigentes conservan su `until`, así que el gate respeta lo que ya se había saltado.
 */
export function testCooldownFromEnv(opts: Partial<TestCooldownOptions> = {}): TestCooldown {
    const dbPath = opts.dbPath ?? process.env.TEST_COOLDOWN_DB ?? join(process.cwd(), ".tmp", "test-cooldown.sqlite");
    const base = {
        disabled: process.env.TEST_COOLDOWN === "0" || process.argv.includes("--sin-cooldown"),
        ...opts,
    };
    if (dbPath.endsWith(".json")) return createTestCooldown({ ...base, dbPath });
    if (!hayDriverSqlite()) return createTestCooldown({ ...base, dbPath: join(process.cwd(), ".tmp", "test-cooldown.json") });
    const app = process.env.TEST_COOLDOWN_APP ?? basename(process.cwd());
    const cd = createTestCooldownSqlite({ ...base, dbPath, app });
    const legacy = join(process.cwd(), ".tmp", "test-cooldown.json");
    if (existsSync(legacy)) {
        const db = abrirLogsSqlite(dbPath);
        const ya = Number(db.prepare("SELECT COUNT(*) AS n FROM salud_cooldowns WHERE app = ? AND contexto = ?").get(app, "e2e")?.n ?? 0);
        if (ya === 0) migrarCooldownsJsonSqlite(db, { rutaJson: legacy, app });
        db.close();
    }
    return cd;
}

// ── Cola estándar de tests (antes `test-queue.ts`) ───────────────────────────
//
//   const res = await runQueue(tests, (t) => correr(t));      // 3 a la vez
//   const res = await runQueue(tests, correr, { concurrency: testConcurrency(env.X) });
//
// Para runners que delegan el paralelismo (p. ej. `deno test --parallel`), `testConcurrency()` es el
// valor a pasar (DENO_JOBS). El entorno lo cambia con TEST_CONCURRENCY=<n>.

/** Tests a la vez por defecto en todos los proyectos is-*. */
export const TEST_CONCURRENCY = 3;

/** Concurrencia efectiva: el valor dado (o env TEST_CONCURRENCY) si es un entero >= 1; si no, 3. */
export function testConcurrency(value: string | number | null | undefined = process.env.TEST_CONCURRENCY): number {
    const n = Math.floor(Number(value));
    return Number.isFinite(n) && n >= 1 ? n : TEST_CONCURRENCY;
}

/**
 * Corre `worker` sobre cada item con a lo sumo `concurrency` a la vez.
 * Devuelve los resultados en el orden de `items` (no en el de terminación).
 * Si un worker lanza, `runQueue` rechaza; captura dentro del worker para
 * seguir con el resto.
 */
export async function runQueue<T, R>(
    items: readonly T[],
    worker: (item: T, index: number) => Promise<R>,
    opts: OpcionesCola = {},
): Promise<R[]> {
    const out = new Array<R>(items.length);
    let siguiente = 0;
    const n = Math.min(testConcurrency(opts.concurrency), items.length);
    await Promise.all(Array.from({ length: n }, async () => {
        while (siguiente < items.length) {
            const i = siguiente++;
            out[i] = await worker(items[i]!, i);
        }
    }));
    return out;
}

// ── Cooldown de llaves de los jueces (LLM y JEV) ─────────────────────────────

/** Duración del cooldown tras un fallo definitivo. */
export const COOLDOWN_LLAVE_MS = 24 * 60 * 60_000;

/** Cooldowns de este proceso (respaldo si el archivo no se puede escribir). */
const enMemoria = new Map<string, number>();

const esObjeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const nombreDe = (e: TEntradaLlave): string => e.nombre ?? e.model ?? '';

/** Estado de una entrada cruda del archivo: disponible, o en cooldown con el motivo y cómo reactivarla. */
export function estadoLlave(entrada: unknown, now: number = Date.now()): EstadoLlave {
  const r = ZEntradaLlave.safeParse(entrada);
  const nombre = r.success ? nombreDe(r.data) : '';
  const memoria = enMemoria.get(nombre);
  const hasta = r.success && typeof r.data.cooldownHasta === 'string' ? Date.parse(r.data.cooldownHasta) : memoria ?? NaN;
  if (Number.isFinite(hasta) && hasta > now) {
    return { disponible: false, motivo: `${nombre || 'llave'} en cooldown hasta ${new Date(hasta).toISOString()} (para reintentar ya: cooldownHasta: -1 en el archivo de llaves)` };
  }
  return { disponible: true, motivo: 'ok' };
}

/**
 * Pone en cooldown (24 h por defecto) la entrada `nombre` del archivo `ruta` (en `proveedores[]` o en
 * cualquier objeto de primer nivel con ese `nombre`). Nunca lanza; devuelve el motivo para el aviso.
 */
export function marcarCooldown(ruta: string | undefined, nombre: string, causa: string, o: { now?: number; ms?: number } = {}): string {
  const now = o.now ?? Date.now();
  const hasta = now + (o.ms ?? COOLDOWN_LLAVE_MS);
  enMemoria.set(nombre, hasta);
  const iso = new Date(hasta).toISOString();
  const motivo = `${nombre}: ${causa} → cooldown hasta ${iso} (para reintentar ya: cooldownHasta: -1)`;
  if (!ruta || !existsSync(ruta)) return `${motivo} [solo en memoria: sin archivo de llaves]`;
  try {
    const doc: unknown = JSON.parse(readFileSync(ruta, 'utf8'));
    if (!esObjeto(doc)) return `${motivo} [solo en memoria: archivo sin objeto raíz]`;
    let tocada = false;
    const marcar = (e: unknown): void => {
      if (esObjeto(e) && (e.nombre === nombre || (!e.nombre && e.model === nombre))) { e.cooldownHasta = iso; tocada = true; }
    };
    if (Array.isArray(doc.proveedores)) doc.proveedores.forEach(marcar);
    // Entradas de primer nivel: por su `nombre` o por su clave (`jev: { ... }` sin nombre).
    for (const [k, v] of Object.entries(doc)) {
      if (Array.isArray(v)) continue;
      if (k === nombre && esObjeto(v) && !v.nombre) { v.cooldownHasta = iso; tocada = true; } else marcar(v);
    }
    if (!tocada) return `${motivo} [solo en memoria: ${nombre} no está en el archivo]`;
    writeFileSync(ruta, `${JSON.stringify(doc, null, 2)}\n`);
    return motivo;
  } catch (e) {
    return `${motivo} [solo en memoria: ${e instanceof Error ? e.message : String(e)}]`;
  }
}

/** Olvida los cooldowns en memoria (pruebas). */
export function olvidarCooldownsEnMemoria(): void {
  enMemoria.clear();
}
