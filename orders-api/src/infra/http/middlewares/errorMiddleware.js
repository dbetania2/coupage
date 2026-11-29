import crypto from 'crypto';
import {
  AutenticacionError,
  AutorizacionError,
  ConflictoEstadoError,
  DominioError,
  EntidadNoEncontradaError,
  LimitePeticionesError,
  PrecondicionFallidaError,
  PrecondicionRequeridaError,
  ReglaDeNegocioError,
  SolicitudInvalidaError,
  TransicionInvalidaError
} from '../../../dominio/errores/ErroresDominio.js';
import { HTTP_STATUS } from '../../../../utils/httpStatusCodes.js';
import { sendProblemResponse } from '../../../../utils/responses.js';

// Traducción de errores del dominio a códigos de estado HTTP exclusivamente en la capa web (Sección 4.4)
const TRADUCCION_ERROR_A_HTTP = new Map([
  [SolicitudInvalidaError, HTTP_STATUS.BAD_REQUEST],
  [AutenticacionError, HTTP_STATUS.UNAUTHORIZED],
  [AutorizacionError, HTTP_STATUS.FORBIDDEN],
  [EntidadNoEncontradaError, HTTP_STATUS.NOT_FOUND],
  [ConflictoEstadoError, HTTP_STATUS.CONFLICT],
  [PrecondicionFallidaError, HTTP_STATUS.PRECONDITION_FAILED],
  [ReglaDeNegocioError, HTTP_STATUS.UNPROCESSABLE_ENTITY],
  [TransicionInvalidaError, HTTP_STATUS.UNPROCESSABLE_ENTITY],
  [PrecondicionRequeridaError, HTTP_STATUS.PRECONDITION_REQUIRED],
  [LimitePeticionesError, HTTP_STATUS.TOO_MANY_REQUESTS]
]);

function obtenerStatusHttpParaErrorDominio(err) {
  for (const [ClaseError, httpStatus] of TRADUCCION_ERROR_A_HTTP.entries()) {
    if (err instanceof ClaseError) {
      return httpStatus;
    }
  }
  return HTTP_STATUS.UNPROCESSABLE_ENTITY;
}

// Middleware centralizado de errores de 4 parámetros al final de Express
export default function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const correlationId = req.headers['x-correlation-id'] || crypto.randomUUID();
  const instance = req.originalUrl || req.url || '/';

  // Caso 1: JSON malformado en express.json() -> 400 Bad Request
  if (err instanceof SyntaxError && err.status === HTTP_STATUS.BAD_REQUEST && 'body' in err) {
    return sendProblemResponse(res, {
      status: HTTP_STATUS.BAD_REQUEST,
      title: 'SolicitudMalformada',
      detail: 'El cuerpo de la petición no es un JSON sintácticamente válido.',
      typeSlug: 'json-malformado',
      instance,
      correlationId
    });
  }

  // Caso 2: Error de validación de esquema Joi -> 422 Unprocessable Entity
  if (err.isJoi || err.name === 'ValidationError') {
    const status = HTTP_STATUS.UNPROCESSABLE_ENTITY;
    const detail = err.details ? err.details[0].message : err.message;
    return sendProblemResponse(res, {
      status,
      title: 'ValidacionError',
      detail,
      typeSlug: 'validacion-esquema',
      instance,
      correlationId
    });
  }

  // Caso 3: Errores del dominio traducidos a su código HTTP en la capa web
  if (err instanceof DominioError) {
    const status = obtenerStatusHttpParaErrorDominio(err);
    if (err instanceof LimitePeticionesError && err.retryAfterSeconds) {
      res.setHeader('Retry-After', String(err.retryAfterSeconds));
    }

    return sendProblemResponse(res, {
      status,
      title: err.name,
      detail: err.message,
      typeSlug: (err.code || 'error-dominio').toLowerCase().replace(/_/g, '-'),
      instance,
      correlationId
    });
  }

  // Caso 4: Bloqueo de política CORS -> 403 Forbidden
  if (err.message && err.message.includes('CORS')) {
    return sendProblemResponse(res, {
      status: HTTP_STATUS.FORBIDDEN,
      title: 'CorsError',
      detail: 'Origen no autorizado por la política de CORS.',
      typeSlug: 'origen-no-autorizado',
      instance,
      correlationId
    });
  }

  // Caso 5: Error inesperado del servidor (500) -> Opacidad estricta (solo se registra en log interno)
  console.error(`[ERROR 500] ID: ${correlationId} -`, err);

  return sendProblemResponse(res, {
    status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    title: 'ErrorInternoServidor',
    detail: 'Ocurrió un error inesperado al procesar la solicitud.',
    typeSlug: 'error-interno',
    instance,
    correlationId
  });
}
