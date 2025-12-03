import { Routes } from '@angular/router';
import { EmpleadosComponent } from './components/empleados/empleados.component';
import { InventarioComponent } from './components/inventario/inventario.component';
import { PolizasComponent } from './components/polizas/polizas.component';

export const routes: Routes = [
  { path: 'empleados', component: EmpleadosComponent },
  { path: 'inventario', component: InventarioComponent },
  { path: 'polizas', component: PolizasComponent },
  { path: '', redirectTo: '/empleados', pathMatch: 'full' },
  { path: '**', redirectTo: '/empleados' },
];
