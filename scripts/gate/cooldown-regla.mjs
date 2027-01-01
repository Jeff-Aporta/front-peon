// cooldown-regla.mjs — REGLA DURA: el cooldown de las pruebas NO se salta por ninguna via.
//
// Lo que paso en verde hace poco se pausa (vuelve a probarse cuando venza) y un rojo corre
// siempre. No hay bandera, ni variable de entorno, ni script que apague el cooldown: un intento
// de saltarlo se RECHAZA (mensaje claro y codigo de salida 2), nunca se ignora.
//
// Este modulo solo guarda la regla y las funciones que la aplican (las pruebas las importan
// para comprobarla). La puerta que la aplica al arrancar cada bateria es `cooldown-puerta.mjs`.
import process from 'node:process';

/** El mensaje unico de rechazo: el mismo texto en la puerta, en las pruebas y en la documentacion. */
export const MENSAJE_COOLDOWN = 'El cooldown no se salta jamas: lo que paso en verde hace poco se pausa y ya volvera a probarse; un rojo corre siempre. Quita `--sin-cooldown` y `TEST_COOLDOWN=0`.';

/**
 * Motivo del intento de saltarse el cooldown, o `null` si no hay ninguno.
 *
 * @param {{argv?: string[], env?: Record<string, string | undefined>}} [opciones] - De donde se lee el intento.
 * @returns {string | null} El motivo, o `null` si nadie intenta saltarlo.
 */
export function detectarSaltoCooldown(opciones = {}) {
  const argv = opciones.argv ?? process.argv;
  const env = opciones.env ?? process.env;
  // Prohibido el atajo por bandera: `--sin-cooldown` jamas se acepta.
  if (argv.includes('--sin-cooldown')) return 'la bandera --sin-cooldown';
  // Prohibido el atajo por variable: `TEST_COOLDOWN=0` jamas se acepta.
  if (env.TEST_COOLDOWN === '0') return 'la variable TEST_COOLDOWN=0';
  // Prohibido el atajo por variable de suelta: `COOLDOWN_SUELTA` jamas se acepta.
  if (env.COOLDOWN_SUELTA) return 'la variable COOLDOWN_SUELTA';
  return null;
}

/**
 * Exige el cooldown intacto: lanza si alguien intenta saltarlo.
 *
 * @param {{argv?: string[], env?: Record<string, string | undefined>}} [opciones] - De donde se lee el intento.
 * @returns {void}
 */
export function exigirCooldownIntacto(opciones = {}) {
  const motivo = detectarSaltoCooldown(opciones);
  if (motivo === null) return;
  throw new Error(`${MENSAJE_COOLDOWN} (intento: ${motivo})`);
}
