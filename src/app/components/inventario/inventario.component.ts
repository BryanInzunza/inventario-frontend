import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { InventarioService, ApiResponse } from '../../services/inventario.service';
import { NotificacionService } from '../../services/notificacion.service';
import { InventarioItem } from '../../models/inventario.model';
import {
  ModalConfirmacionComponent,
  DetalleModal,
} from '../modal-confirmacion/modal-confirmacion.component';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ModalConfirmacionComponent],
  templateUrl: './inventario.component.html',
  styleUrl: './inventario.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventarioComponent implements OnInit, OnDestroy {
  articulos: InventarioItem[] = [];
  articulosCompletos: InventarioItem[] = [];
  formulario: FormGroup;
  cargando = false;
  formularioVisible = false;
  editandoSku: string | null = null;
  filtroBusquedaSku = '';
  modalEliminarVisible = false;
  articuloAEliminar: InventarioItem | null = null;

  private readonly MENSAJES = {
    CREADO: 'Artículo creado exitosamente',
    ACTUALIZADO: 'Artículo actualizado exitosamente',
    ELIMINADO: (articulo: InventarioItem) =>
      `Artículo eliminado: ${articulo.sku} - ${articulo.nombre}`,
    CANCELADO: (articulo: InventarioItem) => `Eliminación cancelada: ${articulo.sku}`,
    FORM_INVALIDO: 'Por favor completa todos los campos correctamente',
    ARTICULO_NO_ENCONTRADO: 'No se encontró artículo con ese SKU',
  };

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly inventarioService: InventarioService,
    private readonly notificacionService: NotificacionService,
    private readonly fb: FormBuilder,
    private readonly cdr: ChangeDetectorRef
  ) {
    this.formulario = this.fb.group({
      sku: ['', [Validators.required, Validators.minLength(2)]],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      cantidad: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    });
  }

  ngOnInit(): void {
    this.cargarInventario();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarInventario(): void {
    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .getInventario()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ApiResponse<InventarioItem[]>) => {
          this.articulos = response.data;
          this.articulosCompletos = response.data;
          this.cargando = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.cargando = false;
          this.cdr.markForCheck();
        },
      });
  }

  buscarPorSku(): void {
    const sku = this.filtroBusquedaSku.trim().toUpperCase();

    if (!sku) {
      this.articulos = this.articulosCompletos;
      this.cdr.markForCheck();
      return;
    }

    this.articulos = this.articulosCompletos.filter(
      (articulo) =>
        articulo.sku.toUpperCase().includes(sku) || articulo.nombre.toUpperCase().includes(sku)
    );
    this.cdr.markForCheck();
  }

  limpiarFiltro(): void {
    this.filtroBusquedaSku = '';
    this.articulos = this.articulosCompletos;
    this.cdr.markForCheck();
  }

  crearArticulo(): void {
    if (this.formulario.invalid) {
      this.notificacionService.advertencia(this.MENSAJES.FORM_INVALIDO);
      return;
    }

    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .createInventario(this.formulario.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificacionService.exito(this.MENSAJES.CREADO);
          this.cerrarFormulario();
          this.cargarInventario();
        },
        error: () => {
          this.cargando = false;
          this.cdr.markForCheck();
        },
      });
  }

  actualizarArticulo(): void {
    if (this.formulario.invalid || !this.editandoSku) {
      this.notificacionService.advertencia(this.MENSAJES.FORM_INVALIDO);
      return;
    }

    const articuloActualizado: InventarioItem = {
      sku: this.editandoSku,
      nombre: this.formulario.get('nombre')?.value,
      cantidad: this.formulario.get('cantidad')?.value,
    };

    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .updateInventario(this.editandoSku, articuloActualizado)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificacionService.exito(this.MENSAJES.ACTUALIZADO);
          this.cerrarFormulario();
          this.cargarInventario();
        },
        error: () => {
          this.cargando = false;
          this.cdr.markForCheck();
        },
      });
  }

  eliminarArticulo(articulo: InventarioItem): void {
    this.articuloAEliminar = articulo;
    this.modalEliminarVisible = true;
    this.cdr.markForCheck();
  }

  confirmarEliminacion(): void {
    if (!this.articuloAEliminar) return;

    const articulo = this.articuloAEliminar;
    this.cargando = true;
    this.cdr.markForCheck();

    this.inventarioService
      .deleteInventario(articulo.sku)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificacionService.exito(this.MENSAJES.ELIMINADO(articulo));

          if (this.editandoSku === articulo.sku) {
            this.cerrarFormulario();
          }

          this.cargando = false;
          this.modalEliminarVisible = false;
          this.articuloAEliminar = null;
          this.cargarInventario();
        },
        error: () => {
          this.cargando = false;
          this.modalEliminarVisible = false;
          this.articuloAEliminar = null;
          this.cdr.detectChanges();
        },
      });
  }

  cancelarEliminacion(): void {
    if (this.articuloAEliminar) {
      this.notificacionService.info(this.MENSAJES.CANCELADO(this.articuloAEliminar));
    }
    this.modalEliminarVisible = false;
    this.articuloAEliminar = null;
    this.cdr.markForCheck();
  }

  obtenerDetallesModal(): DetalleModal[] {
    if (!this.articuloAEliminar) return [];

    return [
      { label: 'SKU', value: this.articuloAEliminar.sku },
      { label: 'Nombre', value: this.articuloAEliminar.nombre },
      { label: 'Cantidad', value: this.articuloAEliminar.cantidad.toString(), destacado: true },
    ];
  }

  editarArticulo(articulo: InventarioItem): void {
    this.editandoSku = articulo.sku;
    this.formulario.patchValue({
      sku: articulo.sku,
      nombre: articulo.nombre,
      cantidad: articulo.cantidad,
    });
    this.formulario.get('sku')?.disable();
    this.formularioVisible = true;
    this.cdr.markForCheck();
    this.enfocarCampo();
  }

  abrirFormularioNuevo(): void {
    this.editandoSku = null;
    this.formulario.reset();
    this.formulario.get('sku')?.enable();
    this.formularioVisible = true;
    this.cdr.markForCheck();
    this.enfocarCampo();
  }

  cerrarFormulario(): void {
    this.formularioVisible = false;
    this.editandoSku = null;
    this.formulario.reset();
    this.formulario.get('sku')?.enable();
    this.cargando = false;
    this.cdr.markForCheck();
  }

  guardar(): void {
    if (this.editandoSku) {
      this.actualizarArticulo();
    } else {
      this.crearArticulo();
    }
  }

  private enfocarCampo(): void {
    setTimeout(() => {
      const input = document.getElementById('inventario-sku-input') as HTMLInputElement;
      if (input) {
        input.focus();
        if (this.editandoSku) input.select();
      }
    }, 100);
  }
}
