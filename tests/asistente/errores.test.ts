// @contexto specs/foundation/30-asistente-y-plugin.md
/**
 * errores.test.ts — «Reportar un error»: el problema va al plugin `errores` de DER por la API de peon (WHAT).
 *
 *   W-ASSI-12  el reporte sale por la operación `errores.reportar`, con el origen de peon y sin límite por minuto
 */
import { definirPruebas } from '@iswc/pruebas';

const raiz = new URL('../../', import.meta.url);
const leer = (rel: string): Promise<string | null> => Deno.readTextFile(new URL(rel, raiz)).catch(() => null);

export default definirPruebas([
  {
    nombre: 'errores W-ASSI-12 el reporte va por la operación errores.reportar con el origen de peon',
    categoria: 'what',
    async correr({ expect }) {
      const fuente = (await leer('src/js/core/errores.ts')) ?? '';
      expect('el reporte va por la operación del API', fuente.includes("'peon.errores.reportar'"), 'no va por la operación errores.reportar');
      expect('el origen es front-peon', fuente.includes("apporigin: 'front-peon'"), 'no dice de dónde viene');
      expect('lleva la ruta y la url', fuente.includes('ruta: location.pathname') && fuente.includes('url: location.href'), 'no lleva dónde pasó');
      expect('manda el contexto del navegador', fuente.includes('agente: navigator.userAgent'), 'no manda el navegador');
      expect('manda la severidad', fuente.includes('severidad'), 'no manda la severidad');
    },
  },
  {
    nombre: 'errores W-ASSI-12 con sesión el reporte no tiene límite por minuto',
    categoria: 'what',
    async correr({ expect }) {
      const fuente = (await leer('src/js/core/errores.ts')) ?? '';
      // El límite de 5 por minuto y el bloqueo por abuso son del servidor y solo de los reportes anónimos:
      // con sesión el reporte entra directo en la cola, y el cliente no se limita a sí mismo.
      expect('el cliente no lleva temporizador', !/setInterval|setTimeout/.test(fuente), 'el cliente tiene un temporizador');
      expect('el cliente no lleva contador de envíos', !/envios|contador/.test(fuente), 'el cliente cuenta los envíos');
    },
  },
  {
    nombre: 'errores W-ASSI-12 el chat ofrece la acción «Reportar un error»',
    categoria: 'what',
    async correr({ expect }) {
      const fuente = (await leer('src/js/components/peon/peon-asistente.ts')) ?? '';
      expect('el chat tiene la acción', fuente.includes('data-reportar'), 'no hay acción de reportar');
      expect('la acción llama al cliente de errores', fuente.includes('reportarError('), 'no llama al reporte');
      expect('el diálogo pide el motivo', fuente.includes('data-reporte="descripcion"'), 'no pide el motivo');
      expect('el diálogo pide la severidad', fuente.includes('data-reporte="severidad"'), 'no pide la severidad');
    },
  },
]);
