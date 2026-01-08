import { Component } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-menu-empleados',
  templateUrl: './menu-empleados.component.html',
  styleUrls: ['./menu-empleados.component.css']
})
export class MenuEmpleadosComponent {
  usuarioActual: any = null;

  constructor(private authService: AuthService) {
    this.usuarioActual = this.authService.obtenerUsuario();
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
  }
}