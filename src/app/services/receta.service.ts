// ng generate service services/receta --type=service
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { aPagina, Pagina } from '../models/api';
import { Escalado, Receta, RecetaDTO } from '../models/receta';

@Service()
export class RecetaService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/recetas`;

  listar(page: number, size: number, texto: string): Observable<Pagina<Receta>> {
    return this.http
      .get(this.api, { params: { page, size, texto, sort: 'nombre,asc' } })
      .pipe(map((r) => aPagina<Receta>(r)));
  }

  todas(): Observable<Receta[]> {
    return this.listar(0, 50, '').pipe(map((p) => p.content.filter((r) => r.activa)));
  }

  obtener(id: number): Observable<Receta> {
    return this.http.get<Receta>(`${this.api}/${id}`);
  }

  // GET /api/recetas/{id}/escalar?cantidad=N
  escalar(id: number, cantidad: number): Observable<Escalado> {
    return this.http.get<Escalado>(`${this.api}/${id}/escalar`, { params: { cantidad } });
  }

  crear(dto: RecetaDTO): Observable<Receta> {
    return this.http.post<Receta>(this.api, dto);
  }

  actualizar(id: number, dto: RecetaDTO): Observable<Receta> {
    return this.http.put<Receta>(`${this.api}/${id}`, dto);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
