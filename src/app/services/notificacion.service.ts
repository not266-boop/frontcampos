// ng generate service services/notificacion --type=service
import { Service, signal } from '@angular/core';

// Mensaje global para el banner (401, 403, 500 y sin conexion)
@Service()
export class NotificacionService {
  readonly mensaje = signal<string | null>(null);

  mostrar(texto: string): void {
    this.mensaje.set(texto);
  }

  limpiar(): void {
    this.mensaje.set(null);
  }
}
