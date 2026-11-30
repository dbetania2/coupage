import cors from 'cors';

// Configuración de reglas y cabeceras de CORS
const corsOptions = {
  origin: (origin, callback) => {
    // Se lee en tiempo de petición y normaliza barras finales para evitar falsos rechazos en Render
    const allowedOrigins = (process.env.ALLOWED_ORIGINS || process.env.FRONTEND_URL || '')
      .split(',')
      .map((item) => item.trim().replace(/\/+$/, ''))
      .filter(Boolean);

    const normalizedOrigin = origin ? origin.trim().replace(/\/+$/, '') : '';

    // Permite peticiones sin origen (curl/Postman) o dentro de la lista blanca del .env
    if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }
    return callback(new Error('Acceso no permitido por política de CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'Idempotency-Key',
    'If-Match',
    'If-None-Match',
    'Last-Event-ID',
    'x-correlation-id'
  ],
  exposedHeaders: ['ETag', 'Location', 'Retry-After', 'X-Idempotent-Replay'],
  credentials: true,
};

// Middleware exportado para Express
export default cors(corsOptions);
