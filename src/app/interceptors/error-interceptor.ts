// ng generate interceptor interceptors/error
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificacionService } from '../services/notificacion.service';

// Centraliza 401, 403, 5xx y sin conexion; 400, 404 y 409 los muestra cada pantalla
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notif = inject(NotificacionService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const esLogin = req.url.includes('/auth/login');
      if (err.status === 401 && !esLogin) {
        auth.logout();
        notif.mostrar('Tu sesión venció o no es válida. Ingresa de nuevo.');
        router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      } else if (err.status === 403) {
        notif.mostrar('Acceso denegado: tu rol no permite esta acción.');
      } else if (err.status >= 500) {
        notif.mostrar('Error interno del servidor. Intenta de nuevo más tarde.');
      } else if (err.status === 0) {
        notif.mostrar('No se pudo contactar con la API. ¿Está encendido el backend?');
      }
      return throwError(() => err);
    }),
  );
};
