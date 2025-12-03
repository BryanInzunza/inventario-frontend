import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { InventarioService, ApiResponse } from '../../services/inventario.service';
import { NotificacionService } from '../../services/notificacion.service';
import { Empleado } from '../../models/empleado.model';
import {
  ModalConfirmacionComponent,
  DetalleModal,
} from '../modal-confirmacion/modal-confirmacion.component';

function soloLetras(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const valor = String(control.value).trim();
  const soloLetrasPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
  return soloLetrasPattern.test(valor) ? null : { noSoloLetras: true };
}

@Component({
  selector: 'app-empleados',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ModalConfirmacionComponent],
  templateUrl: './empleados.component.html',
  styleUrl: './empleados.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmpleadosComponent implements OnInit, OnDestroy {
  empleados: Empleado[] = [];
  formulario: FormGroup;
  cargando = false;
  formularioVisible = false;
  editandoId: number | null = null;
  filtroBusquedaId = '';
  modalEliminarVisible = false;
  empleadoAEliminar: Empleado | null = null;

  private readonly MENSAJES = {
    CREADO: 'Empleado creado exitosamente',
    ACTUALIZADO: 'Empleado actualizado exitosamente',
    ELIMINADO: (e: Empleado) => `Empleado eliminado: ${e.nombre} ${e.apellido} (${e.puesto})`,
    CANCELADO: (e: Empleado) => `Eliminación cancelada: ${e.nombre} ${e.apellido}`,
    FORM_INVALIDO: 'Por favor completa todos los campos correctamente',
    EMPLEADO_NO_ENCONTRADO: 'No se encontró empleado con ese ID',
  };

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly inventarioService: InventarioService,
    private readonly notificacionService: NotificacionService,
    private readonly fb: FormBuilder,
    private readonly cdr: ChangeDetectorRef
  ) {
    this.formulario = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2), soloLetras]],
      apellido: ['', [Validators.required, Validators.minLength(2), soloLetras]],
      puesto: ['', [Validators.required, Validators.minLength(2), soloLetras]],
    });
  }

  ngOnInit(): void {
    this.cargarEmpleados();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarEmpleados(): void {
    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .getEmpleados()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ApiResponse<Empleado[]>) => {
          this.empleados = response.data;
          this.cargando = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.cargando = false;
          this.cdr.markForCheck();
        },
      });
  }

  buscarPorId(): void {
    const idString = String(this.filtroBusquedaId).trim();
    const id = parseInt(idString, 10);

    if (!idString || isNaN(id) || id <= 0) {
      this.notificacionService.advertencia('Por favor ingresa un ID válido');
      return;
    }

    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .getEmpleadoById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ApiResponse<Empleado>) => {
          this.empleados = [response.data];
          this.cargando = false;
          this.cdr.markForCheck();
          this.notificacionService.exito(
            `Empleado encontrado: ${response.data.nombre} ${response.data.apellido}`
          );
        },
        error: () => {
          this.empleados = [];
          this.cargando = false;
          this.cdr.markForCheck();
          this.notificacionService.error(this.MENSAJES.EMPLEADO_NO_ENCONTRADO);
        },
      });
  }

  limpiarFiltro(): void {
    this.filtroBusquedaId = '';
    this.cargarEmpleados();
  }

  crearEmpleado(): void {
    if (this.formulario.invalid) {
      this.notificacionService.advertencia(this.MENSAJES.FORM_INVALIDO);
      return;
    }

    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .createEmpleado(this.formulario.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificacionService.exito(this.MENSAJES.CREADO);
          this.cerrarFormulario();
          this.cargarEmpleados();
        },
        error: () => {
          this.cargando = false;
          this.cdr.markForCheck();
        },
      });
  }

  actualizarEmpleado(): void {
    if (this.formulario.invalid || !this.editandoId) {
      this.notificacionService.advertencia(this.MENSAJES.FORM_INVALIDO);
      return;
    }

    const empleadoActualizado: Empleado = {
      idEmpleado: this.editandoId,
      ...this.formulario.value,
    };

    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .updateEmpleado(this.editandoId, empleadoActualizado)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificacionService.exito(this.MENSAJES.ACTUALIZADO);
          this.cerrarFormulario();
          this.cargarEmpleados();
        },
        error: () => {
          this.cargando = false;
          this.cdr.markForCheck();
        },
      });
  }

  eliminarEmpleado(empleado: Empleado): void {
    this.empleadoAEliminar = empleado;
    this.modalEliminarVisible = true;
    this.cdr.markForCheck();
  }

  confirmarEliminacion(): void {
    if (!this.empleadoAEliminar) return;

    const empleado = this.empleadoAEliminar;
    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .deleteEmpleado(empleado.idEmpleado)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificacionService.exito(this.MENSAJES.ELIMINADO(empleado));

          if (this.editandoId === empleado.idEmpleado) {
            this.cerrarFormulario();
          }

          this.cargando = false;
          this.modalEliminarVisible = false;
          this.empleadoAEliminar = null;
          this.cargarEmpleados();
        },
        error: () => {
          this.cargando = false;
          this.modalEliminarVisible = false;
          this.empleadoAEliminar = null;
          this.cdr.detectChanges();
        },
      });
  }

  cancelarEliminacion(): void {
    if (this.empleadoAEliminar) {
      this.notificacionService.info(this.MENSAJES.CANCELADO(this.empleadoAEliminar));
    }
    this.modalEliminarVisible = false;
    this.empleadoAEliminar = null;
    this.cdr.markForCheck();
  }

  obtenerDetallesModal(): DetalleModal[] {
    if (!this.empleadoAEliminar) return [];

    return [
      { label: 'ID', value: this.empleadoAEliminar.idEmpleado.toString() },
      { label: 'Nombre', value: this.empleadoAEliminar.nombre },
      { label: 'Apellido', value: this.empleadoAEliminar.apellido },
      { label: 'Puesto', value: this.empleadoAEliminar.puesto, destacado: true },
    ];
  }

  editarEmpleado(empleado: Empleado): void {
    this.editandoId = empleado.idEmpleado;
    this.formulario.patchValue({
      nombre: empleado.nombre,
      apellido: empleado.apellido,
      puesto: empleado.puesto,
    });
    this.formularioVisible = true;
    this.cdr.markForCheck();
    this.enfocarCampoNombre();
  }

  abrirFormularioNuevo(): void {
    this.editandoId = null;
    this.formulario.reset();
    this.formularioVisible = true;
    this.cdr.markForCheck();
    this.enfocarCampoNombre();
  }

  cerrarFormulario(): void {
    this.formularioVisible = false;
    this.editandoId = null;
    this.formulario.reset();
    this.cargando = false;
    this.cdr.markForCheck();
  }

  guardar(): void {
    if (this.editandoId) {
      this.actualizarEmpleado();
    } else {
      this.crearEmpleado();
    }
  }

  private enfocarCampoNombre(): void {
    setTimeout(() => {
      const input = document.getElementById('empleado-nombre-input') as HTMLInputElement;
      if (input) {
        input.focus();
        if (this.editandoId) input.select();
      }
    }, 100);
  }
}
