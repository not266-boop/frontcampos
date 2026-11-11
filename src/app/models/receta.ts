// ng generate interface models/receta

export interface RecetaDetalle {
  insumoId: number;
  insumo: string;
  unidad: string;
  cantidad: number;
}

// Receta con sus insumos (RecetaResponse)
export interface Receta {
  id: number;
  nombre: string;
  rendimiento: number;
  activa: boolean;
  detalles: RecetaDetalle[];
}

// Cuerpo de POST/PUT: espeja RecetaDTO
export interface RecetaDTO {
  nombre: string;
  rendimiento: number;
  activa: boolean;
  detalles: { insumoId: number; cantidad: number }[];
}

// Un insumo requerido frente al stock disponible
export interface Requerimiento {
  insumoId: number;
  insumo: string;
  unidad: string;
  requerido: number;
  disponible: number;
  suficiente: boolean;
}

// Respuesta de GET /api/recetas/{id}/escalar
export interface Escalado {
  recetaId: number;
  receta: string;
  cantidad: number;
  factor: number;
  stockSuficiente: boolean;
  insumos: Requerimiento[];
}
