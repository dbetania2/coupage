import { Router } from 'express';
import { aiRateLimiter } from '../middlewares/aiRateLimiter.js';
import { crearMiddlewareIdempotencia } from '../middlewares/idempotencyMiddleware.js';

export function createAiRouter(aiController, { idempotencyOptions = {}, authMiddlewares = [] } = {}) {
  const router = Router();
  const idempotencyMiddleware = crearMiddlewareIdempotencia(idempotencyOptions);

  if (Array.isArray(authMiddlewares) && authMiddlewares.length > 0) {
    router.use(...authMiddlewares);
  }

  // Estado y diagnóstico del motor de IA + Cuota de Tokens
  router.get('/status', aiController.obtenerEstado);

  // Gestión de Sesiones Persistidas en Cloud Firestore (con paginación por cursor y ETag/304)
  router.get('/sessions', aiController.listarSesiones);
  router.get('/sessions/:id', aiController.obtenerSesion);
  router.delete('/sessions/:id', aiController.eliminarSesion);

  // Recuperación de eventos perdidos en tiempo real mediante Last-Event-ID o ?desde=seq (Bloque 7.11)
  router.get('/events', aiController.recuperarEventos);

  // Endpoint principal de consulta con Rate Limiting (429 + Retry-After), Idempotency-Key (SHA-256 + 409/422) y Tool Calling
  router.post('/chat', aiRateLimiter, idempotencyMiddleware, aiController.chat);

  return router;
}


