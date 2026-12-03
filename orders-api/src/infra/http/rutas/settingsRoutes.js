import { Router } from 'express';
import Joi from 'joi';

const storeSettingsSchema = Joi.object({
  businessName: Joi.string().trim().min(2).max(80).required().messages({
    'string.empty': 'El nombre comercial es obligatorio.',
  }),
  whatsappPhone: Joi.string().trim().max(30).allow('').required(),
  pickupAddress: Joi.string().trim().min(4).max(180).required().messages({
    'string.empty': 'La dirección de retiro es obligatoria.',
  }),
  openingHours: Joi.string().trim().min(3).max(120).required().messages({
    'string.empty': 'El horario de atención es obligatorio.',
  }),
  whatsappTemplate: Joi.string().trim().min(5).max(500).required().messages({
    'string.empty': 'El mensaje plantilla es obligatorio.',
  }),
});

export function createSettingsRouter(settingsRepository, { authMiddlewares = [] } = {}) {
  const router = Router();
  const listaPermisosAdmin = Array.isArray(authMiddlewares) ? authMiddlewares : [];

  // Lectura pública para que la tienda muestre dirección, horarios y WhatsApp
  async function obtenerConfiguracion(req, res, next) {
    try {
      const settings = await settingsRepository.obtener();
      return res.status(200).json(settings);
    } catch (error) {
      return next(error);
    }
  }

  // Escritura protegida solo para personal autorizado del panel admin
  async function actualizarConfiguracion(req, res, next) {
    try {
      const opcionesValidacion = {
        abortEarly: false,
        stripUnknown: true,
      };
      const { error, value } = storeSettingsSchema.validate(req.body, opcionesValidacion);
      if (error) {
        error.isJoi = true;
        return next(error);
      }

      const saved = await settingsRepository.guardar(value);
      const respuestaOk = {
        message: 'Configuración comercial actualizada.',
        settings: saved,
      };
      return res.status(200).json(respuestaOk);
    } catch (error) {
      return next(error);
    }
  }

  router.get('/', obtenerConfiguracion);
  router.patch('/', ...listaPermisosAdmin, actualizarConfiguracion);

  return router;
}

