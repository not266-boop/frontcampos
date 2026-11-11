// ng generate service services/produccion --type=service
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { aPagina, Pagina } from '../models/api';
import { ConsumoTotal, Produccion } from '../models/produccion';

@Service()
export class ProduccionService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/producciones`;

  listar(page: number, size: number): Observable<Pagina<Produccion>> {
    return this.http.get(this.api, { params: { page, size } }).pipe(map((r) => aPagina<Produccion>(r)));
  }

  // POST /api/producciones: descuenta insumos en una transaccion del backend
  producir(comandaId: number, observacion: string): Observable<Produccion> {
    return this.http.post<Produccion>(this.api, { comandaId, observacion });
  }

  // GET /api/producciones/consumo?desde&hasta (consulta JPQL con SUM y GROUP BY)
  consumo(desde: string, hasta: string): Observable<ConsumoTotal[]> {
    return this.http.get<ConsumoTotal[]>(`${this.api}/consumo`, { params: { desde, hasta } });
  }
}
