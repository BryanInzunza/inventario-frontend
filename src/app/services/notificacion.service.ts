import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export type TipoNotificacion = 'exito' | 'error' | 'info' | 'advertencia';

export interface Notificacion {
  readonly id: string;
  readonly mensaje: string;
  readonly tipo: TipoNotificacion;
  readonly duracion: number;
}

@Injectable({
  providedIn: 'root',
})
export class NotificacionService {
  readonly notificaciones$ = new Subject<Notificacion>();

  exito(mensaje: string, duracion = 3000): void {
    this.mostrar(mensaje, 'exito', duracion);
  }

  error(mensaje: string, duracion = 5000): void {
    this.mostrar(mensaje, 'error', duracion);
  }

  info(mensaje: string, duracion = 3000): void {
    this.mostrar(mensaje, 'info', duracion);
  }

  advertencia(mensaje: string, duracion = 4000): void {
    this.mostrar(mensaje, 'advertencia', duracion);
  }

  private mostrar(mensaje: string, tipo: TipoNotificacion, duracion: number): void {
    this.notificaciones$.next({
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      mensaje,
      tipo,
      duracion,
    });
  }
}
