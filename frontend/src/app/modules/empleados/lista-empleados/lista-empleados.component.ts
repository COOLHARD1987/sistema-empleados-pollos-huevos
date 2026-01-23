import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Empleado } from '../../../core/models/empleado.model';
import { EmpleadoService } from '../../../core/services/empleado.service';

@Component({
  selector: 'app-lista-empleados',
  templateUrl: './lista-empleados.component.html',
  styleUrls: ['./lista-empleados.component.css']
})
export class ListaEmpleadosComponent implements OnInit {
  empleados: Empleado[] = [];
  mostrarModal: boolean = false;
  empleadoEditandoIndex: number = -1;
  formularioEdicion: FormGroup;
  fechaActual: Date = new Date();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private empleadoService: EmpleadoService
  ) {
    this.formularioEdicion = this.crearFormularioEdicion();
  }

  ngOnInit(): void {
    console.log("🚀 INICIANDO LISTA DE EMPLEADOS...");
    this.cargarEmpleados();
  }

  crearFormularioEdicion(): FormGroup {
    return this.fb.group({
      nombre: ['', Validators.required],
      tipoDocumento: ['Cédula', Validators.required],
      documento: ['', Validators.required],
      fechaNacimiento: ['', Validators.required],
      nacionalidad: ['Colombiana', Validators.required],
      estadoCivil: ['Soltero', Validators.required],
      direccion: ['', Validators.required],
      ciudad: ['', Validators.required],
      telefono: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      cargo: ['', Validators.required],
      departamento: ['', Validators.required],
      tipoContrato: ['Término fijo', Validators.required],
      fechaIngreso: ['', Validators.required],
      jornada: ['Completa', Validators.required],
      salario: [0, [Validators.required, Validators.min(0)]],
      jefeInmediato: ['', Validators.required],
      eps: ['', Validators.required],
      afp: ['', Validators.required],
      arl: ['', Validators.required],
      cajaCompensacion: ['', Validators.required]
    });
  }

  cargarEmpleados(): void {
    console.log("=== DIAGNÓSTICO LISTA EMPLEADOS ===");
    
    this.empleadoService.obtenerEmpleados().subscribe({
      next: (response) => {
        if (response.success) {
          this.empleados = response.data;
          console.log('Empleados cargados:', this.empleados.length);
          
          this.empleados.forEach((emp, index) => {
            console.log(`Empleado ${index + 1}:`, emp);
          });
          
          if (this.empleados.length === 0) {
            console.log("❌ No hay empleados registrados");
          } else {
            console.log("✅ Empleados encontrados, creando tabla...");
          }
        } else {
          console.error('Error al cargar empleados:', response);
        }
        console.log("=== FIN DIAGNÓSTICO ===");
        console.log("✅ LISTA DE EMPLEADOS CARGADA - Lista para usar");
      },
      error: (err) => {
        console.error('Error de conexión:', err);
      }
    });
  }

  editarEmpleado(index: number): void {
    console.log("📝 Editando empleado índice:", index);
    this.empleadoEditandoIndex = index;
    const empleado = this.empleados[index];
    
    console.log("Datos del empleado a editar:", empleado);
    
    this.formularioEdicion.patchValue({
      nombre: empleado.nombre || '',
      tipoDocumento: empleado.tipoDocumento || 'Cédula',
      documento: empleado.documento || '',
      fechaNacimiento: empleado.fechaNacimiento || '',
      nacionalidad: empleado.nacionalidad || 'Colombiana',
      estadoCivil: empleado.estadoCivil || 'Soltero',
      direccion: empleado.direccion || '',
      ciudad: empleado.ciudad || '',
      telefono: empleado.telefono || '',
      correo: empleado.correo || '',
      cargo: empleado.cargo || '',
      departamento: empleado.departamento || '',
      tipoContrato: empleado.tipoContrato || 'Término fijo',
      fechaIngreso: empleado.fechaIngreso || '',
      jornada: empleado.jornada || 'Completa',
      salario: empleado.salario || 0,
      jefeInmediato: empleado.jefeInmediato || '',
      eps: empleado.eps || '',
      afp: empleado.afp || '',
      arl: empleado.arl || '',
      cajaCompensacion: empleado.cajaCompensacion || ''
    });
    
    this.mostrarModal = true;
  }

  eliminarEmpleado(index: number): void {
    const empleado = this.empleados[index];
    if (confirm(`¿Está seguro de eliminar a ${empleado.nombre}?`)) {
      if (empleado.id) {
        this.empleadoService.eliminarEmpleado(empleado.id).subscribe({
          next: (response) => {
            if (response.success) {
              this.empleados.splice(index, 1);
              console.log(`✅ Empleado eliminado: ${empleado.nombre}`);
              alert('✅ Empleado eliminado correctamente');
            } else {
              console.error('Error al eliminar:', response);
              alert('❌ Error al eliminar empleado');
            }
          },
          error: (err) => {
            console.error('Error de conexión:', err);
            alert('❌ Error de conexión al servidor');
          }
        });
      }
    }
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.empleadoEditandoIndex = -1;
    this.formularioEdicion.reset();
    console.log("❌ Modal cerrado");
  }

  guardarCambios(): void {
    if (this.formularioEdicion.invalid) {
      this.marcarControlesComoSucios();
      return;
    }

    if (this.empleadoEditandoIndex === -1) {
      console.error('Error: No hay empleado seleccionado para editar');
      return;
    }

    const empleado = this.empleados[this.empleadoEditandoIndex];
    const datosActualizados = this.formularioEdicion.value;

    console.log("💾 Guardando cambios del empleado:", this.empleadoEditandoIndex);
    console.log("Datos actualizados:", datosActualizados);

    if (empleado.id) {
      this.empleadoService.actualizarEmpleado(empleado.id, datosActualizados).subscribe({
        next: (response) => {
          if (response.success) {
            console.log("✅ Empleado actualizado en backend");
            this.empleados[this.empleadoEditandoIndex] = { ...empleado, ...datosActualizados };
            this.cargarEmpleados();
            this.cerrarModal();
            alert("✅ Empleado actualizado correctamente");
          } else {
            console.error('Error al actualizar:', response);
            alert('❌ Error al actualizar empleado');
          }
        },
        error: (err) => {
          console.error('Error de conexión:', err);
          alert('❌ Error de conexión al servidor');
        }
      });
    }
  }

  private marcarControlesComoSucios(): void {
    Object.keys(this.formularioEdicion.controls).forEach(key => {
      const control = this.formularioEdicion.get(key);
      if (control?.invalid) {
        control.markAsTouched();
      }
    });
  }

  recargarDatos(): void {
    console.log("🔄 Forzando recarga de datos...");
    this.cargarEmpleados();
  }
}