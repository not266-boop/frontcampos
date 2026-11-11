// ng generate component pages/form-receta
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { applyEach, form, FormField, maxLength, min, required, submit } from '@angular/forms/signals';
import { ApiError } from '../../models/api';
import { Insumo } from '../../models/insumo';
import { RecetaDTO } from '../../models/receta';
import { InsumoService } from '../../services/insumo.service';
import { RecetaService } from '../../services/receta.service';

// Modelo del formulario: el select trabaja con texto, se convierte a numero al enviar
interface FilaDetalle {
  insumoId: string;
  cantidad: number;
}
interface ModeloReceta {
  nombre: string;
  rendimiento: number;
  activa: boolean;
  detalles: FilaDetalle[];
}

// Formulario maestro-detalle: la receta y sus insumos se guardan juntos (transaccion en el backend)
@Component({
  selector: 'app-form-receta',
  imports: [FormField, RouterLink],
  templateUrl: './form-receta.html',
  styleUrl: './form-receta.scss',
})
export class FormReceta implements OnInit {
  private servicio = inject(RecetaService);
  private insumoService = inject(InsumoService);
  private router = inject(Router);

  id = input<string>();

  insumos = signal<Insumo[]>([]);
  receta = signal<ModeloReceta>({ nombre: '', rendimiento: 100, activa: true, detalles: [{ insumoId: '', cantidad: 1 }] });

  formReceta = form(this.receta, (c) => {
    required(c.nombre, { message: 'El nombre es obligatorio' });
    maxLength(c.nombre, 100, { message: 'Máximo 100 caracteres' });
    min(c.rendimiento, 1, { message: 'El rendimiento debe ser mayor a 0' });
    // applyEach: las mismas reglas para cada fila del detalle
    applyEach(c.detalles, (d) => {
      required(d.insumoId, { message: 'Elige un insumo' });
      min(d.cantidad, 0.001, { message: 'La cantidad debe ser mayor a 0' });
    });
  });

  enviando = signal(false);
  errorGeneral = signal<string | null>(null);

  ngOnInit(): void {
    this.insumoService.todos().subscribe((lista) => this.insumos.set(lista));
    const id = this.id();
    if (!id) return;
    this.servicio.obtener(Number(id)).subscribe({
      next: (r) =>
        this.receta.set({
          nombre: r.nombre,
          rendimiento: r.rendimiento,
          activa: r.activa,
          detalles: r.detalles.map((d) => ({ insumoId: String(d.insumoId), cantidad: d.cantidad })),
        }),
      error: () => this.errorGeneral.set('No se pudo cargar la receta.'),
    });
  }

  agregarFila(): void {
    this.receta.update((r) => ({ ...r, detalles: [...r.detalles, { insumoId: '', cantidad: 1 }] }));
  }

  quitarFila(indice: number): void {
    this.receta.update((r) => ({ ...r, detalles: r.detalles.filter((_, i) => i !== indice) }));
  }

  guardar(event: Event): void {
    event.preventDefault();
    this.errorGeneral.set(null);
    if (this.receta().detalles.length === 0) {
      this.errorGeneral.set('La receta debe tener al menos un insumo.');
      return;
    }
    submit(this.formReceta, async () => {
      this.enviando.set(true);
      try {
        const r = this.receta();
        const dto: RecetaDTO = {
          nombre: r.nombre,
          rendimiento: r.rendimiento,
          activa: r.activa,
          detalles: r.detalles.map((d) => ({ insumoId: Number(d.insumoId), cantidad: d.cantidad })),
        };
        const id = this.id();
        if (id) await firstValueFrom(this.servicio.actualizar(Number(id), dto));
        else await firstValueFrom(this.servicio.crear(dto));
        this.router.navigate(['/recetas']);
      } catch (e) {
        const err = e as HttpErrorResponse;
        const api = err.error as ApiError | null;
        if (err.status !== 401 && err.status !== 403) {
          const campos = Object.values(api?.fieldErrors ?? {}).join(' ');
          this.errorGeneral.set(campos || api?.message || 'No se pudo guardar la receta.');
        }
      } finally {
        this.enviando.set(false);
      }
      return undefined;
    });
  }
}
