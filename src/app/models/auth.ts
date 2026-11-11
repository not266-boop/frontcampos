// ng generate interface models/auth

// Cuerpo de POST /api/auth/login
export interface LoginRequest {
  username: string;
  password: string;
}

// Respuesta del login; rol: 'ROLE_ADMIN' | 'ROLE_USER'
export interface AuthResponse {
  token: string;
  tokenType: string;
  username: string;
  rol: string;
}
