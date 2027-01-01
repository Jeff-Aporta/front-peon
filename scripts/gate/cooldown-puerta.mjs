// cooldown-puerta.mjs — la PUERTA del cooldown: se aplica al importarse.
//
// Se importa PRIMERO en cada bateria (`run-test-all.mjs`, `test-health.mjs`, `e2e/run.ts` y
// `gate-cooldown.mjs`): si alguien intenta saltarse el cooldown, el proceso para aqui, con un
// mensaje claro y codigo de salida 2, ANTES de cargar el resto y antes de correr una sola prueba.
//
// El atajo jamas se ignora: se rechaza (por eso el codigo de salida es 2, no 0).
import process from 'node:process';
import { exigirCooldownIntacto } from './cooldown-regla.mjs';

try {
  exigirCooldownIntacto();
} catch (error) {
  const mensaje = error instanceof Error ? error.message : String(error);
  console.error(`[cooldown] ${mensaje}`);
  process.exit(2);
}
