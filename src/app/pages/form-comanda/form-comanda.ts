// ng generate component pages/form-comanda
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { applyEach, form, FormField, maxLength, min, required, submit } from '@angular/forms/signals';
import { ApiError } from '../../models/api';
import { ComandaDTO, OrigenComanda } from '../../models/comanda';
import { Receta } from '../../models/receta';
import { ComandaService } from '../../services/comanda.service';
import { RecetaService } from '../../services/receta.service';

interface ModeloComanda {
  origen: OrigenComanda;
  fecha: string;
  turno: string;
  observacion: string;
  detalles: { recetaId: string; cantidad: number }[];
}

// Fecha local en formato yyyy-MM-dd para el input type="date"
function hoy(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Registra la comanda que antes llegaba en papel
@Component({
  selector: 'app-form-comanda',
  imports: [FormField, RouterLink],
  templateUrl: './form-comanda.html',
  styleUrl: './form-comanda.scss',
})
export class FormComanda implements OnInit {
  private servicio = inject(ComandaService);
  private recetaService = inject(RecetaService);
  private router = inject(Router);

  recetas = signal<Receta[]>([]);
  comanda = signal<ModeloComanda>({
    origen: 'TIENDA',
    fecha: hoy(),
    turno: '1',
    observacion: '',
    detalles: [{ recetaId: '', cantidad: 10 }],
  });

  formComanda = form(this.comanda, (c) => {
    required(c.fecha, { message: 'La fecha es obligatoria' });
    maxLength(c.observacion, 255, { message: 'Máximo 255 caracteres' });
    applyEach(c.detalles, (d) => {
      required(d.recetaId, { message: 'Elige una receta' });
      min(d.cantidad, 1, { message: 'La cantidad debe ser mayor a 0' });
    });
  });

  enviando = signal(false);
  errorGeneral = signal<string | null>(null);

  ngOnInit(): void {
    this.recetaService.todas().subscribe((lista) => this.recetas.set(lista));
  }

  agregarFila(): void {
    this.comanda.update((c) => ({ ...c, detalles: [...c.detalles, { recetaId: '', cantidad: 10 }] }));
  }

  quitarFila(indice: number): void {
    this.comanda.update((c) => ({ ...c, detalles: c.detalles.filter((_, i) => i !== indice) }));
  }

  guardar(event: Event): void {
    event.preventDefault();
    this.errorGeneral.set(null);
    if (this.comanda().detalles.length === 0) {
      this.errorGeneral.set('La comanda debe tener al menos un producto.');
      return;
    }
    submit(this.formComanda, async () => {
      this.enviando.set(true);
      try {
        const c = this.comanda();
        const dto: ComandaDTO = {
          origen: c.origen,
          fecha: c.fecha,
          turno: Number(c.turno),
          observacion: c.observacion,
          detalles: c.detalles.map((d) => ({ recetaId: Number(d.recetaId), cantidad: d.cantidad })),
        };
        const creada = await firstValueFrom(this.servicio.crear(dto));
        this.router.navigate(['/comandas', creada.id]);
      } catch (e) {
        const err = e as HttpErrorResponse;
        const api = err.error as ApiError | null;
        if (err.status !== 401 && err.status !== 403) {
          const campos = Object.values(api?.fieldErrors ?? {}).join(' ');
          this.errorGeneral.set(campos || api?.message || 'No se pudo registrar la comanda.');
        }
      } finally {
        this.enviando.set(false);
      }
      return undefined;
    });
  }
}
