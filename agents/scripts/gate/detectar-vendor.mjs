// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * detectar-vendor.mjs — el detector de controllers de DER vendorizados (el de DER, por su CDN y con su SHA pineado).
 *
 *   deno task detectar:vendor
 *   API_BASE=https://api.miapp.com/api deno task detectar:vendor
 *
 * Con `public-controllers` el front consume los módulos que sirve su API, así que NO debe quedar: una copia de DER
 * en `vendor/der/`, un cliente de DER vendorizado, un import directo de `@Jeff-Aporta/DER` ni un `*.schemas.ts` que
 * redeclare entidades del contrato.
 *
 * Con la API a mano, el detector además recibe el manifiesto (`--contrato`), que es donde salen las entidades del
 * contrato. Sin API, esa regla no se evalúa (las demás, sí).
 *
 * Sale con código 1 si hay hallazgos (el gate lo ve).
 */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import process from 'node:process';

const RAIZ = join(import.meta.dirname, '..', '..', '..');
const API = (process.env.API_BASE ?? 'http://127.0.0.1:8098/api').replace(/\/+$/, '');
const MAPA = join(RAIZ, 'agents', 'scripts', 'gate', 'detector-import-map.json');
const DETECTOR = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@253f230e3e0a6a7d10f23698ed87362d2717ffbf/tools/detectar-vendor-controllers.ts';

/** El manifiesto del API (o `null` si no está a mano). */
async function manifiesto() {
  try {
    const r = await fetch(`${API}/public-controllers`);
    if (!r.ok) return null;
    return `${API}/public-controllers`;
  } catch {
    return null;
  }
}

const contrato = await manifiesto();
const args = ['run', '-A', `--import-map=${MAPA}`, DETECTOR, '--front', RAIZ];
if (contrato) args.push('--contrato', contrato);
else console.log('[detectar:vendor] la API no está a mano: la regla de schemas duplicados no se evalúa');
const r = spawnSync(Deno.execPath(), args, { cwd: RAIZ, stdio: 'inherit' });
process.exit(r.status ?? 1);
