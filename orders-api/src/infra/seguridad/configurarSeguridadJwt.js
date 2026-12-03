import { VerificadorJwtAsimetrico } from './VerificadorJwtAsimetrico.js';
import {
  ROLES,
  crearMiddlewareAutenticacion,
  requerirRol,
} from '../http/middlewares/authMiddleware.js';

const KID_POR_DEFECTO = 'coupage-key-1';
const URL_CATALOGO_POR_DEFECTO = 'http://127.0.0.1:8000/api';
const TIEMPO_MAXIMO_DESCARGA_MS = 5000;

// Limpia los saltos de línea cuando la clave pública viene en una sola línea desde Render
export function normalizarClavePem(textoCrudo) {
  const texto = String(textoCrudo || '').trim();
  const textoConSaltos = texto.replace(/\\n/g, '\n');
  return textoConSaltos;
}

// Obtiene la URL base de Django quitándole barras sobrantes al final
function obtenerUrlBaseCatalogo() {
  const urlCruda =
    process.env.CATALOG_API_URL ||
    process.env.NEXT_PUBLIC_CATALOG_API_URL ||
    URL_CATALOGO_POR_DEFECTO;
  const urlLimpia = urlCruda.trim().replace(/\/+$/, '');
  return urlLimpia;
}

// Pide a Django el diccionario de claves públicas vigentes cuando Node no la tiene en memoria
export async function pedirClavesPublicasADjango() {
  const urlBase = obtenerUrlBaseCatalogo();
  const urlClaves = `${urlBase}/auth/keys/`;
  const controlTiempo = AbortSignal.timeout(TIEMPO_MAXIMO_DESCARGA_MS);
  const cabeceras = { Accept: 'application/json' };
  const opcionesFetch = {
    method: 'GET',
    headers: cabeceras,
    signal: controlTiempo,
  };

  try {
    const respuesta = await fetch(urlClaves, opcionesFetch);
    if (!respuesta.ok) {
      return {};
    }
    const diccionario = await respuesta.json();
    return diccionario;
  } catch {
    return {};
  }
}

// Arma el verificador JWT y los middlewares listos para enchufar en las rutas de Express
export function crearSeguridadJwt({
  clavesIniciales = null,
  descargador = pedirClavesPublicasADjango,
} = {}) {
  const kidEnv = String(process.env.JWT_KEY_ID || KID_POR_DEFECTO).trim();
  const kid = kidEnv || KID_POR_DEFECTO;
  const clavePublicaEnv = normalizarClavePem(process.env.JWT_PUBLIC_KEY);

  const diccionarioInicial = {};
  if (clavesIniciales && typeof clavesIniciales === 'object') {
    Object.assign(diccionarioInicial, clavesIniciales);
  } else if (clavePublicaEnv) {
    diccionarioInicial[kid] = clavePublicaEnv;
  }

  const opcionesVerificador = {
    clavesPublicas: diccionarioInicial,
    emisorEsperado: 'coupage-auth',
    audienciaEsperada: 'coupage-orders-api',
    descargarClavesPublicas: descargador,
  };
  const verificador = new VerificadorJwtAsimetrico(opcionesVerificador);

  const configOpcional = { obligatorio: false };
  const configObligatoria = { obligatorio: true };

  const autenticacionOpcional = crearMiddlewareAutenticacion(verificador, configOpcional);
  const exigirToken = crearMiddlewareAutenticacion(verificador, configObligatoria);
  const exigirRolPersonal = requerirRol(ROLES.ADMIN, ROLES.OPERADOR);
  const middlewaresAdmin = [exigirToken, exigirRolPersonal];

  return {
    verificador,
    autenticacionOpcional,
    exigirToken,
    exigirRolPersonal,
    middlewaresAdmin,
  };
}

