import crypto from 'crypto';
import {
  ConflictoEstadoError,
  ReglaDeNegocioError,
  SolicitudInvalidaError
} from '../../../dominio/errores/ErroresDominio.js';

const CLAVES_PROHIBIDAS = new Set(['__proto__', 'constructor', 'prototype']);
const IDEMPOTENCY_KEY_REGEX = /^[a-zA-Z0-9._:-]{1,128}$/;

// Calcula el hash SHA-256 canónico del método, ruta y cuerpo JSON (Bloque 4.6)
export function calcularHashPayload(method, url, body) {
  const serializado = JSON.stringify(body ?? {});
  return crypto
    .createHash('sha256')
    .update(`${method}:${url}:${serializado}`)
    .digest('hex');
}

/**
 * Fábrica de Middleware de Idempotencia (Bloques 1.8 y 4.1 a 4.8)
 * - Almacena en un Map seguro (inmune a Prototype Pollution) el estado 'en_proceso' | 'completado' y el hash SHA-256.
 * - 400 Bad Request: si falta Idempotency-Key (cuando obligatoria=true) o tiene formato inválido.
 * - 409 Conflict: si llega una petición concurrente con la misma clave mientras sigue 'en_proceso'.
 * - 422 Unprocessable Entity: si se reutiliza la misma clave con un body diferente (distinto SHA-256).
 * - 200/201 Replay: si ya está 'completado' con igual body, devuelve el status y cuerpo original desde caché.
 */
export function crearMiddlewareIdempotencia({
  obligatoria = false,
  ttlMs = 5 * 60 * 1000,
  almacen = new Map()
} = {}) {
  function limpiarExpirados() {
    const ahora = Date.now();
    for (const [key, entry] of almacen.entries()) {
      if (ahora - entry.createdAt > ttlMs && entry.estado === 'completado') {
        almacen.delete(key);
      }
    }
  }

  return function idempotencyMiddleware(req, res, next) {
    limpiarExpirados();

    const rawHeader = req.headers['idempotency-key'];

    if (rawHeader === undefined) {
      if (obligatoria) {
        return next(
          new SolicitudInvalidaError('La cabecera Idempotency-Key es obligatoria para esta operación POST.')
        );
      }
      return next();
    }

    if (
      typeof rawHeader !== 'string' ||
      !rawHeader.trim() ||
      CLAVES_PROHIBIDAS.has(rawHeader.trim()) ||
      !IDEMPOTENCY_KEY_REGEX.test(rawHeader.trim())
    ) {
      return next(
        new SolicitudInvalidaError('La cabecera Idempotency-Key tiene un formato inválido.')
      );
    }

    const key = rawHeader.trim();
    const urlScope = req.baseUrl ? `${req.baseUrl}${req.path}` : req.path || req.originalUrl || '/';
    const bodyHash = calcularHashPayload(req.method, urlScope, req.body);

    if (almacen.has(key)) {
      const existente = almacen.get(key);

      // Anti-Tampering: misma Idempotency-Key pero con body diferente -> 422 (Bloque 1.6 y 4.6)
      if (existente.bodyHash !== bodyHash) {
        return next(
          new ReglaDeNegocioError(
            'La clave Idempotency-Key ya fue utilizada con un cuerpo de petición (payload) diferente.'
          )
        );
      }

      // Race Condition: la primera petición aún sigue en vuelo -> 409 Conflict (Bloque 4.6 y 4.8)
      if (existente.estado === 'en_proceso') {
        return next(
          new ConflictoEstadoError(
            'Ya existe una operación en curso con esta misma Idempotency-Key. Aguarde a que finalice.'
          )
        );
      }

      // Operación completada: devolver exactamente el mismo status, Location y cuerpo cacheado
      res.setHeader('X-Idempotent-Replay', 'true');
      if (existente.location) {
        res.setHeader('Location', existente.location);
      }
      return res.status(existente.statusCode).json(existente.responseBody);
    }

    // Registrar como 'en_proceso' antes de pasar al controlador
    almacen.set(key, {
      estado: 'en_proceso',
      bodyHash,
      createdAt: Date.now()
    });

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      const statusCode = res.statusCode || 200;
      if (statusCode >= 200 && statusCode < 300) {
        almacen.set(key, {
          estado: 'completado',
          bodyHash,
          statusCode,
          responseBody: body,
          location: res.getHeader('Location') || null,
          createdAt: Date.now()
        });
      } else {
        // Si falló con error, liberamos la clave para permitir corrección
        almacen.delete(key);
      }
      return originalJson(body);
    };

    return next();
  };
}

