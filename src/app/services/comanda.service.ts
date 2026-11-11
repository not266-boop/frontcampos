// ng generate service services/comanda --type=service
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { aPagina, Pagina } from '../models/api';
import { Comanda, ComandaDTO, EstadoComanda, Requerimientos } from '../models/comanda';

@Service()
export class ComandaService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/comandas`;

  // El filtro de estado es opcional: si no hay, no se envia el parametro
  listar(page: number, size: number, estado: EstadoComanda | ''): Observable<Pagina<Comanda>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (estado) params = params.set('estado', estado);
    return this.http.get(this.api, { params }).pipe(map((r) => aPagina<Comanda>(r)));
  }

  obtener(id: number): Observable<Comanda> {
    return this.http.get<Comanda>(`${this.api}/${id}`);
  }

  requerimientos(id: number): Observable<Requerimientos> {
    return this.http.get<Requerimientos>(`${this.api}/${id}/requerimientos`);
  }

  crear(dto: ComandaDTO): Observable<Comanda> {
    return this.http.post<Comanda>(this.api, dto);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
