// ng generate service services/insumo --type=service
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { aPagina, Pagina } from '../models/api';
import { Insumo, InsumoDTO } from '../models/insumo';

// Unica puerta del frontend hacia /api/insumos
@Service()
export class InsumoService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/insumos`;

  // GET /api/insumos?page&size&texto&sort (HttpParams codifica el texto del usuario)
  listar(page: number, size: number, texto: string): Observable<Pagina<Insumo>> {
    return this.http
      .get(this.api, { params: { page, size, texto, sort: 'nombre,asc' } })
      .pipe(map((r) => aPagina<Insumo>(r)));
  }

  // Todos los insumos activos para los selects (una pagina grande)
  todos(): Observable<Insumo[]> {
    return this.listar(0, 50, '').pipe(map((p) => p.content.filter((i) => i.activo)));
  }

  // GET /api/insumos/stock-bajo (Named Query del backend)
  stockBajo(): Observable<Insumo[]> {
    return this.http.get<Insumo[]>(`${this.api}/stock-bajo`, { params: { activo: true } });
  }

  obtener(id: number): Observable<Insumo> {
    return this.http.get<Insumo>(`${this.api}/${id}`);
  }

  crear(dto: InsumoDTO): Observable<Insumo> {
    return this.http.post<Insumo>(this.api, dto);
  }

  actualizar(id: number, dto: InsumoDTO): Observable<Insumo> {
    return this.http.put<Insumo>(`${this.api}/${id}`, dto);
  }

  // DELETE: solo ROLE_ADMIN, responde 204
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
