import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import corsMiddleware from './infra/http/middlewares/cors.js';
import errorMiddleware from './infra/http/middlewares/errorMiddleware.js';
import { orderRouter, aiRouter, settingsRouter } from './composicion.js';
import { db } from './config/firebase.js';
import envConfig, { validarEntornoObligatorio } from './config/environment.js';

dotenv.config({ path: path.join(import.meta.dirname, '..', '.env') });
validarEntornoObligatorio();

const app = express();
const PORT = envConfig.port;

app.use(corsMiddleware);
app.use(express.json());

// Configuración de Swagger / OpenAPI con botón Authorize para probar JWT en vivo
const esquemaBearer = {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
  description: 'Pegá acá el token access obtenido en POST /api/token/ de Django.',
};

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Orders API - Coupage',
      version: '1.0.0',
      description: 'Microservicio de Gestión de Pedidos y Asistente Operativo para Coupage.',
    },
    servers: [
      {
        url: '/',
        description: 'Servidor actual (Local o Render)',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: esquemaBearer,
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/servidor.js', './src/infra/http/rutas/*.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @openapi
 * /:
 *   get:
 *     summary: Estado de la API de Pedidos
 *     responses:
 *       200:
 *         description: Microservicio activo y respondiendo.
 */
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'orders-api',
    message: 'Microservicio de Pedidos (Orders API) activo y funcionando.',
    version: '1.0.0',
    swagger_docs: `http://127.0.0.1:${PORT}/api-docs`
  });
});

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Liveness Probe
 *     description: Chequeo simple de vida del proceso Node.js.
 *     responses:
 *       200:
 *         description: Event loop activo.
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

/**
 * @openapi
 * /ready:
 *   get:
 *     summary: Readiness Probe
 *     description: Verifica conectividad real con Firestore.
 *     responses:
 *       200:
 *         description: Dependencias conectadas y listas.
 *       503:
 *         description: Falla en la conexión a la base de datos.
 */
app.get('/ready', async (req, res) => {
  try {
    await db.collection('orders').limit(1).get();
    return res.json({ status: 'ready', firestore: 'connected' });
  } catch (error) {
    // Principio de Opacidad (CWE-209 - Bloque 5.13): el error real se registra solo en logs internos
    console.error('[READINESS ERROR]', error);
    return res.status(503).json({
      status: 'error',
      firestore: 'disconnected',
      message: 'El servicio de persistencia no se encuentra disponible temporalmente.'
    });
  }
});

// Rutas de la API de pedidos, configuración comercial y Asistente Operativo de IA
app.use('/api/orders', orderRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/ai', aiRouter);

// Middleware centralizado de errores (debe ir siempre al final de todas las rutas)
app.use(errorMiddleware);

const server = app.listen(PORT, '0.0.0.0', () => {
  const modoDb = envConfig.persistenceAdapter === 'memory' ? 'Memoria RAM (Map)' : 'Cloud Firestore (NoSQL)';
  console.log(`🚀 Orders API corriendo exitosamente en http://127.0.0.1:${PORT}`);
  console.log(`🗄️  Persistencia activa (.env PERSISTENCE_ADAPTER): ${modoDb}`);
  console.log(`📄 Documentación Swagger disponible en http://127.0.0.1:${PORT}/api-docs`);
});

// Apagado ordenado (Graceful Shutdown) con timeout de seguridad
function iniciarApagadoOrdenado(senal) {
  console.log(`🛑 Señal ${senal} recibida. Cerrando conexiones activas ordenadamente...`);
  const timeoutForzado = setTimeout(() => {
    console.error('⚠️ Tiempo de espera agotado (10s). Forzando cierre del proceso.');
    process.exit(1);
  }, 10_000);
  timeoutForzado.unref();

  server.close(() => {
    clearTimeout(timeoutForzado);
    console.log('✅ Servidor cerrado limpiamente.');
    process.exit(0);
  });
}

process.on('SIGTERM', () => iniciarApagadoOrdenado('SIGTERM'));
process.on('SIGINT', () => iniciarApagadoOrdenado('SIGINT'));

// Captura defensiva de promesas rechazadas y excepciones no controladas en el Event Loop
process.on('unhandledRejection', (reason) => {
  console.error('[FATAL] Promesa rechazada no capturada (unhandledRejection):', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[FATAL] Excepción no capturada (uncaughtException):', error);
  iniciarApagadoOrdenado('uncaughtException');
});

export { app, server };

