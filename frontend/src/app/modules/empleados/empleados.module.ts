import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// Componentes
import { RegistroEmpleadoComponent } from './registro-empleado/registro-empleado.component';
import { ListaEmpleadosComponent } from './lista-empleados/lista-empleados.component';
import { MenuEmpleadosComponent } from './menu-empleados/menu-empleados.component';

// Routing
import { EmpleadosRoutingModule } from './empleados-routing.module';

@NgModule({
  declarations: [
    RegistroEmpleadoComponent,
    ListaEmpleadosComponent,
    MenuEmpleadosComponent
  ],
  imports: [
    CommonModule,
    FormsModule,           // Para [(ngModel)]
    ReactiveFormsModule,   // Para [formGroup]
    EmpleadosRoutingModule
  ]
})
export class EmpleadosModule { }