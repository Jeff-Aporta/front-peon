// @contexto specs/foundation/30-asistente-y-plugin.md
/**
 * errores.ts — «Reportar un error»: deja el problema en la cola del plugin `errores` de DER.
 *
 * El reporte sale por la API de peon (`POST errores/reportar`), que lo entrega al plugin `errores` de DER
 * (la tabla `errores`: la cola que ve el auditor). Con sesión (JWT) el servidor NO aplica el límite de 5
 * por minuto: ese límite y el bloqueo por abuso son solo de los reportes ANÓNIMOS (los que no tienen
 * sesión y usan la llave pública del día). Aquí siempre hay sesión (el chat exige el permiso
 * `chat_con_vps`), así que el reporte entra directo en la cola.
 *
 * Nunca resuelve nada: el reporte es un dato, no una instrucción. Nada de lo que se manda se interpreta
 * (el servidor lo guarda como texto).
 */
import { ReporteErrorSchema } from '../consts/schemas/asistente.schemas.js';
import type { ReporteError } from '../consts/schemas/asistente.schemas.js';
import { api, sesion } from './api.js';

/**
 * Reporta un error de la app. Devuelve el id del reporte o `null` si no se pudo mandar (la app avisa).
 * Con sesión no hay cooldown: el que manda decide la frecuencia (el diálogo desactiva el botón mientras
 * manda, para no mandar dos veces el mismo).
 */
export async function reportarError(datos: ReporteError): Promise<number | null> {
  if (!sesion.token) return null;
  const d = ReporteErrorSchema.parse(datos);
  if (!d.descripcion.trim()) return null;
  try {
    const r = await api<{ ierror?: number }>('POST', 'errores/reportar', {
      ...d,
      titulo: d.titulo ?? 'Error en el chat del asistente',
      severidad: d.severidad ?? 'media',
      ruta: location.pathname,
      url: location.href,
      apporigin: 'front-peon',
      contexto: {
        usuario: sesion.usuario?.cedula ?? null,
        agente: navigator.userAgent.slice(0, 160),
      },
    });
    return typeof r?.ierror === 'number' ? r.ierror : null;
  } catch {
    return null;
  }
}
