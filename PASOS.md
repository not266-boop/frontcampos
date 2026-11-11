# frontcampos — Frontend Angular de ProduccionCampos

Angular 22 · Signal Forms · JWT · paginación · Sass. Consume el backend `produccioncampos` (Spring Boot).

## 0. Requisitos
- Node 20.19+ o 22+.
- Backend `produccioncampos` corriendo en `http://localhost:8080` con el perfil `dev`.
- Usuarios de prueba: `admin / admin123` (ROLE_ADMIN) y `user / user123` (ROLE_USER).

## 1. Ejecutar este proyecto (PowerShell)

```powershell
cd C:\frontcampos
npm.cmd install
npm.cmd start          # abre http://localhost:4200
```

## 2. Comandos con los que se creó (PowerShell, en orden)

```powershell
# Proyecto (estilos con Sass)
npx.cmd -y @angular/cli@22 new frontcampos --style=scss --routing --ssr=false --skip-git --skip-tests --ai-config=none --defaults
cd frontcampos

# Modelos
npx.cmd ng generate interface models/auth
npx.cmd ng generate interface models/api
npx.cmd ng generate interface models/insumo
npx.cmd ng generate interface models/receta
npx.cmd ng generate interface models/comanda
npx.cmd ng generate interface models/produccion

# Entornos
npx.cmd ng generate environments

# Servicios
npx.cmd ng generate service services/auth --type=service
npx.cmd ng generate service services/notificacion --type=service
npx.cmd ng generate service services/insumo --type=service
npx.cmd ng generate service services/receta --type=service
npx.cmd ng generate service services/comanda --type=service
npx.cmd ng generate service services/produccion --type=service

# Interceptores y guard
npx.cmd ng generate interceptor interceptors/auth
npx.cmd ng generate interceptor interceptors/error
npx.cmd ng generate guard guards/auth            # tipo: CanActivate

# Componentes compartidos (hijos reutilizables)
npx.cmd ng generate component shared/paginador
npx.cmd ng generate component shared/tabla-requerimientos

# Pantallas
npx.cmd ng generate component pages/login
npx.cmd ng generate component pages/inicio
npx.cmd ng generate component pages/no-encontrado
npx.cmd ng generate component pages/lista-insumos
npx.cmd ng generate component pages/form-insumo
npx.cmd ng generate component pages/lista-recetas
npx.cmd ng generate component pages/form-receta
npx.cmd ng generate component pages/detalle-receta
npx.cmd ng generate component pages/lista-comandas
npx.cmd ng generate component pages/form-comanda
npx.cmd ng generate component pages/detalle-comanda
npx.cmd ng generate component pages/lista-producciones

# Ejecutar y compilar
npx.cmd ng serve
npx.cmd ng build
```

## 3. Dónde está cada concepto

| Concepto | Archivo |
|---|---|
| Rutas, rutas hijas y guard | `app.routes.ts`, `guards/auth-guard.ts` |
| HttpClient e interceptores | `app.config.ts`, `interceptors/` |
| JWT en localStorage y vencimiento | `services/auth.service.ts` |
| Signal Forms y validaciones | `pages/form-insumo`, `pages/login` |
| Formulario maestro-detalle (`applyEach`) | `pages/form-receta`, `pages/form-comanda` |
| Paginación, debounce, switchMap, query params | `pages/lista-insumos` |
| Comunicación padre-hijo (`input` / `output`) | `shared/paginador`, `shared/tabla-requerimientos` |
| `ngOnInit` / `ngOnDestroy` | `pages/detalle-receta` |
| Directivas (`@if`, `@for`, `@switch`, `NgClass`) | `pages/lista-insumos/lista-insumos.html` |
| Interpolación, property y event binding | `pages/lista-insumos/lista-insumos.html` |
| Manejo de 400/409 en pantalla | `pages/form-insumo`, `pages/detalle-comanda` |
| Sass (variables, mixin, anidamiento), Flexbox y Grid | `src/styles.scss` |
