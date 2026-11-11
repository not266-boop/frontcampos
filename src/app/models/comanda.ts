// ng generate interface models/comanda
import { Requerimiento } from './receta';

export type OrigenComanda = 'TIENDA' | 'DELIVERY';
export type EstadoComanda = 'PENDIENTE' | 'PRODUCIDA';

export interface Comanda {
  id: number;
  origen: OrigenComanda;
  fecha: string;
  turno: number;
  estado: EstadoComanda;
  observacion: string | null;
  detalles: { recetaId: number; receta: string; cantidad: number }[];
}

// Cuerpo de POST: espeja ComandaDTO
export interface ComandaDTO {
  origen: OrigenComanda;
  fecha: string;
  turno: number;
  observacion: string;
  detalles: { recetaId: number; cantidad: number }[];
}

// Respuesta de GET /api/comandas/{id}/requerimientos
export interface Requerimientos {
  comandaId: number;
  stockSuficiente: boolean;
  insumos: Requerimiento[];
}
