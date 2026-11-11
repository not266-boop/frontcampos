// ng generate component pages/inicio
import { DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Insumo } from '../../models/insumo';
import { AuthService } from '../../services/auth.service';
import { InsumoService } from '../../services/insumo.service';

// Panel inicial: accesos a los modulos y alerta de insumos con stock bajo
@Component({
  selector: 'app-inicio',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss',
})
export class Inicio implements OnInit {
  private insumos = inject(InsumoService);
  protected auth = inject(AuthService);

  stockBajo = signal<Insumo[]>([]);
  cargando = signal(true);

  // ngOnInit: los datos se piden cuando el componente ya esta creado
  ngOnInit(): void {
    this.insumos.stockBajo().subscribe({
      next: (lista) => {
        this.stockBajo.set(lista);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
