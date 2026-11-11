// ng generate component pages/form-insumo
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { form, FormField, maxLength, min, required, submit } from '@angular/forms/signals';
import { ApiError } from '../../models/api';
import { InsumoDTO } from '../../models/insumo';
import { InsumoService } from '../../services/insumo.service';

// Un solo formulario para crear (POST) y editar (PUT) segun el :id de la ruta
@Component({
  selector: 'app-form-insumo',
  imports: [FormField, RouterLink],
  templateUrl: './form-insumo.html',
  styleUrl: './form-insumo.scss',
})
export class FormInsumo implements OnInit {
  private servicio = inject(InsumoService);
  private router = inject(Router);

  id = input<string>();

  insumo = signal<InsumoDTO>({ nombre: '', unidad: 'KG', stock: 0, stockMinimo: 0, costo: 1, activo: true });

  // Reglas del cliente: espejan las validaciones de InsumoDTO en el backend
  formInsumo = form(this.insumo, (c) => {
    required(c.nombre, { message: 'El nombre es obligatorio' });
    maxLength(c.nombre, 100, { message: 'Máximo 100 caracteres' });
    required(c.unidad, { message: 'La unidad es obligatoria' });
    min(c.stock, 0, { message: 'El stock no puede ser negativo' });
    min(c.stockMinimo, 0, { message: 'El stock mínimo no puede ser negativo' });
    min(c.costo, 0.01, { message: 'El costo debe ser mayor a 0' });
  });

  enviando = signal(false);
  errorGeneral = signal<string | null>(null);

  ngOnInit(): void {
    const id = this.id();
    if (!id) return;
    this.servicio.obtener(Number(id)).subscribe({
      next: (i) => this.insumo.set({ nombre: i.nombre, unidad: i.unidad, stock: i.stock,
        stockMinimo: i.stockMinimo, costo: i.costo, activo: i.activo }),
      error: () => this.errorGeneral.set('No se pudo cargar el insumo.'),
    });
  }

  // submit() valida, marca los campos y solo ejecuta la accion si todo es valido
  guardar(event: Event): void {
    event.preventDefault();
    this.errorGeneral.set(null);
    submit(this.formInsumo, async () => {
      this.enviando.set(true);
      try {
        const id = this.id();
        if (id) await firstValueFrom(this.servicio.actualizar(Number(id), this.insumo()));
        else await firstValueFrom(this.servicio.crear(this.insumo()));
        this.router.navigate(['/insumos']);
        return undefined;
      } catch (e) {
        return this.mapearErrores(e);
      } finally {
        this.enviando.set(false);
      }
    });
  }

  // 400: pone cada fieldError del backend en su campo; 409: nombre repetido
  private mapearErrores(e: unknown) {
    const err = e as HttpErrorResponse;
    const api = err.error as ApiError | null;
    if (err.status === 400 && api?.fieldErrors) {
      const campos = this.formInsumo as unknown as Record<string, any>;
      return Object.entries(api.fieldErrors)
        .filter(([campo]) => campos[campo])
        .map(([campo, message]) => ({ kind: 'servidor', message, fieldTree: campos[campo] }));
    }
    if (err.status !== 401 && err.status !== 403) {
      this.errorGeneral.set(api?.message ?? 'No se pudo guardar el insumo.');
    }
    return undefined;
  }
}
