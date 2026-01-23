import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RegistroEmpleadoComponent } from './registro-empleado/registro-empleado.component';
import { ListaEmpleadosComponent } from './lista-empleados/lista-empleados.component';
import { MenuEmpleadosComponent } from './menu-empleados/menu-empleados.component';

const routes: Routes = [
  { path: '', component: MenuEmpleadosComponent },
  { path: 'lista', component: ListaEmpleadosComponent },
  { path: 'registro', component: RegistroEmpleadoComponent },
  { path: 'registro/:id', component: RegistroEmpleadoComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EmpleadosRoutingModule { }