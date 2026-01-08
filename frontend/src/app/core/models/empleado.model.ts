export interface Empleado {
  id?: string;
  nombre: string;
  tipoDocumento: 'Cédula' | 'Pasaporte' | 'Cédula Extranjería';
  documento: string;
  fechaNacimiento: string;
  nacionalidad: string;
  estadoCivil: 'Soltero' | 'Casado' | 'Divorciado' | 'Viudo' | 'Unión Libre' | '';
  direccion: string;
  ciudad: string;
  telefono: string;
  correo: string;
  cargo: string;
  departamento: string;
  tipoContrato: 'Término fijo' | 'Término indefinido' | 'Prestación de servicios' | 'Obra o labor' | '';
  fechaIngreso: string;
  jornada: 'Completa' | 'Parcial' | 'Medio tiempo' | 'Turnos' | '';
  salario: number;
  jefeInmediato: string;
  eps: string;
  afp: string;
  arl: string;
  cajaCompensacion: string;
  activo: boolean;
  fechaCreacion?: string;
  fechaActualizacion?: string;
  salarioFormateado?: string;
}

export interface EmpleadoForm {
  nombre: string;
  tipoDocumento: 'Cédula' | 'Pasaporte' | 'Cédula Extranjería';
  documento: string;
  fechaNacimiento: string;
  nacionalidad: string;
  estadoCivil: 'Soltero' | 'Casado' | 'Divorciado' | 'Viudo' | 'Unión Libre' | '';
  direccion: string;
  ciudad: string;
  telefono: string;
  correo: string;
  cargo: string;
  departamento: string;
  tipoContrato: 'Término fijo' | 'Término indefinido' | 'Prestación de servicios' | 'Obra o labor' | '';
  fechaIngreso: string;
  jornada: 'Completa' | 'Parcial' | 'Medio tiempo' | 'Turnos' | '';
  salario: number | null;
  jefeInmediato: string;
  eps: string;
  afp: string;
  arl: string;
  cajaCompensacion: string;
}