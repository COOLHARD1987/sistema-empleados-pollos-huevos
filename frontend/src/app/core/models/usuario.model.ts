export interface Usuario {
  id: string;
  nombre: string;
  documento: string;
  empleadoId?: string;
  rol: 'admin' | 'empleado' | 'gerente' | 'rh';
  activo: boolean;
  ultimoLogin?: string;
  fechaCreacion?: string;
}