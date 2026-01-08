import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { MenuEmpleadosComponent } from './menu-empleados/menu-empleados.component';
import { ListaEmpleadosComponent } from './lista-empleados/lista-empleados.component';
import { RegistroEmpleadoComponent } from './registro-empleado/registro-empleado.component';

const routes: Routes = [
  { path: '', redirectTo: 'menu', pathMatch: 'full' },
  { path: 'menu', component: MenuEmpleadosComponent },
  { path: 'lista', component: ListaEmpleadosComponent },
  { path: 'registro', component: RegistroEmpleadoComponent },
  { path: 'editar/:id', component: RegistroEmpleadoComponent }
];

@NgModule({
  declarations: [
    MenuEmpleadosComponent,
    ListaEmpleadosComponent,
    RegistroEmpleadoComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class EmpleadosModule { }