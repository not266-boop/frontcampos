import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { NotificacionService } from './services/notificacion.service';

// Componente raiz: barra de navegacion, banner de mensajes y router-outlet
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected auth = inject(AuthService);
  protected notif = inject(NotificacionService);
  private router = inject(Router);

  salir(): void {
    this.auth.logout();
    this.notif.limpiar();
    this.router.navigate(['/login']);
  }
}
