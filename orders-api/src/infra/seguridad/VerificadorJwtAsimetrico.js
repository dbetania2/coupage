import crypto from 'crypto';
import { AutenticacionError } from '../../dominio/errores/ErroresDominio.js';

// El servidor impone RS256 como único algoritmo válido y nunca acepta el que pida el token
const ALGORITMO_FIJO_SERVIDOR = 'RS256';

// Solo permite letras, números, guion y guion bajo en el nombre de la clave (kid)
// Esto frena intentos de meter rutas de carpetas como "../"
const KID_SEGURO_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

// Palabras prohibidas en JavaScript para que nadie pueda romper el objeto en memoria
const CLAVES_PROTOTIPO_PROHIBIDAS = new Set(['__proto__', 'constructor', 'prototype', 'toString', 'valueOf']);

// Convierte una parte del token (que viene en texto Base64URL) a un objeto JSON normal
function parsearSegmentoBase64Url(segmento, nombre) {
  if (typeof segmento !== 'string' || !segmento || !/^[A-Za-z0-9_-]+$/.test(segmento)) {
    throw new AutenticacionError(`Segmento ${nombre} del token malformado.`);
  }
  try {
    const obj = JSON.parse(Buffer.from(segmento, 'base64url').toString('utf8'));
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      throw new Error('No es un objeto JSON');
    }
    return obj;
  } catch {
    throw new AutenticacionError(`El segmento ${nombre} del JWT no es un JSON válido.`);
  }
}

// Verificador de tokens JWT con clave pública (asimétrico)
export class VerificadorJwtAsimetrico {
  constructor({
    clavesPublicas = {},
    emisorEsperado = 'coupage-auth',
    audienciaEsperada = 'coupage-orders-api',
    minimoEntreDescargasMs = 60_000,
    descargarClavesPublicas = null,
    relojMs = () => Date.now()
  } = {}) {
    // Diccionario en memoria donde guardamos las claves públicas identificadas por su nombre (kid)
    this.clavesPublicas = new Map();
    this.cargarDiccionarioClaves(clavesPublicas);

    // Quién emitió el token (iss) y para qué sistema es válido (aud)
    this.emisorEsperado = emisorEsperado;
    this.audienciaEsperada = audienciaEsperada;

    // Tiempo mínimo de espera (1 minuto) antes de volver a pedir claves nuevas por red
    this.minimoEntreDescargasMs = minimoEntreDescargasMs;
    this.descargarClavesPublicas = descargarClavesPublicas;
    this.relojMs = relojMs;
    this.ultimaDescargaMs = this.clavesPublicas.size > 0 ? this.relojMs() : 0;

    // Lista negra de tokens anulados antes de su vencimiento (por su ID único jti)
    this.jtiRevocados = new Set();
  }

  // Guarda las claves públicas en el Map validando que sean propias con Object.hasOwn
  cargarDiccionarioClaves(diccionario) {
    if (!diccionario || typeof diccionario !== 'object') return;
    for (const kid of Object.keys(diccionario)) {
      if (Object.hasOwn(diccionario, kid) && this.esKidValido(kid) && typeof diccionario[kid] === 'string') {
        this.clavesPublicas.set(kid, diccionario[kid]);
      }
    }
  }

  // Revisa que el nombre de la clave (kid) sea limpio y no tenga trampas como "__proto__" o "../"
  esKidValido(kid) {
    return (
      typeof kid === 'string' &&
      !CLAVES_PROTOTIPO_PROHIBIDAS.has(kid) &&
      KID_SEGURO_REGEX.test(kid)
    );
  }

  // Anota el ID de un token en la lista negra para que no pueda volver a usarse
  revocarJti(jti) {
    if (typeof jti === 'string' && jti.trim()) {
      this.jtiRevocados.add(jti.trim());
    }
  }

