import { Router } from 'express';
import { aiRateLimiter } from '../middlewares/aiRateLimiter.js';
import { crearMiddlewareIdempotencia } from '../middlewares/idempotencyMiddleware.js';

export function createAiRouter(aiController, { idempotencyOptions = {}, authMiddlewares = [] } = {}) {
  const router = Router();
  const idempotencyMiddleware = crearMiddlewareIdempotencia(idempotencyOptions);

  if (Array.isArray(authMiddlewares) && authMiddlewares.length > 0) {
    router.use(...authMiddlewares);
  }

  /**
   * @openapi
   * /api/ai/status:
   *   get:
   *     summary: Estado del motor de IA y herramientas activas (requiere JWT admin)
   *     responses:
   *       200:
   *         description: Estado del modelo y cuota de tokens.
   *       401:
   *         description: Falta token JWT válido.
   */
  router.get('/status', aiController.obtenerEstado);

  // Gestión de Sesiones Persistidas en Cloud Firestore (con paginación por cursor y ETag/304)
  router.get('/sessions', aiController.listarSesiones);
  router.get('/sessions/:id', aiController.obtenerSesion);
  router.delete('/sessions/:id', aiController.eliminarSesion);

  // Recuperación de eventos perdidos en tiempo real mediante Last-Event-ID o ?desde=seq (Bloque 7.11)
  router.get('/events', aiController.recuperarEventos);

  /**
   * @openapi
   * /api/ai/chat:
   *   post:
   *     summary: Consultar al Asistente Operativo de IA (requiere JWT admin)
   *     parameters:
   *       - in: header
   *         name: Idempotency-Key
   *         required: false
   *         schema:
   *           type: string
   *           example: demo-chat-001
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - message
   *             properties:
   *               message:
   *                 type: string
   *                 example: ¿Cuál es el mejor cliente y qué compró?
   *     responses:
   *       200:
   *         description: Respuesta generada con datos verificados.
   *       401:
   *         description: Token ausente o inválido.
   *       429:
   *         description: Límite de consultas por minuto alcanzado.
   */
  router.post('/chat', aiRateLimiter, idempotencyMiddleware, aiController.chat);

  return router;
}


