// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * sin-saltadas.ts — el GUARDIÁN de las saltadas: una puerta que no se puede probar es un fallo, no un verde.
 *
 * Los runners (el de e2e y el de salud) pasan su informe por aquí. Si hubo pruebas SALTADAS, el runner
 * sale en ROJO y dice cuál fue la que se saltó y por qué. Así el gate no puede dar un verde por no haber
 * probado nada (por ejemplo, porque la API de pruebas no estaba a mano).
 */
import { ReportePruebasSchema } from './schemas.ts';
import type { ReportePruebas } from './schemas.ts';

/** El veredicto del guardián: el código de salida del runner y los motivos (si los hay). */
export type VeredictoSaltadas = { codigo: number; motivos: string[] };

/**
 * El veredicto sobre un informe de pruebas: `codigo` 1 (ROJO) si alguna prueba quedó saltada.
 * El informe se valida con el schema: un informe que no se entiende es un fallo, no un verde.
 */
export function veredictoSaltadas(informe: unknown): VeredictoSaltadas {
  const reporte = ReportePruebasSchema.safeParse(informe);
  if (!reporte.success) {
    const detalles = reporte.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(' | ');
    return { codigo: 1, motivos: [`el informe de pruebas no se entiende: ${detalles}`] };
  }
  const informeOk: ReportePruebas = reporte.data;
  const saltadas = informeOk.resultados.filter((r) => typeof r.saltada === 'string');
  if (!saltadas.length) return { codigo: 0, motivos: [] };
  const motivos = saltadas.map((r) => `SALTADA ${r.nombre} [${r.archivo}]: ${r.saltada}`);
  return { codigo: 1, motivos };
}

/** El número de pruebas saltadas del informe (para el recuento que se deja escrito). */
export function numeroDeSaltadas(informe: unknown): number {
  const reporte = ReportePruebasSchema.safeParse(informe);
  if (!reporte.success) return 0;
  return reporte.data.resumen.saltadas;
}
