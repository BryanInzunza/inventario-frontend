import { Empleado } from './empleado.model';
import { InventarioItem } from './inventario.model';

export interface Poliza {
  readonly idPoliza: number;
  readonly empleado: Empleado;
  readonly inventario: InventarioItem;
  readonly cantidad: number;
  readonly fecha?: string;
}

export interface PolizaCreateUpdate {
  idEmpleado?: number;
  sku: string;
  cantidad: number;
}
