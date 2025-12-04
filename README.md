# Sistema de Inventario Coppel - Frontend

Aplicación web moderna para la gestión de inventario, empleados y pólizas desarrollada con Angular 21. Esta interfaz proporciona una experiencia de usuario fluida y responsiva para las operaciones diarias de control de inventario.

## Tabla de Contenidos

- [Características](#características)
- [Stack Tecnológico](#stack-tecnológico)
- [Requisitos Previos](#requisitos-previos)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Configuración del Entorno](#configuración-del-entorno)
- [Modo Desarrollo](#modo-desarrollo)
- [Producción](#producción)
- [Arquitectura](#arquitectura)
- [Componentes Principales](#componentes-principales)
- [Servicios](#servicios)
- [Modelos de Datos](#modelos-de-datos)
- [Estilos y Diseño](#estilos-y-diseño)

---

## Características

- **Gestión de Inventario**: Visualización, creación, edición y eliminación de artículos
- **Administración de Empleados**: Control completo del personal involucrado en operaciones de almacén
- **Registro de Pólizas**: Seguimiento de movimientos de entrada y salida de inventario
- **Interfaz Responsive**: Diseño adaptable a dispositivos móviles, tablets y escritorio
- **Feedback en Tiempo Real**: Sistema de notificaciones toast para operaciones
- **Validación de Formularios**: Validación reactiva con mensajes contextuales
- **Confirmaciones de Acciones**: Modal de confirmación para operaciones críticas
- **Optimización de Rendimiento**: Estrategia OnPush para detección de cambios

---

## Stack Tecnológico

### Core

- **Angular**: v21.0.0 (Standalone Components)
- **TypeScript**: v5.9.2
- **RxJS**: v7.8.0 - Programación reactiva
- **tslib**: v2.3.0 - Utilidades TypeScript runtime

### Herramientas de Desarrollo

- **Angular CLI**: v21.0.1
- **Angular Build**: v21.0.1 - Sistema de compilación moderno
- **Angular Compiler CLI**: v21.0.0
- **Vitest**: v4.0.8 - Test runner de próxima generación
- **jsdom**: v27.1.0 - Simulación de DOM para testing

### Estilos

- **Tailwind CSS**: v4.1.12 - Framework CSS utility-first (versión 4)
- **@tailwindcss/postcss**: v4.1.12 - Plugin PostCSS para Tailwind v4
- **PostCSS**: v8.5.3 - Procesamiento de CSS

### HTTP y Comunicación

- **Angular Common HTTP**: v21.0.0 - Cliente HTTP nativo de Angular

### Build y Tooling

- **@angular/build**: Sistema de compilación basado en esbuild y Vite
- **npm**: v11.6.2 - Package manager
- **Prettier**: Formateador de código integrado

---

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js**: v20.x o superior
- **npm**: v11.x o superior
- **Angular CLI**: v21.x

```bash
# Verificar versiones
node --version
npm --version
ng version
```

Para instalar Angular CLI globalmente:

```bash
npm install -g @angular/cli@21
```

---

## Estructura del Proyecto

```
inventario-frontend/
├── src/
│   ├── app/
│   │   ├── components/          # Componentes de la aplicación
│   │   │   ├── empleados/       # Módulo de empleados
│   │   │   ├── header/          # Barra de navegación
│   │   │   ├── inventario/      # Módulo de inventario
│   │   │   ├── modal-confirmacion/  # Modal reutilizable
│   │   │   ├── polizas/         # Módulo de pólizas
│   │   │   └── toast/           # Sistema de notificaciones
│   │   ├── interceptors/        # Interceptores HTTP
│   │   │   └── error.interceptor.ts
│   │   ├── models/              # Interfaces TypeScript
│   │   │   ├── empleado.model.ts
│   │   │   ├── inventario.model.ts
│   │   │   └── poliza.model.ts
│   │   ├── services/            # Servicios de la aplicación
│   │   │   ├── inventario.service.ts
│   │   │   └── notificacion.service.ts
│   │   ├── app.config.ts        # Configuración de la app
│   │   ├── app.routes.ts        # Definición de rutas
│   │   ├── app.ts               # Componente raíz
│   │   ├── app.html             # Template raíz
│   │   └── app.css              # Estilos globales
│   ├── environments/            # Variables de entorno
│   │   └── environment.ts
│   ├── index.html               # HTML principal
│   ├── main.ts                  # Punto de entrada
│   └── styles.css               # Estilos globales
├── public/                      # Archivos estáticos
├── .dockerignore                # Exclusiones para Docker
├── angular.json                 # Configuración Angular
├── Dockerfile                   # Imagen de contenedor
├── nginx.conf                   # Configuración Nginx
├── package.json                 # Dependencias npm
├── tailwind.config.js           # Configuración Tailwind
├── tsconfig.json                # Configuración TypeScript
└── README.md                    # Documentación
```

---

## Configuración del Entorno

### 1. Clonar el Repositorio

```bash
git clone https://github.com/BryanInzunza/inventario-frontend.git
cd inventario-frontend
```

### 2. Instalar Dependencias

```bash
npm install
```

### 3. Configurar Variables de Entorno

Edita el archivo `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api/v1',
};
```

Para producción, ajusta la URL según tu entorno:

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.tu-dominio.com/api/v1',
};
```

---

## Modo Desarrollo

### Iniciar Servidor de Desarrollo

```bash
ng serve
```

La aplicación estará disponible en `http://localhost:4200/`

### Opciones Adicionales

```bash
# Especificar puerto
ng serve --port 4300

# Abrir navegador automáticamente
ng serve --open

# Modo producción
ng serve --configuration production

# Proxy para evitar CORS (development)
ng serve --proxy-config proxy.conf.json
```

### DevTools Recomendadas

- **Angular DevTools**: Extensión de Chrome/Edge para debugging de Angular 21
- **Vitest UI**: Interfaz web para visualizar tests
- **Prettier**: Formateador de código (ya integrado en el proyecto)

---

## Producción

### Build de Producción

```bash
ng build --configuration production
```

Genera artefactos optimizados en `dist/inventario-frontend/browser/`:

- Minificación de código
- Tree-shaking para eliminar código no utilizado
- Optimización de bundles
- AOT (Ahead-of-Time) compilation
- Compresión de assets

### Análisis de Bundle

Angular 21 usa un nuevo sistema de build. Para analizar el tamaño del bundle:

```bash
# Build con análisis de stats
ng build --stats-json

# Ver el tamaño de los archivos generados
ls -lh dist/inventario-frontend/browser/
```

### Deploy con Docker

```bash
# Construir imagen
docker build -t inventario-frontend:latest .

# Ejecutar contenedor
docker run -d -p 3000:80 inventario-frontend:latest
```

### Deploy en Nginx

Copia los archivos de `dist/inventario-frontend/browser/` a tu servidor Nginx:

```bash
cp -r dist/inventario-frontend/browser/* /var/www/html/
```

Configuración básica de Nginx:

```nginx
server {
    listen 80;
    server_name tu-dominio.com;
    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://backend:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## Arquitectura

### Patrón de Diseño

La aplicación sigue una arquitectura de **componentes standalone** introducida en Angular 14+:

- **Standalone Components**: Sin necesidad de NgModules
- **Dependency Injection**: Inyección de servicios en componentes
- **Reactive Programming**: Uso extensivo de RxJS Observables
- **OnPush Change Detection**: Optimización de rendimiento

### Flujo de Datos

```
Usuario → Componente → Servicio → HTTP Client → API REST
                ↓           ↓
            Template   ← Observable
```

### Estrategia de Detección de Cambios

Todos los componentes utilizan `ChangeDetectionStrategy.OnPush` para mejorar el rendimiento:

```typescript
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush
})
```

### Manejo de Errores

- **Error Interceptor**: Captura errores HTTP globalmente
- **Try-Catch**: Manejo específico en servicios
- **Toast Notifications**: Feedback visual al usuario
- **Modal de Confirmación**: Para operaciones destructivas

---

## Componentes Principales

### HeaderComponent

Barra de navegación principal con menú responsivo.

**Ubicación**: `src/app/components/header/`

**Funcionalidades**:

- Navegación entre módulos
- Menú hamburguesa para móviles
- Indicador de ruta activa

### InventarioComponent

Gestión completa de artículos de inventario.

**Ubicación**: `src/app/components/inventario/`

**Funcionalidades**:

- Listado de artículos con paginación
- Formulario de creación/edición
- Búsqueda y filtrado
- Validaciones de SKU único
- Actualización de cantidades

### EmpleadosComponent

Administración de personal.

**Ubicación**: `src/app/components/empleados/`

**Funcionalidades**:

- CRUD completo de empleados
- Validación de formularios
- Asignación de puestos

### PolizasComponent

Registro de movimientos de inventario.

**Ubicación**: `src/app/components/polizas/`

**Funcionalidades**:

- Registro de entradas/salidas
- Asociación con empleados y artículos
- Filtrado por fechas
- Validación de cantidades disponibles

### ToastComponent

Sistema de notificaciones no intrusivo.

**Ubicación**: `src/app/components/toast/`

**Tipos**:

- Success (verde)
- Error (rojo)
- Warning (amarillo)
- Info (azul)

### ModalConfirmacionComponent

Modal reutilizable para confirmación de acciones.

**Ubicación**: `src/app/components/modal-confirmacion/`

**Uso**:

```typescript
this.notificacionService
  .confirm('¿Eliminar artículo?', 'Esta acción no se puede deshacer')
  .subscribe((confirmed) => {
    if (confirmed) {
      // Ejecutar acción
    }
  });
```

---

## Servicios

### InventarioService

**Responsabilidades**:

- Comunicación con API REST
- Gestión de estado de inventario
- Caché de datos

**Métodos principales**:

```typescript
getInventario(): Observable<Inventario[]>
getInventarioById(sku: string): Observable<Inventario>
createInventario(item: Inventario): Observable<Inventario>
updateInventario(sku: string, item: Inventario): Observable<Inventario>
deleteInventario(sku: string): Observable<void>
```

### NotificacionService

**Responsabilidades**:

- Gestión de notificaciones toast
- Modal de confirmación
- Estado de notificaciones

**Métodos principales**:

```typescript
success(message: string): void
error(message: string): void
warning(message: string): void
info(message: string): void
confirm(title: string, message: string): Observable<boolean>
```

---

## Modelos de Datos

### Inventario

```typescript
export interface Inventario {
  sku: string; // Identificador único
  nombre: string; // Nombre del artículo
  cantidad: number; // Stock disponible
}
```

### Empleado

```typescript
export interface Empleado {
  idEmpleado: number; // ID autoincremental
  nombre: string; // Nombre del empleado
  apellido: string; // Apellido(s)
  puesto: string; // Cargo/Posición
}
```

### Poliza

```typescript
export interface Poliza {
  idPoliza: number; // ID autoincremental
  empleadoGenero: number; // ID del empleado responsable
  sku: string; // SKU del artículo
  cantidad: number; // Cantidad del movimiento
  fecha: Date; // Fecha de registro
}
```

### ApiResponse

```typescript
export interface ApiResponse<T> {
  meta: {
    status: string; // OK | ERROR
    statusCode: number; // Código HTTP
    timestamp: string; // ISO 8601
    message?: string; // Mensaje de error
    devMessage?: string; // Detalle técnico
  };
  data: T | null; // Payload
}
```

---

## Estilos y Diseño

### Tailwind CSS v4

El proyecto utiliza **Tailwind CSS v4** (última versión) con el nuevo plugin PostCSS:

**Nota importante**: Tailwind v4 tiene una sintaxis diferente a v3. No usa `tailwind.config.js` tradicional.

Configuración en `@config` dentro de los archivos CSS:

```css
/* styles.css */
@import 'tailwindcss';

@config "./tailwind.config.js";
```

### Colores del Sistema

Paleta de colores personalizada para el sistema de inventario:

```css
:root {
  --color-primary: #3b82f6; /* Azul para acciones principales */
  --color-secondary: #64748b; /* Gris para elementos secundarios */
  --color-success: #22c55e; /* Verde para confirmaciones */
  --color-danger: #ef4444; /* Rojo para eliminaciones */
  --color-warning: #f59e0b; /* Amarillo para advertencias */
}
```

### Responsive Design

Breakpoints de Tailwind:

- `sm`: 640px (móviles grandes)
- `md`: 768px (tablets)
- `lg`: 1024px (laptops)
- `xl`: 1280px (escritorios)
- `2xl`: 1536px (pantallas grandes)

---

### Convenciones de Código

**Naming**:

- Componentes: PascalCase (`EmpleadosComponent`)
- Servicios: PascalCase con sufijo Service (`InventarioService`)
- Interfaces: PascalCase (`Empleado`)
- Archivos: kebab-case (`empleados.component.ts`)

**Estructura de Componentes**:

```typescript
@Component({
  selector: 'app-nombre',
  standalone: true,
  imports: [...],
  templateUrl: './nombre.component.html',
  styleUrl: './nombre.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NombreComponent {
  // 1. Propiedades públicas
  // 2. Propiedades privadas
  // 3. Constructor con DI
  // 4. Lifecycle hooks
  // 5. Métodos públicos
  // 6. Métodos privados
}
```
