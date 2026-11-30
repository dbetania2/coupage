import cors from 'cors';

// Configuración de reglas y cabeceras de CORS
const corsOptions = {
  origin: (origin, callback) => {
    // Opción explícita para desactivar el bloqueo de orígenes (útil en despliegues como Render)
    const allowAll =
      String(process.env.CORS_ALLOW_ALL || '').toLowerCase() === 'true' ||
      String(process.env.ALLOWED_ORIGINS || '').trim() === '*' ||
      String(process.env.FRONTEND_URL || '').trim() === '*';

    if (allowAll) {
      return callback(null, true);
    }

    // Combina ALLOWED_ORIGINS, FRONTEND_URL y el origen oficial desplegado en Render
    const allowedOrigins = [
      process.env.ALLOWED_ORIGINS || '',
      process.env.FRONTEND_URL || '',
      'https://coupage-1.onrender.com',
    ]
      .join(',')
      .split(',')
      .map((item) => item.trim().replace(/\/+$/, ''))
      .filter(Boolean);

    const normalizedOrigin = origin ? origin.trim().replace(/\/+$/, '') : '';

    // Permite peticiones sin origen (curl/Postman) o dentro de la lista blanca del .env
    if (!normalizedOrigin || allowedOrigins.includes('*') || allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }
    return callback(new Error('Acceso no permitido por política de CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Accept',
    'Content-Type',
    'Authorization',
    'Idempotency-Key',
    'If-Match',
    'If-None-Match',
    'Last-Event-ID',
    'X-Requested-With',
    'x-correlation-id'
  ],
  exposedHeaders: ['ETag', 'Location', 'Retry-After', 'X-Idempotent-Replay'],
  credentials: true,
};

// Middleware exportado para Express
export default cors(corsOptions);
