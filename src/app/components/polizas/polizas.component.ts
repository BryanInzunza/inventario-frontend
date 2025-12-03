import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
} from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { InventarioService, ApiResponse } from '../../services/inventario.service';
import { NotificacionService } from '../../services/notificacion.service';
import { Poliza, PolizaCreateUpdate } from '../../models/poliza.model';
import { Empleado } from '../../models/empleado.model';
import { InventarioItem } from '../../models/inventario.model';
import {
  ModalConfirmacionComponent,
  DetalleModal,
} from '../modal-confirmacion/modal-confirmacion.component';

@Component({
  selector: 'app-polizas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ModalConfirmacionComponent],
  templateUrl: './polizas.component.html',
  styleUrl: './polizas.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolizasComponent implements OnInit, OnDestroy {
  polizas: Poliza[] = [];
  polizasCompletas: Poliza[] = [];
  empleados: Empleado[] = [];
  items: InventarioItem[] = [];
  formulario!: FormGroup;
  cargando = false;
  formularioVisible = false;
  editandoId: number | null = null;
  filtroBusquedaId = '';
  modalEliminarVisible = false;
  polizaAEliminar: Poliza | null = null;

  private readonly MENSAJES = {
    CREADA: 'Póliza creada exitosamente',
    ACTUALIZADA: 'Póliza actualizada exitosamente',
    ELIMINADA: 'Póliza eliminada',
    CANCELADO: 'Operación cancelada',
    FORM_INVALIDO: 'Por favor completa todos los campos correctamente',
    POLIZA_NO_ENCONTRADA: 'Póliza no encontrada',
    STOCK_INSUFICIENTE: 'No hay suficiente stock disponible',
  };

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly inventarioService: InventarioService,
    private readonly notificacionService: NotificacionService,
    private readonly fb: FormBuilder,
    private readonly cdr: ChangeDetectorRef
  ) {
    this.formulario = this.fb.group({
      idEmpleado: ['', [Validators.required]],
      sku: ['', [Validators.required]],
      cantidad: ['', [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    });
  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarDatos(): void {
    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .getPolizas()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ApiResponse<Poliza[]>) => {
          this.polizas = response.data;
          this.polizasCompletas = response.data;
          this.cargando = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.cargando = false;
          this.cdr.markForCheck();
        },
      });

    this.inventarioService
      .getEmpleados()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ApiResponse<Empleado[]>) => {
          this.empleados = response.data;
          this.cdr.markForCheck();
        },
      });

    this.inventarioService
      .getInventario()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ApiResponse<InventarioItem[]>) => {
          this.items = response.data;
          this.cdr.markForCheck();
        },
      });
  }

  buscarPorId(): void {
    const id = this.filtroBusquedaId.trim();

    if (!id) {
      this.polizas = this.polizasCompletas;
      this.cdr.markForCheck();
      return;
    }

    this.polizas = this.polizasCompletas.filter((poliza) =>
      poliza.idPoliza.toString().includes(id)
    );
    this.cdr.markForCheck();
  }

  crearPoliza(): void {
    if (this.formulario.invalid) {
      this.notificacionService.advertencia(this.MENSAJES.FORM_INVALIDO);
      return;
    }

    const idEmpleado = parseInt(this.formulario.get('idEmpleado')?.value, 10);
    const sku = this.formulario.get('sku')?.value;
    const cantidad = parseInt(this.formulario.get('cantidad')?.value, 10);

    const articulo = this.items.find((i) => i.sku === sku);
    if (!articulo) {
      this.notificacionService.error('Artículo no encontrado');
      return;
    }

    if (cantidad > articulo.cantidad) {
      this.notificacionService.advertencia(
        `${this.MENSAJES.STOCK_INSUFICIENTE}. Disponible: ${articulo.cantidad}`
      );
      return;
    }

    const nuevaPoliza = { idEmpleado, sku, cantidad };

    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .createPoliza(nuevaPoliza)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificacionService.exito(this.MENSAJES.CREADA);
          this.cargarDatos();
          this.cerrarFormulario();
        },
        error: () => {
          this.cargando = false;
          this.cdr.markForCheck();
        },
      });
  }

  actualizarPoliza(): void {
    if (this.formulario.invalid || !this.editandoId) {
      this.notificacionService.advertencia(this.MENSAJES.FORM_INVALIDO);
      return;
    }

    const idEmpleado = parseInt(this.formulario.get('idEmpleado')?.value, 10);
    const sku = this.formulario.get('sku')?.value;
    const cantidadNueva = parseInt(this.formulario.get('cantidad')?.value, 10);

    const polizaActual = this.polizasCompletas.find((p) => p.idPoliza === this.editandoId);
    if (!polizaActual) {
      this.notificacionService.error(this.MENSAJES.POLIZA_NO_ENCONTRADA);
      return;
    }

    const skuHaCambiado = sku !== polizaActual.inventario.sku;

    if (skuHaCambiado) {
      const nuevoArticulo = this.items.find((i) => i.sku === sku);
      if (!nuevoArticulo) {
        this.notificacionService.error('Artículo no encontrado');
        return;
      }

      if (nuevoArticulo.cantidad < cantidadNueva) {
        this.notificacionService.advertencia(
          `${this.MENSAJES.STOCK_INSUFICIENTE} en el nuevo artículo. Disponible: ${nuevoArticulo.cantidad}`
        );
        return;
      }
    } else {
      const diferencia = cantidadNueva - polizaActual.cantidad;

      if (diferencia > 0) {
        const articuloActual = this.items.find((i) => i.sku === sku);
        if (!articuloActual) {
          this.notificacionService.error('Artículo no encontrado');
          return;
        }

        if (articuloActual.cantidad < diferencia) {
          this.notificacionService.advertencia(
            `${this.MENSAJES.STOCK_INSUFICIENTE}. Disponible: ${articuloActual.cantidad}, necesitas ${diferencia} adicionales`
          );
          return;
        }
      }
    }

    const polizaActualizada: PolizaCreateUpdate = {
      idEmpleado,
      sku,
      cantidad: cantidadNueva,
    };

    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .updatePoliza(this.editandoId, polizaActualizada)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificacionService.exito(this.MENSAJES.ACTUALIZADA);
          this.cargarDatos();
          this.cerrarFormulario();
        },
        error: () => {
          this.cargando = false;
          this.cdr.markForCheck();
        },
      });
  }

  eliminarPoliza(poliza: Poliza): void {
    this.polizaAEliminar = poliza;
    this.modalEliminarVisible = true;
    this.cdr.markForCheck();
  }

  confirmarEliminacion(): void {
    if (!this.polizaAEliminar) return;

    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .deletePoliza(this.polizaAEliminar.idPoliza)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificacionService.exito(this.MENSAJES.ELIMINADA);
          this.cargando = false;
          this.modalEliminarVisible = false;
          this.polizaAEliminar = null;
          this.cargarDatos();
        },
        error: () => {
          this.cargando = false;
          this.modalEliminarVisible = false;
          this.polizaAEliminar = null;
          this.cdr.detectChanges();
        },
      });
  }

  cancelarEliminacion(): void {
    this.modalEliminarVisible = false;
    this.polizaAEliminar = null;
    this.notificacionService.info(this.MENSAJES.CANCELADO);
    this.cdr.markForCheck();
  }

  obtenerDetallesModal(): DetalleModal[] {
    if (!this.polizaAEliminar) return [];

    return [
      { label: 'ID', value: this.polizaAEliminar.idPoliza.toString() },
      { label: 'Empleado', value: this.obtenerNombreEmpleado(this.polizaAEliminar) },
      { label: 'Artículo', value: this.obtenerNombreArticulo(this.polizaAEliminar) },
      { label: 'SKU', value: this.obtenerSku(this.polizaAEliminar) },
      { label: 'Cantidad', value: this.polizaAEliminar.cantidad.toString(), destacado: true },
    ];
  }

  editarPoliza(poliza: Poliza): void {
    this.editandoId = poliza.idPoliza;
    this.formulario.patchValue({
      idEmpleado: poliza.empleado.idEmpleado,
      sku: poliza.inventario.sku,
      cantidad: poliza.cantidad,
    });
    this.formularioVisible = true;
    this.cdr.markForCheck();
    this.enfocarCampo('idEmpleado');
  }

  abrirFormularioNuevo(): void {
    this.editandoId = null;
    this.formulario.reset();
    this.formularioVisible = true;
    this.cdr.markForCheck();
    this.enfocarCampo('idEmpleado');
  }

  cerrarFormulario(): void {
    this.formulario.reset();
    this.editandoId = null;
    this.formularioVisible = false;
    this.cargando = false;
    this.cdr.markForCheck();
  }

  guardar(): void {
    if (this.editandoId) {
      this.actualizarPoliza();
    } else {
      this.crearPoliza();
    }
  }

  obtenerNombreEmpleado(poliza: Poliza): string {
    return `${poliza.empleado.nombre} ${poliza.empleado.apellido}`;
  }

  obtenerNombreArticulo(poliza: Poliza): string {
    return poliza.inventario.nombre;
  }

  obtenerSku(poliza: Poliza): string {
    return poliza.inventario.sku;
  }

  formatearFecha(fecha?: string): string {
    if (!fecha) return '-';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private enfocarCampo(nombreCampo: string): void {
    setTimeout(() => {
      const input = document.querySelector(`[formControlName="${nombreCampo}"]`) as HTMLElement;
      if (input) {
        input.focus();
      }
    }, 100);
  }
}
