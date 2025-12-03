import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface DetalleModal {
  readonly label: string;
  readonly value: string;
  readonly destacado?: boolean;
}

@Component({
  selector: 'app-modal-confirmacion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal-confirmacion.component.html',
  styleUrl: './modal-confirmacion.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalConfirmacionComponent {
  @Input() visible = false;
  @Input() titulo = 'Confirmar Eliminación';
  @Input() mensaje = '¿Estás seguro de que deseas eliminar este elemento?';
  @Input() detalles: DetalleModal[] = [];
  @Input() nota?: string;
  @Input() cargando = false;

  @Output() readonly confirmar = new EventEmitter<void>();
  @Output() readonly cancelar = new EventEmitter<void>();

  onConfirmar(): void {
    if (!this.cargando) {
      this.confirmar.emit();
    }
  }

  onCancelar(): void {
    if (!this.cargando) {
      this.cancelar.emit();
    }
  }

  onBackdropClick(): void {
    this.onCancelar();
  }

  obtenerClaseDetalle(detalle: DetalleModal): string {
    if (detalle.destacado) {
      return 'text-red-600 font-bold';
    }
    if (detalle.label.includes('SKU')) {
      return 'text-gray-800 font-mono text-sm';
    }
    return 'text-gray-800';
  }
}
