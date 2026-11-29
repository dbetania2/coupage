import {
  AutenticacionError,
  AutorizacionError
} from '../../../dominio/errores/ErroresDominio.js';

// Los 3 roles del sistema exigidos en la Sección 4.5 y 5.5 (Grupo 5)
export const ROLES = Object.freeze({
  ADMIN: 'admin',
  OPERADOR: 'operador',
  CLIENTE: 'cliente'
});

// Middleware de Autenticación (401): verifica el token e inyecta la identidad en req.uid y req.usuario
// La identidad jamás se lee desde req.body para evitar suplantación (Bloque 3.2)
export function crearMiddlewareAutenticacion(verificador, { obligatorio = true } = {}) {
  return async function middlewareAutenticacion(req, res, next) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        if (!obligatorio) return next();
        throw new AutenticacionError('Falta la cabecera Authorization: Bearer <token>.');
      }

      if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
        throw new AutenticacionError('Formato de cabecera Authorization inválido. Use Bearer <token>.');
      }

      const payload = await verificador.verificarToken(authHeader.slice(7).trim());

      req.uid = payload.sub;
      req.usuario = Object.freeze({
        uid: payload.sub,
        email: payload.email || `${payload.sub}@coupage.local`,
        rol: payload.rol || payload.role || (payload.is_staff ? ROLES.ADMIN : ROLES.CLIENTE),
        jti: payload.jti || null
      });

      return next();
    } catch (error) {
      return next(error);
    }
  };
}

// Middleware de Autorización por Rol (403): verifica que el usuario autenticado tenga uno de los roles permitidos
export function requerirRol(...rolesPermitidos) {
  return function middlewareAutorizacion(req, res, next) {
    if (!req.usuario || !req.uid) {
      return next(new AutenticacionError('Se requiere autenticación previa para verificar permisos.'));
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return next(
        new AutorizacionError(
          `El rol '${req.usuario.rol}' no tiene permiso para realizar esta acción.`
        )
      );
    }

    return next();
  };
}

// Verificación de Autorización por Recurso (403): un cliente solo puede acceder a sus propios pedidos
// Los roles admin y operador pueden acceder a todos los pedidos para gestionarlos
export function verificarAccesoAPedido(usuarioAutenticado, pedido) {
  if (!usuarioAutenticado) return;

  if (usuarioAutenticado.rol === ROLES.ADMIN || usuarioAutenticado.rol === ROLES.OPERADOR) {
    return;
  }

  const esDuenioPorUid = Boolean(pedido.ownerId && pedido.ownerId === usuarioAutenticado.uid);
  const esDuenioPorEmail = Boolean(
    pedido.customer?.email &&
      usuarioAutenticado.email &&
      pedido.customer.email.toLowerCase() === usuarioAutenticado.email.toLowerCase()
  );

  if (!esDuenioPorUid && !esDuenioPorEmail) {
    throw new AutorizacionError('No tiene permiso para acceder a un pedido que pertenece a otro cliente.');
  }
}
