import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { ApiService } from './api.service';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Usuario } from '../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private usuarioSubject = new BehaviorSubject<Usuario | null>(null);
  public usuario$ = this.usuarioSubject.asObservable();
  private jwtHelper = new JwtHelperService();

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {
    this.cargarUsuarioDesdeStorage();
  }

  private cargarUsuarioDesdeStorage(): void {
    const token = localStorage.getItem('token');
    const usuarioStr = localStorage.getItem('usuario');
    
    if (token && usuarioStr) {
      try {
        const usuario = JSON.parse(usuarioStr);
        this.usuarioSubject.next(usuario);
      } catch (error) {
        this.limpiarStorage();
      }
    }
  }

  login(nombre: string, documento: string): Observable<any> {
    return new Observable(observer => {
      this.apiService.post('/auth/login', { nombre, documento })  // RUTA CORREGIDA
        .subscribe({
          next: (response: any) => {
            if (response.success && response.token) {
              localStorage.setItem('token', response.token);
              localStorage.setItem('usuario', JSON.stringify(response.usuario));
              
              this.usuarioSubject.next(response.usuario);
              
              observer.next(response);
              observer.complete();
            } else {
              observer.error(response.error || 'Error en el login');
            }
          },
          error: (error) => {
            observer.error(error.error?.error || 'Error de conexión');
          }
        });
    });
  }

  cerrarSesion(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    
    this.usuarioSubject.next(null);
    
    this.router.navigate(['/login']);
  }

  estaAutenticado(): boolean {
    const token = localStorage.getItem('token');
    if (!token) return false;
    
    return !this.jwtHelper.isTokenExpired(token);
  }

  obtenerUsuario(): Usuario | null {
    return this.usuarioSubject.value;
  }

  obtenerToken(): string | null {
    return localStorage.getItem('token');
  }

  private limpiarStorage(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.usuarioSubject.next(null);
  }

  getUsuarioObservable(): Observable<Usuario | null> {
    return this.usuario$;
  }
}