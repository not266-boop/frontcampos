// ng generate component pages/lista-insumos
import { DecimalPipe, NgClass } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, switchMap, tap } from 'rxjs';
import { mensajeError, Pagina } from '../../models/api';
import { Insumo } from '../../models/insumo';
import { AuthService } from '../../services/auth.service';
import { InsumoService } from '../../services/insumo.service';
import { Paginador } from '../../shared/paginador/paginador';

// Lista paginada con busqueda: el estado vive en signals y en la URL (?page=1&texto=har)
@Component({
  selector: 'app-lista-insumos',
  imports: [RouterLink, NgClass, DecimalPipe, Paginador],
  templateUrl: './lista-insumos.html',
  styleUrl: './lista-insumos.scss',
})
export class ListaInsumos {
  private servicio = inject(InsumoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  protected auth = inject(AuthService);

  readonly tamano = 5;
  pagina = signal(0);
  texto = signal('');
  textoInput = signal('');
  private recarga = signal(0);

  resultado = signal<Pagina<Insumo> | null>(null);
  estado = signal<'cargando' | 'ok' | 'vacio' | 'error'>('cargando');
  mensaje = signal<string | null>(null);

  // computed junta los signals que definen la consulta
  private criterio = computed(() => ({ page: this.pagina(), texto: this.texto(), recarga: this.recarga() }));

  constructor() {
    // Estado inicial desde la URL: F5 o un enlace conservan la vista
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((q) => {
      this.pagina.set(Number(q.get('page') ?? 0) || 0);
      this.texto.set(q.get('texto') ?? '');
      this.textoInput.set(this.texto());
    });

    // debounceTime: espera 300 ms sin teclear antes de buscar
    toObservable(this.textoInput)
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((t) => {
        if (t === this.texto()) return;
        this.texto.set(t);
        this.pagina.set(0);
        this.sincronizarUrl();
      });

    // switchMap cancela la peticion anterior: una respuesta vieja no pisa a la nueva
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
        // Pagina fuera de rango (ej. ?page=99): corrige a la ultima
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

  eliminar(i: Insumo): void {
    if (!confirm(`¿Eliminar el insumo "${i.nombre}"?`)) return;
    this.servicio.eliminar(i.id).subscribe({
      next: () => {
        this.mensaje.set(null);
        this.recarga.update((n) => n + 1);
      },
      // 409: el insumo se usa en una receta (el 403 lo muestra el interceptor)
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
