import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NotificacionService } from '../services/notificacion.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private readonly notificacionService: NotificacionService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        const mensajeError = this.extraerMensajeError(error, request);
        this.notificacionService.error(mensajeError);

        console.error(`[HTTP Error ${error.status}]`, {
          url: request.url,
          method: request.method,
          error: error.error,
          message: mensajeError,
        });

        return throwError(() => error);
      })
    );
  }

  private extraerMensajeError(error: HttpErrorResponse, request: HttpRequest<unknown>): string {
    const DEFAULT_MESSAGE = 'Ocurrió un error en la solicitud';

    let mensaje = this.obtenerMensajeDelError(error) || DEFAULT_MESSAGE;

    if (error.status === 0) {
      return 'No se pudo conectar con el servidor. Verifica que está en línea.';
    }

    if (error.status === 400 && mensaje === DEFAULT_MESSAGE) {
      return 'Solicitud inválida. Verifica los datos ingresados.';
    }

    if (error.status === 404 && mensaje === DEFAULT_MESSAGE) {
      return 'Recurso no encontrado';
    }

    if (error.status === 500) {
      return this.obtenerMensajeError500(request, mensaje, DEFAULT_MESSAGE);
    }

    return mensaje;
  }

  private obtenerMensajeDelError(error: HttpErrorResponse): string | null {
    if (!error.error) {
      return error.message || null;
    }

    const errorObj = error.error as {
      meta?: { devMessage?: string; message?: string };
      message?: string;
    };

    if (errorObj.meta?.devMessage) {
      return errorObj.meta.devMessage;
    }

    if (errorObj.meta?.message) {
      return errorObj.meta.message;
    }

    if (errorObj.message) {
      return errorObj.message;
    }

    if (typeof error.error === 'string') {
      return error.error;
    }

    return error.message || null;
  }

  private obtenerMensajeError500(
    request: HttpRequest<unknown>,
    mensajeActual: string,
    defaultMessage: string
  ): string {
    if (this.esErrorDeConstraint(mensajeActual)) {
      return this.obtenerMensajeDeConstraint(request);
    }

    if (mensajeActual !== defaultMessage) {
      return mensajeActual;
    }

    if (request.method === 'DELETE') {
      if (request.url.includes('/empleados/')) {
        return 'No se puede eliminar el empleado. Tiene pólizas asignadas.';
      }
      if (request.url.includes('/inventario/')) {
        return 'No se puede eliminar el artículo. Está siendo usado en pólizas.';
      }
    }

    return 'Error del servidor. Intenta más tarde.';
  }

  private esErrorDeConstraint(mensaje: string): boolean {
    const patronesConstraint = [
      'REFERENCE constraint',
      'FK_',
      'constraint',
      'could not execute statement',
      'DELETE statement conflicted',
    ];
    return patronesConstraint.some((patron) => mensaje.includes(patron));
  }

  private obtenerMensajeDeConstraint(request: HttpRequest<unknown>): string {
    if (request.method === 'DELETE') {
      if (request.url.includes('/empleados/')) {
        return 'No se puede eliminar el empleado. Tiene pólizas asignadas.';
      }
      if (request.url.includes('/inventario/')) {
        return 'No se puede eliminar el artículo. Está siendo usado en pólizas.';
      }
    }
    return 'No se puede eliminar. El registro está siendo usado en otros lugares.';
  }
}
