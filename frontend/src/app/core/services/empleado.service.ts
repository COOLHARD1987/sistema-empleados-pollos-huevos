import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Empleado } from '../models/empleado.model';

export interface EmpleadoListResponse {
  success: boolean;
  data: Empleado[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface EmpleadoResponse {
  success: boolean;
  data: Empleado;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class EmpleadoService {
  constructor(private apiService: ApiService) {}

  obtenerEmpleados(params?: any): Observable<EmpleadoListResponse> {
    return this.apiService.get<EmpleadoListResponse>('/empleados', params);
  }

  obtenerEmpleadoPorId(id: string): Observable<EmpleadoResponse> {
    return this.apiService.get<EmpleadoResponse>(`/empleados/${id}`);
  }

  crearEmpleado(empleado: Empleado): Observable<EmpleadoResponse> {
    return this.apiService.post<EmpleadoResponse>('/empleados', empleado);
  }

  actualizarEmpleado(id: string, empleado: Empleado): Observable<EmpleadoResponse> {
    return this.apiService.put<EmpleadoResponse>(`/empleados/${id}`, empleado);
  }

  eliminarEmpleado(id: string): Observable<{ success: boolean; message: string }> {
    return this.apiService.delete<{ success: boolean; message: string }>(`/empleados/${id}`);
  }

  obtenerEstadisticas(): Observable<any> {
    return this.apiService.get<any>('/empleados/estadisticas');
  }

  buscarEmpleados(termino: string): Observable<EmpleadoListResponse> {
    return this.apiService.get<EmpleadoListResponse>('/empleados', { search: termino });
  }
}