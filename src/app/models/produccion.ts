// ng generate interface models/produccion

export interface Produccion {
  id: number;
  comandaId: number;
  fechaHora: string;
  usuario: string;
  observacion: string | null;
  consumos: { insumoId: number; insumo: string; unidad: string; cantidad: number }[];
}

// Resultado de la consulta JPQL de consumo por insumo
export interface ConsumoTotal {
  insumo: string;
  unidad: string;
  total: number;
}