  // Busca la clave pública según el kid que trae el token
  async obtenerClavePublicaSegura(kid) {
    if (!this.esKidValido(kid)) {
      throw new AutenticacionError('Identificador de clave (kid) inválido.');
    }

    // Si ya tenemos la clave en memoria, la devolvemos al instante
    if (this.clavesPublicas.has(kid)) {
      return this.clavesPublicas.get(kid);
    }

    // Si no la tenemos, nos fijamos si ya pasó el tiempo mínimo para descargar claves nuevas
    // Si un atacante manda miles de kids inventados seguidos, no descargamos nada y evitamos que cuelgue el servidor
    if (typeof this.descargarClavesPublicas === 'function') {
      const ahora = this.relojMs();
      if (ahora - this.ultimaDescargaMs >= this.minimoEntreDescargasMs) {
        this.ultimaDescargaMs = ahora;
        const nuevasClaves = await this.descargarClavesPublicas();
        this.cargarDiccionarioClaves(nuevasClaves);
        if (this.clavesPublicas.has(kid)) {
          return this.clavesPublicas.get(kid);
        }
      }
    }

    throw new AutenticacionError('La clave pública indicada en kid no está registrada.');
  }

  // Revisa el token de punta a punta antes de dejar pasar al usuario
  async verificarToken(tokenRaw) {
    if (typeof tokenRaw !== 'string' || !tokenRaw.trim()) {
      throw new AutenticacionError('Token de autenticación no proporcionado.');
    }

    // Limpia la palabra "Bearer " si viene incluida y separa el token en sus 3 partes por el punto
    const token = tokenRaw.startsWith('Bearer ') ? tokenRaw.slice(7).trim() : tokenRaw.trim();
    const partes = token.split('.');
    if (partes.length !== 3 || !partes[0] || !partes[1] || !partes[2]) {
      throw new AutenticacionError('Formato JWT inválido.');
    }

    // 1ra parte: header (datos de la firma), 2da parte: payload (datos del usuario), 3ra parte: firma
    const [headerB64, payloadB64, signatureB64] = partes;
    const header = parsearSegmentoBase64Url(headerB64, 'header');
    const payload = parsearSegmentoBase64Url(payloadB64, 'payload');

    // Paso 1: Si el token dice "alg: none" o "HS256", lo rechazamos porque solo aceptamos RS256
    if (header.alg !== ALGORITMO_FIJO_SERVIDOR) {
      throw new AutenticacionError(`Algoritmo '${String(header.alg)}' no permitido. Se exige ${ALGORITMO_FIJO_SERVIDOR}.`);
    }

    // Paso 2: Buscamos en nuestro diccionario la clave pública que corresponde al kid del header
    const clavePublicaPem = await this.obtenerClavePublicaSegura(header.kid);

    // Paso 3: Comprobamos matemáticamente con la clave pública si la firma es auténtica y nadie tocó los datos
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();

    let firmaValida = false;
    try {
      firmaValida = verifier.verify(clavePublicaPem, Buffer.from(signatureB64, 'base64url'));
    } catch {
      firmaValida = false;
    }

    if (!firmaValida) {
      throw new AutenticacionError('Firma criptográfica del token inválida.');
    }

    // Paso 4: Revisamos la fecha de vencimiento (exp) para asegurarnos de que el token no esté vencido
    const ahoraSegundos = Math.floor(this.relojMs() / 1000);
    if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp) || ahoraSegundos >= payload.exp) {
      throw new AutenticacionError('El token ha expirado o carece de exp válido.');
    }

    // Paso 5: Revisamos que el token haya sido creado para nuestra API (aud) y no para otro sistema
    if (this.audienciaEsperada && payload.aud !== this.audienciaEsperada) {
      throw new AutenticacionError('Audiencia (aud) inválida para esta API.');
    }

    // Paso 6: Revisamos que lo haya emitido nuestro servidor de login autorizado (iss)
    if (this.emisorEsperado && payload.iss !== this.emisorEsperado) {
      throw new AutenticacionError('Emisor (iss) no reconocido.');
    }

    // Paso 7: Revisamos que traiga el ID del usuario (sub)
    if (typeof payload.sub !== 'string' || !payload.sub.trim()) {
      throw new AutenticacionError('El token carece de identificador de usuario (sub).');
    }

    // Paso 8: Revisamos que el token no haya sido cancelado en la lista negra (jti)
    if (payload.jti && this.jtiRevocados.has(String(payload.jti))) {
      throw new AutenticacionError('El token ha sido revocado.');
    }

    return payload;
  }
}
