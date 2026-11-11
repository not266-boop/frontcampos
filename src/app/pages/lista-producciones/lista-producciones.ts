// ng generate component pages/lista-producciones
import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mensajeError, Pagina } from '../../models/api';
import { ConsumoTotal, Produccion } from '../../models/produccion';
import { ProduccionService } from '../../services/produccion.service';
import { Paginador } from '../../shared/paginador/paginador';

function fecha(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Historial de producciones y consumo de insumos por periodo (base para proyectar compras)
@Component({
  selector: 'app-lista-producciones',
  imports: [RouterLink, DatePipe, DecimalPipe, Paginador],
  templateUrl: './lista-producciones.html',
  styleUrl: './lista-producciones.scss',
})
export class ListaProducciones implements OnInit {
  private servicio = inject(ProduccionService);

  readonly tamano = 5;
  pagina = signal(0);
  resultado = signal<Pagina<Produccion> | null>(null);
  cargando = signal(true);

  desde = signal(fecha(new Date(new Date().getFullYear(), new Date().getMonth(), 1)));
  hasta = signal(fecha(new Date()));
  consumo = signal<ConsumoTotal[] | null>(null);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
    this.consultarConsumo();
  }

  cargar(): void {
    this.cargando.set(true);
    this.servicio.listar(this.pagina(), this.tamano).subscribe({
      next: (r) => {
        this.resultado.set(r);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  irA(p: number): void {
    this.pagina.set(p);
    this.cargar();
  }

  consultarConsumo(): void {
    this.error.set(null);
    this.servicio.consumo(this.desde(), this.hasta()).subscribe({
      next: (c) => this.consumo.set(c),
      error: (e) => this.error.set(mensajeError(e, 'No se pudo consultar el consumo.')),
    });
  }
}
