import cors from 'cors';

const METODOS_PERMITIDOS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];

const CABECERAS_PERMITIDAS = [
  'Accept',
  'Content-Type',
  'Authorization',
  'Idempotency-Key',
  'If-Match',
  'If-None-Match',
  'Last-Event-ID',
  'X-Requested-With',
  'x-correlation-id',
];

const CABECERAS_EXPUESTAS = ['ETag', 'Location', 'Retry-After', 'X-Idempotent-Replay'];

// Quita espacios y barras al final de una URL para comparar prolijo
function limpiarOrigen(valor) {
  const texto = String(valor || '').trim();
  return texto.replace(/\/+$/, '');
}

// Revisa si el origen que manda el navegador tiene permiso para hablar con esta API
function esOrigenPermitido(req, originCrudo) {
  const origin = limpiarOrigen(originCrudo);
  if (!origin) {
    return true;
  }

  // Opción para abrir todos los orígenes desde variables de entorno
  const flagAllowAll = String(process.env.CORS_ALLOW_ALL || '').toLowerCase();
  const allowedEnv = limpiarOrigen(process.env.ALLOWED_ORIGINS);
  const frontendEnv = limpiarOrigen(process.env.FRONTEND_URL);
  if (flagAllowAll === 'true' || allowedEnv === '*' || frontendEnv === '*') {
    return true;
  }

  // Permite siempre el mismo dominio del servidor (por ejemplo al usar Swagger UI en /api-docs)
  const hostActual = String(req.headers?.host || '').trim();
  if (hostActual) {
    const mismoHttp = `http://${hostActual}`;
    const mismoHttps = `https://${hostActual}`;
    if (origin === mismoHttp || origin === mismoHttps) {
      return true;
    }
  }

  // Lista blanca combinada con variables de entorno y dominios del proyecto en Render
  const fuentesOrigen = [
    process.env.ALLOWED_ORIGINS || '',
    process.env.FRONTEND_URL || '',
    process.env.RENDER_EXTERNAL_URL || '',
    'https://coupage-1.onrender.com',
    'https://coupage-qnus.onrender.com',
  ];
  const textoCombinado = fuentesOrigen.join(',');
  const partes = textoCombinado.split(',');
  const listaBlanca = partes.map(limpiarOrigen).filter(Boolean);

  if (listaBlanca.includes('*') || listaBlanca.includes(origin)) {
    return true;
  }
  return false;
}

// Construye las opciones de CORS para cada petición entrante
function evaluarCorsPorPeticion(req, callback) {
  const originEntrante = req.headers?.origin;
  const permitido = esOrigenPermitido(req, originEntrante);

  if (!permitido) {
    const errorCors = new Error('Acceso no permitido por política de CORS');
    return callback(errorCors);
  }

  const opcionesAprobadas = {
    origin: true,
    methods: METODOS_PERMITIDOS,
    allowedHeaders: CABECERAS_PERMITIDAS,
    exposedHeaders: CABECERAS_EXPUESTAS,
    credentials: true,
  };
  return callback(null, opcionesAprobadas);
}

// Middleware exportado para Express
export default cors(evaluarCorsPorPeticion);
