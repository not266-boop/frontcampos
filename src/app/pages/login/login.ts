// ng generate component pages/login
import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { form, FormField, required } from '@angular/forms/signals';
import { ApiError } from '../../models/api';
import { AuthService } from '../../services/auth.service';
import { NotificacionService } from '../../services/notificacion.service';

// Login con Signal Forms; guarda el JWT y vuelve a la pantalla pedida
@Component({
  selector: 'app-login',
  imports: [FormField],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);
  private notif = inject(NotificacionService);

  credenciales = signal({ username: '', password: '' });

  formLogin = form(this.credenciales, (c) => {
    required(c.username, { message: 'El usuario es obligatorio' });
    required(c.password, { message: 'La contraseña es obligatoria' });
  });

  // ?returnUrl=/comandas llega aqui por withComponentInputBinding()
  returnUrl = input<string>();

  enviando = signal(false);
  error = signal<string | null>(null);

  ingresar(event: Event): void {
    event.preventDefault();
    this.formLogin.username().markAsTouched();
    this.formLogin.password().markAsTouched();
    if (this.formLogin().invalid()) return;

    this.enviando.set(true);
    this.error.set(null);
    const { username, password } = this.credenciales();
    this.auth.login(username, password).subscribe({
      next: () => {
        this.notif.limpiar();
        this.router.navigateByUrl(this.destino());
      },
      error: (e) => {
        this.enviando.set(false);
        const api = e.error as ApiError | null;
        if (e.status === 401) this.error.set('Usuario o contraseña incorrectos.');
        else if (e.status === 400) this.error.set(Object.values(api?.fieldErrors ?? {}).join(' ') || 'Datos inválidos.');
        else if (e.status === 429) this.error.set('Demasiados intentos fallidos. Espera unos minutos.');
        else if (e.status === 0) this.error.set('No hay conexión con el servidor.');
        else this.error.set('No se pudo iniciar sesión.');
      },
    });
  }

  // Solo rutas internas (evita redirigir a otro sitio)
  private destino(): string {
    const r = this.returnUrl();
    return r && r.startsWith('/') && !r.startsWith('//') ? r : '/';
  }
}
