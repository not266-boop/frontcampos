// ng generate interface models/insumo

export type Unidad = 'KG' | 'L' | 'UND';

// Insumo tal como lo devuelve /api/insumos (InsumoResponse)
export interface Insumo {
  id: number;
  nombre: string;
  unidad: Unidad;
  stock: number;
  stockMinimo: number;
  costo: number;
  activo: boolean;
}

// Cuerpo de POST/PUT: espeja InsumoDTO del backend
export interface InsumoDTO {
  nombre: string;
  unidad: Unidad;
  stock: number;
  stockMinimo: number;
  costo: number;
  activo: boolean;
}
