// ng generate component pages/lista-recetas
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, switchMap, tap } from 'rxjs';
import { mensajeError, Pagina } from '../../models/api';
import { Receta } from '../../models/receta';
import { AuthService } from '../../services/auth.service';
import { RecetaService } from '../../services/receta.service';
import { Paginador } from '../../shared/paginador/paginador';

// Mismo patron que Insumos: busqueda con debounce, paginacion y estado en la URL
@Component({
  selector: 'app-lista-recetas',
  imports: [RouterLink, Paginador],
  templateUrl: './lista-recetas.html',
  styleUrl: './lista-recetas.scss',
})
export class ListaRecetas {
  private servicio = inject(RecetaService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  protected auth = inject(AuthService);

  readonly tamano = 5;
  pagina = signal(0);
  texto = signal('');
  textoInput = signal('');
  private recarga = signal(0);

  resultado = signal<Pagina<Receta> | null>(null);
  estado = signal<'cargando' | 'ok' | 'vacio' | 'error'>('cargando');
  mensaje = signal<string | null>(null);

  private criterio = computed(() => ({ page: this.pagina(), texto: this.texto(), recarga: this.recarga() }));

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((q) => {
      this.pagina.set(Number(q.get('page') ?? 0) || 0);
      this.texto.set(q.get('texto') ?? '');
      this.textoInput.set(this.texto());
    });

    toObservable(this.textoInput)
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((t) => {
        if (t === this.texto()) return;
        this.texto.set(t);
        this.pagina.set(0);
        this.sincronizarUrl();
      });

    toObservable(this.criterio)
      .pipe(
        distinctUntilChanged((a, b) => a.page === b.page && a.texto === b.texto && a.recarga === b.recarga),
        tap(() => this.estado.set('cargando')),
        switchMap((c) =>
          this.servicio.listar(c.page, this.tamano, c.texto).pipe(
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

  irA(p: number): void {
    this.pagina.set(p);
    this.sincronizarUrl();
  }

  eliminar(r: Receta): void {
    if (!confirm(`¿Eliminar la receta "${r.nombre}"?`)) return;
    this.servicio.eliminar(r.id).subscribe({
      next: () => {
        this.mensaje.set(null);
        this.recarga.update((n) => n + 1);
      },
      // 409: la receta se usa en una comanda
      error: (e) => {
        if (e.status === 409 || e.status === 404) this.mensaje.set(mensajeError(e, 'No se pudo eliminar.'));
      },
    });
  }

  private sincronizarUrl(): void {
    this.router.navigate([], {
      queryParams: { page: this.pagina() || null, texto: this.texto() || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
