// @contexto api-peon/src/ws.ts
/**
 * ws.schemas.ts — lo que llega por el socket en vivo (Zod): el aviso del servidor.
 *
 * El canal en vivo es de la APP (no de un plugin de DER): el front no copia el cliente de nadie, habla con el
 * servidor de la app con su propio contrato. Lo que llega se parsea aquí (tipos con `z.infer<>`).
 */
import { z } from '../../../base/zod.js';

/** El aviso que el servidor manda por el socket: su tipo y sus datos. */
export const ZAvisoSchema = z.looseObject({
  tipo: z.string().min(1).max(40),
  ts: z.string().max(40).optional(),
  datos: z.record(z.string(), z.unknown()).optional(),
});
export type Aviso = z.infer<typeof ZAvisoSchema>;
