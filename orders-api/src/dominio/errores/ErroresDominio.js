// Jerarquía de errores semánticos del dominio
// No contiene números ni códigos de transporte HTTP (la traducción a HTTP ocurre en errorMiddleware.js)
export class DominioError extends Error {
  constructor(mensaje, code = 'DOMINIO_ERROR') {
    super(mensaje);
    this.name = this.constructor.name;
    this.code = code;
  }
}

// Datos de entrada con estructura o sintaxis inválida
export class SolicitudInvalidaError extends DominioError {
  constructor(mensaje) {
    super(mensaje, 'BAD_REQUEST');
  }
}

// Identidad no verificada: token ausente, firma inválida o expirado
export class AutenticacionError extends DominioError {
  constructor(mensaje = 'No autenticado: token ausente, inválido o expirado.') {
    super(mensaje, 'UNAUTHORIZED');
  }
}

// Identidad válida pero sin rol o sin propiedad sobre el recurso solicitado
export class AutorizacionError extends DominioError {
  constructor(mensaje = 'Acceso denegado: no posee permisos suficientes para esta operación.') {
    super(mensaje, 'FORBIDDEN');
  }
}

// Pedido, sesión o recurso inexistente
export class EntidadNoEncontradaError extends DominioError {
  constructor(mensaje) {
    super(mensaje, 'NOT_FOUND');
  }
}

// Conflicto con el estado actual o petición con misma clave de idempotencia en curso
export class ConflictoEstadoError extends DominioError {
  constructor(mensaje) {
    super(mensaje, 'CONFLICT');
  }
}

// La versión del recurso cambió desde la última lectura (precondición desactualizada)
export class PrecondicionFallidaError extends DominioError {
  constructor(mensaje = 'La versión del recurso cambió. Recargue y reintente.') {
    super(mensaje, 'PRECONDITION_FAILED');
  }
}

// Invariante o regla de negocio violada (ej. carrito vacío, cantidad menor a 1, campo prohibido)
export class ReglaDeNegocioError extends DominioError {
  constructor(mensaje) {
    super(mensaje, 'UNPROCESSABLE_ENTITY');
  }
}

// Cambio de estado prohibido según la máquina de estados finita del pedido
export class TransicionInvalidaError extends DominioError {
  constructor(mensaje) {
    super(mensaje, 'INVALID_STATE_TRANSITION');
  }
}

// Falta la precondición de versión requerida para modificar el recurso
export class PrecondicionRequeridaError extends DominioError {
  constructor(mensaje = 'Se requiere especificar la versión vigente del recurso para modificarlo.') {
    super(mensaje, 'PRECONDITION_REQUIRED');
  }
}

// Límite de frecuencia de operaciones superado
export class LimitePeticionesError extends DominioError {
  constructor(mensaje, retryAfterSeconds = 60) {
    super(mensaje, 'TOO_MANY_REQUESTS');
    this.retryAfterSeconds = retryAfterSeconds;
  }
}
