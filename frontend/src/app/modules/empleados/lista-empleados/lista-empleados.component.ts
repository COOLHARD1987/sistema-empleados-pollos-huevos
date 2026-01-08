import { Component, OnInit } from '@angular/core';
import { EmpleadoService, EmpleadoListResponse } from '../../../core/services/empleado.service';
import { Empleado } from '../../../core/models/empleado.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-lista-empleados',
  templateUrl: './lista-empleados.component.html',
  styleUrls: ['./lista-empleados.component.css']
})
export class ListaEmpleadosComponent implements OnInit {
  empleados: Empleado[] = [];
  loading: boolean = true;
  error: string = '';
  success: string = '';
  totalEmpleados: number = 0;
  paginaActual: number = 1;
  itemsPorPagina: number = 10;
  busqueda: string = '';
  departamentoFiltro: string = '';

  constructor(
    private empleadoService: EmpleadoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarEmpleados();
  }

  cargarEmpleados(): void {
    this.loading = true;
    this.error = '';
    this.success = '';

    const params: any = {
      page: this.paginaActual,
      limit: this.itemsPorPagina
    };

    if (this.busqueda) {
      params.search = this.busqueda;
    }

    if (this.departamentoFiltro) {
      params.departamento = this.departamentoFiltro;
    }

    this.empleadoService.obtenerEmpleados(params).subscribe({
      next: (response: EmpleadoListResponse) => {
        if (response.success) {
          this.empleados = response.data;
          this.totalEmpleados = response.pagination.total;
        } else {
          this.error = 'Error al cargar empleados';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error de conexión con el servidor';
        this.loading = false;
        console.error('Error:', err);
      }
    });
  }

  buscarEmpleados(): void {
    this.paginaActual = 1;
    this.cargarEmpleados();
  }

  cambiarPagina(pagina: number): void {
    this.paginaActual = pagina;
    this.cargarEmpleados();
  }

  limpiarFiltros(): void {
    this.busqueda = '';
    this.departamentoFiltro = '';
    this.paginaActual = 1;
    this.cargarEmpleados();
  }

  editarEmpleado(id: string): void {
    this.router.navigate(['/empleados/editar', id]);
  }

  eliminarEmpleado(id: string): void {
    if (confirm('¿Está seguro de desactivar este empleado?')) {
      this.empleadoService.eliminarEmpleado(id).subscribe({
        next: (response) => {
          if (response.success) {
            this.success = 'Empleado desactivado correctamente';
            this.cargarEmpleados();
          } else {
            this.error = 'Error al desactivar empleado';
          }
        },
        error: (err) => {
          this.error = 'Error de conexión';
        }
      });
    }
  }

  getTotalPaginas(): number {
    return Math.ceil(this.totalEmpleados / this.itemsPorPagina);
  }

  getNumeroPaginas(): number[] {
    const totalPaginas = this.getTotalPaginas();
    const paginas: number[] = [];
    
    const inicio = Math.max(1, this.paginaActual - 2);
    const fin = Math.min(totalPaginas, this.paginaActual + 2);
    
    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }
    
    return paginas;
  }

  formatearFecha(fecha: string): string {
    if (!fecha) return 'N/A';
    try {
      return new Date(fecha).toLocaleDateString('es-CO');
    } catch {
      return fecha;
    }
  }

  formatearSalario(salario: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(salario);
  }

  exportarCSV(): void {
    this.success = 'Exportando datos...';
    
    const csvRows = [];
    const headers = ['Nombre', 'Documento', 'Cargo', 'Departamento', 'Salario', 'Estado'];
    csvRows.push(headers.join(','));

    this.empleados.forEach(emp => {
      const row = [
        `"${emp.nombre}"`,
        emp.documento,
        `"${emp.cargo}"`,
        `"${emp.departamento}"`,
        this.formatearSalario(emp.salario),
        emp.activo ? 'Activo' : 'Inactivo'
      ];
      csvRows.push(row.join(','));
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `empleados_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    
    this.success = 'Datos exportados correctamente';
  }
}