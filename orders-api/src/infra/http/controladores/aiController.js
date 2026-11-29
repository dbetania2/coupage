import { isValidSessionId } from '../../db/FirestoreAiSessionRepository.js';
import {
  EntidadNoEncontradaError,
  ReglaDeNegocioError,
  SolicitudInvalidaError
} from '../../../dominio/errores/ErroresDominio.js';

const MAX_MESSAGE_LENGTH = 600;
const MAX_SSE_HISTORY = 200;
const CAMPOS_PERMITIDOS_CHAT = new Set(['message', 'sessionId', 'stream']);
const CLAVES_PELIGROSAS = new Set(['__proto__', 'constructor', 'prototype']);

export class AiController {
  constructor({ asistenteService, sessionRepository }) {
    this.asistenteService = asistenteService;
    this.sessionRepository = sessionRepository;
    // Secuencia monótona e historial en memoria para recuperación SSE tras microcortes (Bloque 7.11 y 7.12)
    this.seqActual = 0;
    this.historialEventosSse = [];
  }

  #registrarEventoSse(eventType, payload) {
    this.seqActual += 1;
    const evento = {
      seq: this.seqActual,
      event: eventType,
      data: { ...payload, seq: this.seqActual },
      timestamp: new Date().toISOString()
    };
    this.historialEventosSse.push(evento);
    if (this.historialEventosSse.length > MAX_SSE_HISTORY) {
      this.historialEventosSse = this.historialEventosSse.slice(-MAX_SSE_HISTORY);
    }
    return evento;
  }

  obtenerEstado = async (req, res, next) => {
    try {
      const status = await this.asistenteService.obtenerEstado();
      return res.status(200).json(status);
    } catch (error) {
      return next(error);
    }
  };

  // GET /api/ai/sessions con soporte de paginación estable por cursor (?cursor=&limit= - Bloque 1.5)
  listarSesiones = async (req, res, next) => {
    try {
      const rawLimit = req.query?.limit !== undefined ? Number(req.query.limit) : 20;
      if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 50) {
        throw new ReglaDeNegocioError('El parámetro limit debe ser un entero entre 1 y 50.');
      }

      const cursor = typeof req.query?.cursor === 'string' ? req.query.cursor.trim() : null;
      const sessions = await this.sessionRepository.listarSesiones(50);

      let inicio = 0;
      if (cursor) {
        if (!isValidSessionId(cursor)) {
          throw new SolicitudInvalidaError('El cursor proporcionado tiene un formato inválido.');
        }
        const idx = sessions.findIndex((s) => s.id === cursor);
        inicio = idx >= 0 ? idx + 1 : sessions.length;
      }

      const porcion = sessions.slice(inicio, inicio + rawLimit);
      return res.status(200).json(porcion);
    } catch (error) {
      return next(error);
    }
  };

  // GET /api/ai/sessions/:id con ETag fuerte y respuesta 304 Not Modified (Bloque 1.4, 1.6 y 4.11)
  obtenerSesion = async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!isValidSessionId(id)) {
        throw new SolicitudInvalidaError('Identificador de sesión inválido.');
      }

      const session = await this.sessionRepository.obtenerPorId(id);
      if (!session) {
        throw new EntidadNoEncontradaError('La sesión solicitada no existe.');
      }

      const version = Array.isArray(session.messages) ? session.messages.length : 0;
      const etag = `"ai-sess-${session.id}-v${version}"`;
      res.setHeader('ETag', etag);

      if (req.headers['if-none-match'] === etag) {
        return res.status(304).end();
      }

      return res.status(200).json(session);
    } catch (error) {
      return next(error);
    }
  };

  eliminarSesion = async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!isValidSessionId(id)) {
        throw new SolicitudInvalidaError('Identificador de sesión inválido.');
      }

      await this.sessionRepository.eliminarSesion(id);
      return res.status(200).json({ deleted: true, id });
    } catch (error) {
      return next(error);
    }
  };

  // GET /api/ai/events: Recuperación de eventos perdidos con Last-Event-ID o ?desde=seq (Bloque 7.3 y 7.11)
  recuperarEventos = (req, res, next) => {
    try {
      const rawDesde = req.headers['last-event-id'] ?? req.query?.desde ?? 0;
      const ultimoSeq = Number(rawDesde);

      if (!Number.isInteger(ultimoSeq) || ultimoSeq < 0) {
        throw new ReglaDeNegocioError('El identificador de secuencia (Last-Event-ID / desde) debe ser un entero no negativo.');
      }

      const pendientes = this.historialEventosSse.filter((ev) => ev.seq > ultimoSeq);

      if (req.headers.accept && req.headers.accept.includes('text/event-stream')) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        for (const ev of pendientes) {
          res.write(`id: ${ev.seq}\nevent: ${ev.event}\ndata: ${JSON.stringify(ev.data)}\n\n`);
        }
        return res.end();
      }

      return res.status(200).json({
        desdeSeq: ultimoSeq,
        ultimoSeqActual: this.seqActual,
        eventosRecuperados: pendientes
      });
    } catch (error) {
      return next(error);
    }
  };

  // POST /api/ai/chat con Whitelisting, validación estricta sin coerción y SSE numerado con seq
  chat = async (req, res, next) => {
    try {
      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        throw new SolicitudInvalidaError('El cuerpo de la petición debe ser un objeto JSON.');
      }

      // Política de Lista Blanca (Whitelisting Anti-Mass Assignment y Anti-Prototype Pollution - Bloques 2.5 y 5.4)
      for (const key of Object.keys(req.body)) {
        if (CLAVES_PELIGROSAS.has(key) || !CAMPOS_PERMITIDOS_CHAT.has(key)) {
          throw new ReglaDeNegocioError(`Campo no autorizado en la consulta: '${key}'.`);
        }
      }

      const { message, sessionId, stream } = req.body;

      // Verificación estricta de tipos primitivos sin coerción implícita (Bloque 2.1, 2.2 y 5.2)
      if (typeof message !== 'string') {
        throw new ReglaDeNegocioError('El campo message debe ser estrictamente una cadena de texto (string).');
      }

      if (stream !== undefined && typeof stream !== 'boolean') {
        throw new ReglaDeNegocioError('El campo stream debe ser estrictamente un valor booleano.');
      }

      // Sanitización previa (.trim) antes de evaluar longitud (Bloque 5.5)
      const cleanMessage = message.trim();
      if (!cleanMessage) {
        throw new ReglaDeNegocioError('El mensaje de consulta es obligatorio y no puede estar vacío.');
      }

      if (cleanMessage.length > MAX_MESSAGE_LENGTH) {
        throw new ReglaDeNegocioError(`La consulta no puede superar los ${MAX_MESSAGE_LENGTH} caracteres.`);
      }

      if (sessionId !== undefined && sessionId !== null && !isValidSessionId(sessionId)) {
        throw new ReglaDeNegocioError('Identificador de sesión inválido.');
      }

      const esNuevaSesion = !sessionId;
      const result = await this.asistenteService.procesarConsulta({
        message: cleanMessage,
        sessionId: sessionId ?? null,
      });

      if (stream) {
        let clienteDesconectado = false;
        req.on('close', () => {
          clienteDesconectado = true;
        });

        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const metaEv = this.#registrarEventoSse('meta', {
          sessionId: result.sessionId,
          sessionTitle: result.sessionTitle,
          toolTraces: result.toolTraces,
          usage: result.usage,
          guardrailTriggered: result.guardrailTriggered,
        });
        res.write(`id: ${metaEv.seq}\nevent: meta\ndata: ${JSON.stringify(metaEv.data)}\n\n`);

        const chunks = result.reply.match(/.{1,48}(\s|$)|\S+/g) || [result.reply];
        for (const chunk of chunks) {
          if (clienteDesconectado) break;
          const deltaEv = this.#registrarEventoSse('delta', {
            sessionId: result.sessionId,
            text: chunk
          });
          res.write(`id: ${deltaEv.seq}\nevent: delta\ndata: ${JSON.stringify(deltaEv.data)}\n\n`);
        }

        if (!clienteDesconectado) {
          const doneEv = this.#registrarEventoSse('done', {
            sessionId: result.sessionId,
            done: true
          });
          res.write(`id: ${doneEv.seq}\nevent: done\ndata: ${JSON.stringify(doneEv.data)}\n\n`);
        }
        return res.end();
      }

      // Si se creó una nueva sesión de consulta, expone la cabecera Location del recurso (Bloque 1.2)
      if (esNuevaSesion && result.sessionId) {
        res.location(`/api/ai/sessions/${result.sessionId}`);
      }

      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  };
}

