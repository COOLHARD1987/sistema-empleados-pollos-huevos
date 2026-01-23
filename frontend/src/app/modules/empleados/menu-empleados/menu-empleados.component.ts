import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-menu-empleados',
  templateUrl: './menu-empleados.component.html',
  styleUrls: ['./menu-empleados.component.css']
})
export class MenuEmpleadosComponent {
  usuarioActual: any = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.usuarioActual = this.authService.obtenerUsuario();
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}