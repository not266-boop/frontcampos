import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { DetalleComanda } from './pages/detalle-comanda/detalle-comanda';
import { DetalleReceta } from './pages/detalle-receta/detalle-receta';
import { FormComanda } from './pages/form-comanda/form-comanda';
import { FormInsumo } from './pages/form-insumo/form-insumo';
import { FormReceta } from './pages/form-receta/form-receta';
import { Inicio } from './pages/inicio/inicio';
import { ListaComandas } from './pages/lista-comandas/lista-comandas';
import { ListaInsumos } from './pages/lista-insumos/lista-insumos';
import { ListaProducciones } from './pages/lista-producciones/lista-producciones';
import { ListaRecetas } from './pages/lista-recetas/lista-recetas';
import { Login } from './pages/login/login';
import { NoEncontrado } from './pages/no-encontrado/no-encontrado';

// Todas las pantallas, salvo login, estan protegidas por el guard (el backend exige JWT en todo)
// Las rutas fijas (nuevo) van antes que las de parametro (:id); '**' al final
export const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: '', component: Inicio },
      { path: 'insumos', component: ListaInsumos },
      { path: 'insumos/nuevo', component: FormInsumo },
      { path: 'insumos/:id/editar', component: FormInsumo },
      { path: 'recetas', component: ListaRecetas },
      { path: 'recetas/nueva', component: FormReceta },
      { path: 'recetas/:id/editar', component: FormReceta },
      { path: 'recetas/:id', component: DetalleReceta },
      { path: 'comandas', component: ListaComandas },
      { path: 'comandas/nueva', component: FormComanda },
      { path: 'comandas/:id', component: DetalleComanda },
      { path: 'producciones', component: ListaProducciones },
    ],
  },
  { path: '**', component: NoEncontrado },
];
