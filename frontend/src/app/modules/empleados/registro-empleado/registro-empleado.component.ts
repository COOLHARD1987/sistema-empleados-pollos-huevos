import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EmpleadoService } from '../../../core/services/empleado.service';

@Component({
  selector: 'app-registro-empleado',
  templateUrl: './registro-empleado.component.html',
  styleUrls: ['./registro-empleado.component.css']
})
export class RegistroEmpleadoComponent implements OnInit {
  empleadoForm: FormGroup;
  loading: boolean = false;
  error: string = '';
  success: string = '';
  esEdicion: boolean = false;
  empleadoId: string = '';

  constructor(
    private fb: FormBuilder,
    private empleadoService: EmpleadoService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.empleadoForm = this.createForm();
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.esEdicion = true;
        this.empleadoId = params['id'];
        this.cargarEmpleado(params['id']);
      }
    });
  }

  createForm(): FormGroup {
    return this.fb.group({
      // Datos Personales
      nombre: ['', Validators.required],
      tipoDocumento: ['Cédula', Validators.required],
      documento: ['', [Validators.required, Validators.minLength(5)]],
      fechaNacimiento: ['', Validators.required],
      nacionalidad: ['Colombiana'],
      estadoCivil: ['Soltero'],

      // Contacto
      direccion: [''],
      ciudad: [''],
      telefono: [''],
      correo: ['', Validators.email],

      // Información Laboral
      cargo: ['', Validators.required],
      departamento: ['', Validators.required],
      tipoContrato: ['Término fijo'],
      fechaIngreso: ['', Validators.required],
      jornada: ['Completa'],
      salario: [null, [Validators.required, Validators.min(0)]],
      jefeInmediato: [''],

      // Seguridad Social
      eps: [''],
      afp: [''],
      arl: [''],
      cajaCompensacion: ['']
    });
  }

  cargarEmpleado(id: string): void {
    this.loading = true;
    this.empleadoService.obtenerEmpleadoPorId(id).subscribe({
      next: (response) => {
        if (response.success) {
          const empleado = response.data;
          const empleadoFormateado = {
            ...empleado,
            fechaNacimiento: this.formatearFechaParaInput(empleado.fechaNacimiento),
            fechaIngreso: this.formatearFechaParaInput(empleado.fechaIngreso)
          };

          this.empleadoForm.patchValue(empleadoFormateado);
        } else {
          this.error = 'Error al cargar empleado';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error de conexión';
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.empleadoForm.invalid) {
      this.marcarControlesComoSucios();
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    const empleadoData = this.empleadoForm.value;

    if (this.esEdicion) {
      this.empleadoService.actualizarEmpleado(this.empleadoId, empleadoData).subscribe({
        next: (response) => {
          if (response.success) {
            this.success = 'Empleado actualizado exitosamente';
            setTimeout(() => {
              this.router.navigate(['/empleados/lista']);
            }, 2000);
          } else {
            this.error = response.error || 'Error al actualizar';
          }
          this.loading = false;
        },
        error: (err) => {
          this.error = err.error?.error || 'Error de conexión';
          this.loading = false;
        }
      });
    } else {
      this.empleadoService.crearEmpleado(empleadoData).subscribe({
        next: (response) => {
          if (response.success) {
            this.success = 'Empleado registrado exitosamente';
            this.empleadoForm.reset();
            setTimeout(() => {
              this.router.navigate(['/empleados/lista']);
            }, 2000);
          } else {
            this.error = response.error || 'Error al registrar';
          }
          this.loading = false;
        },
        error: (err) => {
          this.error = err.error?.error || 'Error de conexión';
          this.loading = false;
        }
      });
    }
  }

  private marcarControlesComoSucios(): void {
    Object.keys(this.empleadoForm.controls).forEach(key => {
      const control = this.empleadoForm.get(key);
      if (control?.invalid) {
        control.markAsTouched();
      }
    });
  }

  private formatearFechaParaInput(fecha: string): string {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toISOString().split('T')[0];
  }

  get titulo(): string {
    return this.esEdicion ? 'Editar Empleado' : 'Registrar Nuevo Empleado';
  }

  get textoBoton(): string {
    return this.esEdicion ? 'Actualizar Empleado' : 'Registrar Empleado';
  }

  onCancel(): void {
    this.router.navigate(['/empleados/lista']);
  }
}