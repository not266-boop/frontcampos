// ng generate service services/auth --type=service
import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse } from '../models/auth';

const CLAVE = 'sesion';

// Guarda la sesion (JWT) en un signal y en localStorage
@Service()
export class AuthService {
  private http = inject(HttpClient);
  private _sesion = signal<AuthResponse | null>(this.leer());

  readonly sesion = this._sesion.asReadonly();
  readonly logueado = computed(() => this._sesion() !== null);
  readonly esAdmin = computed(() => this._sesion()?.rol === 'ROLE_ADMIN');

  // POST /api/auth/login
  login(username: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, { username, password })
      .pipe(tap((r) => this.guardar(r)));
  }

  // true si hay sesion con un JWT sin vencer; si vencio, la cierra
  sesionVigente(): boolean {
    const t = this.token();
    if (!t) return false;
    if (this.vencido(t)) {
      this.logout();
      return false;
    }
    return true;
  }

  logout(): void {
    this._sesion.set(null);
    try {
      localStorage.removeItem(CLAVE);
    } catch {}
  }

  token(): string | null {
    return this._sesion()?.token ?? null;
  }

  private guardar(r: AuthResponse): void {
    this._sesion.set(r);
    try {
      localStorage.setItem(CLAVE, JSON.stringify(r));
    } catch {}
  }

  // Lee el claim exp (segundos) del payload del JWT
  private vencido(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }

  private leer(): AuthResponse | null {
    try {
      const txt = localStorage.getItem(CLAVE);
      const r = txt ? (JSON.parse(txt) as AuthResponse) : null;
      return r && !this.vencido(r.token) ? r : null;
    } catch {
      return null;
    }
  }
}
