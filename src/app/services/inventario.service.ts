import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Empleado } from '../models/empleado.model';
import { InventarioItem } from '../models/inventario.model';
import { Poliza, PolizaCreateUpdate } from '../models/poliza.model';

export interface ApiResponse<T> {
  readonly meta: {
    readonly status: string;
    readonly message?: string;
  };
  readonly data: T;
}

@Injectable({
  providedIn: 'root',
})
export class InventarioService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  getEmpleados(): Observable<ApiResponse<Empleado[]>> {
    return this.http.get<ApiResponse<Empleado[]>>(`${this.apiUrl}/empleados`);
  }

  getEmpleadoById(id: number): Observable<ApiResponse<Empleado>> {
    return this.http.get<ApiResponse<Empleado>>(`${this.apiUrl}/empleados/${id}`);
  }

  createEmpleado(data: Omit<Empleado, 'idEmpleado'>): Observable<ApiResponse<Empleado>> {
    return this.http.post<ApiResponse<Empleado>>(`${this.apiUrl}/empleados`, data);
  }

  updateEmpleado(id: number, data: Empleado): Observable<ApiResponse<Empleado>> {
    return this.http.put<ApiResponse<Empleado>>(`${this.apiUrl}/empleados/${id}`, data);
  }

  deleteEmpleado(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/empleados/${id}`);
  }

  getInventario(): Observable<ApiResponse<InventarioItem[]>> {
    return this.http.get<ApiResponse<InventarioItem[]>>(`${this.apiUrl}/inventario`);
  }

  getInventarioBySku(sku: string): Observable<ApiResponse<InventarioItem>> {
    return this.http.get<ApiResponse<InventarioItem>>(`${this.apiUrl}/inventario/${sku}`);
  }

  createInventario(data: InventarioItem): Observable<ApiResponse<InventarioItem>> {
    return this.http.post<ApiResponse<InventarioItem>>(`${this.apiUrl}/inventario`, data);
  }

  updateInventario(sku: string, data: InventarioItem): Observable<ApiResponse<InventarioItem>> {
    return this.http.put<ApiResponse<InventarioItem>>(`${this.apiUrl}/inventario/${sku}`, data);
  }

  deleteInventario(sku: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/inventario/${sku}`);
  }

  getPolizas(): Observable<ApiResponse<Poliza[]>> {
    return this.http.get<ApiResponse<Poliza[]>>(`${this.apiUrl}/polizas`);
  }

  getPolizaById(id: number): Observable<ApiResponse<Poliza>> {
    return this.http.get<ApiResponse<Poliza>>(`${this.apiUrl}/polizas/${id}`);
  }

  createPoliza(data: PolizaCreateUpdate): Observable<ApiResponse<Poliza>> {
    return this.http.post<ApiResponse<Poliza>>(`${this.apiUrl}/polizas`, data);
  }

  updatePoliza(id: number, data: PolizaCreateUpdate): Observable<ApiResponse<Poliza>> {
    return this.http.put<ApiResponse<Poliza>>(`${this.apiUrl}/polizas/${id}`, data);
  }

  deletePoliza(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/polizas/${id}`);
  }
}
