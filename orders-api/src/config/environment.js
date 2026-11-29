import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(import.meta.dirname, '..', '..', '.env') });

const VARIABLES_OBLIGATORIAS_FIRESTORE = [
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY'
];

// Valida al arrancar que no falten variables críticas (Fallo cerrado / Fail-Fast)
export function validarEntornoObligatorio(env = process.env) {
  const usaMemoria = env.PERSISTENCE_ADAPTER === 'memory';
  const esTest = env.NODE_ENV === 'test';

  if (!usaMemoria && !esTest) {
    for (const nombreVar of VARIABLES_OBLIGATORIAS_FIRESTORE) {
      const valor = env[nombreVar];
      if (typeof valor !== 'string' || !valor.trim()) {
        console.error(`[FATAL] Variable de entorno faltante o vacía: ${nombreVar}`);
        process.exit(1);
      }
    }
  }

  const rawPort = env.PORT ?? 3000;
  const parsedPort = Number(rawPort);
  if (!Number.isInteger(parsedPort) || parsedPort <= 0 || parsedPort > 65535) {
    console.error(`[FATAL] La variable PORT debe ser un entero válido entre 1 y 65535. Valor recibido: ${rawPort}`);
    process.exit(1);
  }

  return parsedPort;
}

const rawPort = process.env.PORT ?? 3000;

export default {
  port: Number.isInteger(Number(rawPort)) ? Number(rawPort) : 3000,
  nodeEnv: process.env.NODE_ENV ?? 'development',
  persistenceAdapter: process.env.PERSISTENCE_ADAPTER ?? 'firestore',
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? process.env.FRONTEND_URL ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
};
