// ng generate component shared/paginador
import { Component, computed, input, output } from '@angular/core';

// Componente hijo reutilizable: recibe datos con input() y avisa al padre con output()
@Component({
  selector: 'app-paginador',
  imports: [],
  templateUrl: './paginador.html',
  styleUrl: './paginador.scss',
})
export class Paginador {
  // Pagina actual (base 0, igual que el backend) y totales que envia el padre
  pagina = input.required<number>();
  totalPaginas = input.required<number>();
  totalElementos = input<number>(0);

  // Evento hacia el padre con la nueva pagina
  cambiar = output<number>();

  // La interfaz cuenta desde 1; el backend desde 0
  paginaVisible = computed(() => this.pagina() + 1);
  hayAnterior = computed(() => this.pagina() > 0);
  haySiguiente = computed(() => this.pagina() < this.totalPaginas() - 1);

  ir(p: number): void {
    this.cambiar.emit(p);
  }
}
