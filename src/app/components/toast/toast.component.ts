import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {
  NotificacionService,
  Notificacion,
  TipoNotificacion,
} from '../../services/notificacion.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastComponent implements OnInit, OnDestroy {
  notificaciones: Notificacion[] = [];
  private readonly destroy$ = new Subject<void>();
  private readonly iconos: Record<TipoNotificacion, string> = {
    exito: '✓',
    error: '✕',
    advertencia: '⚠',
    info: 'ℹ',
  };

  constructor(
    private readonly notificacionService: NotificacionService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.notificacionService.notificaciones$
      .pipe(takeUntil(this.destroy$))
      .subscribe((notificacion) => {
        this.notificaciones.push(notificacion);
        this.cdr.markForCheck();

        setTimeout(() => this.cerrar(notificacion.id), notificacion.duracion);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cerrar(id: string): void {
    this.notificaciones = this.notificaciones.filter((n) => n.id !== id);
    this.cdr.markForCheck();
  }

  getIcono(tipo: TipoNotificacion): string {
    return this.iconos[tipo] || '';
  }
}
