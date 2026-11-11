// ng generate component shared/tabla-requerimientos
import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { Requerimiento } from '../../models/receta';

// Componente hijo: muestra insumos requeridos frente al stock; lo usan Recetas y Comandas
@Component({
  selector: 'app-tabla-requerimientos',
  imports: [DecimalPipe],
  templateUrl: './tabla-requerimientos.html',
  styleUrl: './tabla-requerimientos.scss',
})
export class TablaRequerimientos {
  requerimientos = input.required<Requerimiento[]>();
}
