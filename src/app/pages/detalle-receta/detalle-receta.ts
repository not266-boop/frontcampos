// ng generate component pages/detalle-receta
import { DecimalPipe } from '@angular/common';
import { Component, inject, input, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { debounceTime, Subject, Subscription, switchMap } from 'rxjs';
import { Escalado, Receta } from '../../models/receta';
import { RecetaService } from '../../services/receta.service';
import { TablaRequerimientos } from '../../shared/tabla-requerimientos/tabla-requerimientos';

// Detalle de una receta y calculadora de escalado (regla de tres en el backend)
@Component({
  selector: 'app-detalle-receta',
  imports: [RouterLink, DecimalPipe, TablaRequerimientos],
  templateUrl: './detalle-receta.html',
  styleUrl: './detalle-receta.scss',
})
export class DetalleReceta implements OnInit, OnDestroy {
  private servicio = inject(RecetaService);

  // :id de la ruta llega como input gracias a withComponentInputBinding()
  id = input.required<string>();

  receta = signal<Receta | null>(null);
  escalado = signal<Escalado | null>(null);
  cantidad = signal(0);
  error = signal<string | null>(null);

  private cambios = new Subject<number>();
  private suscripcion?: Subscription;

  // ngOnInit: carga la receta y se suscribe a los cambios de cantidad
  ngOnInit(): void {
    this.suscripcion = this.cambios
      .pipe(
        debounceTime(400),
        switchMap((n) => this.servicio.escalar(Number(this.id()), n)),
      )
      .subscribe({
        next: (r) => this.escalado.set(r),
        error: () => this.error.set('No se pudo calcular el escalado.'),
      });

    this.servicio.obtener(Number(this.id())).subscribe({
      next: (r) => {
        this.receta.set(r);
        this.cambiarCantidad(r.rendimiento);
      },
      error: () => this.error.set('No se encontró la receta.'),
    });
  }

  cambiarCantidad(valor: number): void {
    this.cantidad.set(valor);
    if (valor > 0) this.cambios.next(valor);
  }

  // ngOnDestroy: libera la suscripcion al salir de la pantalla
  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
  }
}
