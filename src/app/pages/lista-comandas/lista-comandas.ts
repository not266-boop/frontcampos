// ng generate component pages/lista-comandas
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, distinctUntilChanged, EMPTY, switchMap, tap } from 'rxjs';
import { mensajeError, Pagina } from '../../models/api';
import { Comanda, EstadoComanda } from '../../models/comanda';
import { AuthService } from '../../services/auth.service';
import { ComandaService } from '../../services/comanda.service';
import { Paginador } from '../../shared/paginador/paginador';

// Lista de comandas con filtro por estado en la URL (?estado=PENDIENTE&page=0)
@Component({
  selector: 'app-lista-comandas',
  imports: [RouterLink, Paginador],
  templateUrl: './lista-comandas.html',
  styleUrl: './lista-comandas.scss',
})
export class ListaComandas {
  private servicio = inject(ComandaService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  protected auth = inject(AuthService);

  readonly tamano = 5;
  pagina = signal(0);
  estadoFiltro = signal<EstadoComanda | ''>('');
  private recarga = signal(0);

  resultado = signal<Pagina<Comanda> | null>(null);
  estado = signal<'cargando' | 'ok' | 'vacio' | 'error'>('cargando');
  mensaje = signal<string | null>(null);

  private criterio = computed(() => ({ page: this.pagina(), filtro: this.estadoFiltro(), recarga: this.recarga() }));

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((q) => {
      this.pagina.set(Number(q.get('page') ?? 0) || 0);
      const e = q.get('estado');
      this.estadoFiltro.set(e === 'PENDIENTE' || e === 'PRODUCIDA' ? e : '');
    });

    toObservable(this.criterio)
      .pipe(
        distinctUntilChanged((a, b) => a.page === b.page && a.filtro === b.filtro && a.recarga === b.recarga),
        tap(() => this.estado.set('cargando')),
        switchMap((c) =>
          this.servicio.listar(c.page, this.tamano, c.filtro).pipe(
            catchError(() => {
              this.estado.set('error');
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((r) => {
        if (r.page.totalPages > 0 && this.pagina() > r.page.totalPages - 1) {
          this.irA(r.page.totalPages - 1);
          return;
        }
        this.resultado.set(r);
        this.estado.set(r.content.length ? 'ok' : 'vacio');
      });
  }

  filtrar(valor: string): void {
    this.estadoFiltro.set(valor === 'PENDIENTE' || valor === 'PRODUCIDA' ? valor : '');
    this.pagina.set(0);
    this.sincronizarUrl();
  }

  irA(p: number): void {
    this.pagina.set(p);
    this.sincronizarUrl();
  }

  eliminar(c: Comanda): void {
    if (!confirm(`¿Eliminar la comanda ${c.id}?`)) return;
    this.servicio.eliminar(c.id).subscribe({
      next: () => {
        this.mensaje.set(null);
        this.recarga.update((n) => n + 1);
      },
      error: (e) => {
        if (e.status === 409 || e.status === 404) this.mensaje.set(mensajeError(e, 'No se pudo eliminar.'));
      },
    });
  }

  private sincronizarUrl(): void {
    this.router.navigate([], {
      queryParams: { page: this.pagina() || null, estado: this.estadoFiltro() || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
