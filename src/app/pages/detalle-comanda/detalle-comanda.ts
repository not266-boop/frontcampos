// ng generate component pages/detalle-comanda
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { mensajeError } from '../../models/api';
import { Comanda, Requerimientos } from '../../models/comanda';
import { Produccion } from '../../models/produccion';
import { ComandaService } from '../../services/comanda.service';
import { ProduccionService } from '../../services/produccion.service';
import { TablaRequerimientos } from '../../shared/tabla-requerimientos/tabla-requerimientos';

// Muestra la comanda, los insumos que necesita y permite producirla
@Component({
  selector: 'app-detalle-comanda',
  imports: [RouterLink, TablaRequerimientos],
  templateUrl: './detalle-comanda.html',
  styleUrl: './detalle-comanda.scss',
})
export class DetalleComanda implements OnInit {
  private servicio = inject(ComandaService);
  private produccionService = inject(ProduccionService);

  id = input.required<string>();

  comanda = signal<Comanda | null>(null);
  requerimientos = signal<Requerimientos | null>(null);
  produccion = signal<Produccion | null>(null);
  observacion = signal('');
  produciendo = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  // forkJoin: pide la comanda y sus requerimientos en paralelo
  cargar(): void {
    const id = Number(this.id());
    forkJoin({ comanda: this.servicio.obtener(id), req: this.servicio.requerimientos(id) }).subscribe({
      next: ({ comanda, req }) => {
        this.comanda.set(comanda);
        this.requerimientos.set(req);
      },
      error: (e) => this.error.set(mensajeError(e, 'No se pudo cargar la comanda.')),
    });
  }

  // POST /api/producciones: si falta un insumo, el backend responde 409 y revierte todo
  producir(): void {
    const c = this.comanda();
    if (!c || !confirm(`¿Producir la comanda ${c.id}? Se descontarán los insumos.`)) return;
    this.produciendo.set(true);
    this.error.set(null);
    this.produccionService.producir(c.id, this.observacion()).subscribe({
      next: (p) => {
        this.produccion.set(p);
        this.produciendo.set(false);
        this.cargar();
      },
      error: (e) => {
        this.produciendo.set(false);
        if (e.status === 409 || e.status === 400 || e.status === 404) {
          this.error.set(mensajeError(e, 'No se pudo producir la comanda.'));
        }
      },
    });
  }
}
