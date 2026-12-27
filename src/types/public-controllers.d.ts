// DER · public-controllers · tipos del módulo "public-controllers" · lo genera el servidor: NO EDITAR.
export interface Controller<F> {
  get(fila: Partial<F>): Promise<F | null>;
  post(fila: Partial<F>): Promise<F>;
  put(fila: Partial<F>): Promise<F | null>;
  delete(fila: Partial<F>): Promise<F | null>;
  list(): Promise<F[]>;
  postList(filas: Partial<F>[]): Promise<F[]>;
  putList(filas: Partial<F>[]): Promise<F[]>;
  deleteList(filas: Partial<F>[]): Promise<F[]>;
}
export interface ConfigCliente {
  baseUrl: string;
  fetch?: typeof fetch;
  headers?: HeadersInit | (() => HeadersInit | Promise<HeadersInit>);
  token?: string | null;
  onToken?: (token: string | null) => void;
  onFail?: (fallo: { status: number; mensaje: string }) => void;
  cfg?: Record<string, unknown>;
}
export type OpcionesOp = { signal?: AbortSignal; headers?: HeadersInit };
export interface Cliente {
  readonly name: string;
  readonly controllers: {
  };
  readonly ops: {
  };
  readonly token: string | null;
  setToken(token: string | null): void;
  call<R = unknown>(path: string, body?: unknown, keys?: Record<string, string>): Promise<R>;
  manifiesto(...args: unknown[]): Promise<unknown>;
  url(...args: unknown[]): Promise<unknown>;
  importar(...args: unknown[]): Promise<unknown>;
}
export declare const nombre: "public-controllers";
export declare const definicion: unknown;
export declare function crear(config: ConfigCliente): Cliente;
