// ng generate interface models/api

// Error estandar del backend (ApiError); fieldErrors llega en los 400
export interface ApiError {
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
}

// Pagina que devuelve Spring Data (Page<T>)
export interface Pagina<T> {
  content: T[];
  page: { size: number; number: number; totalElements: number; totalPages: number };
}

// Acepta los dos formatos de Spring Data: { content, page: {...} } o { content, totalPages, ... }
export function aPagina<T>(r: any): Pagina<T> {
  if (r?.page) return r as Pagina<T>;
  return {
    content: r?.content ?? [],
    page: {
      size: r?.size ?? 0,
      number: r?.number ?? 0,
      totalElements: r?.totalElements ?? 0,
      totalPages: r?.totalPages ?? 0,
    },
  };
}

// Mensaje legible a partir de un error HTTP
export function mensajeError(e: any, porDefecto: string): string {
  const api = e?.error as ApiError | null;
  if (api?.fieldErrors) return Object.values(api.fieldErrors).join(' ');
  return api?.message ?? porDefecto;
}
