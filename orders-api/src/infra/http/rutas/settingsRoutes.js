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

export function createSettingsRouter(settingsRepository) {
  const router = Router();

  // GET /api/settings (público para que la tienda y el panel lean datos vigentes)
  router.get('/', async (req, res, next) => {
    try {
      const settings = await settingsRepository.obtener();
      return res.status(200).json(settings);
    } catch (error) {
      return next(error);
    }
  });

  // PATCH /api/settings (guarda los parámetros comerciales en el servidor)
  router.patch('/', async (req, res, next) => {
    try {
      const { error, value } = storeSettingsSchema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });
      if (error) {
        error.isJoi = true;
        return next(error);
      }

      const saved = await settingsRepository.guardar(value);
      return res.status(200).json({
        message: 'Configuración comercial actualizada.',
        settings: saved,
      });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

