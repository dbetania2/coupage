import { EntidadNoEncontradaError } from '../../../dominio/errores/ErroresDominio.js';
import { verificarAccesoAPedido } from '../middlewares/authMiddleware.js';
import { calcularEtagPedido } from '../../../aplicacion/casosUso/CambiarEstadoPedido.js';

// Controlador HTTP para endpoints de pedidos
export class OrderController {
  constructor({ crearPedido, listarPedidos, cambiarEstadoPedido = null, orderRepository = null }) {
    this.crearPedido = crearPedido;
    this.listarPedidos = listarPedidos;
    this.cambiarEstadoPedido = cambiarEstadoPedido;
    this.orderRepository = orderRepository;
  }

  // POST /api/orders
  crear = async (req, res, next) => {
    try {
      // La identidad del dueño sale siempre del token verificado (req.uid), nunca del body
      const datosCreacion = {
        customer: req.body.customer,
        items: req.body.items,
        ownerId: req.uid || null
      };
      const pedidoCreado = await this.crearPedido.ejecutar(datosCreacion);
      if (pedidoCreado?.id) {
        res.location(`/api/orders/${pedidoCreado.id}`);
      }
      return res.status(201).json({
        message: 'Pedido creado exitosamente.',
        order: pedidoCreado
      });
    } catch (error) {
      return next(error);
    }
  };

  // GET /api/orders
  listar = async (req, res, next) => {
    try {
      const { status } = req.query;
      const pedidos = await this.listarPedidos.ejecutar({ status });
      return res.status(200).json(pedidos);
    } catch (error) {
      return next(error);
    }
  };

  // GET /api/orders/:id (con verificación de autorización por recurso: 403 si un cliente pide un pedido ajeno)
  obtenerPorId = async (req, res, next) => {
    try {
      const { id } = req.params;
      const repositorio = this.orderRepository || this.listarPedidos?.orderRepository;
      const pedido = await repositorio.obtenerPorId(id);

      if (!pedido) {
        throw new EntidadNoEncontradaError(`El pedido con ID '${id}' no existe.`);
      }

      // Verifica que si es un cliente, solo pueda ver su propio pedido (403 si es ajeno)
      verificarAccesoAPedido(req.usuario, pedido);

      const etag = calcularEtagPedido(pedido);
      if (etag) {
        res.setHeader('ETag', etag);
      }

      return res.status(200).json(pedido);
    } catch (error) {
      return next(error);
    }
  };

  // PATCH /api/orders/:id/status
  cambiarEstado = async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status, note } = req.body;
      const autor = req.usuario?.email || req.usuario?.uid || 'administrador';
      const ifMatch = req.headers['if-match'] || null;

      const pedidoActualizado = await this.cambiarEstadoPedido.ejecutar({
        id,
        nuevoEstado: status,
        nota: note || '',
        autor,
        ifMatch
      });

      const nuevoEtag = calcularEtagPedido(pedidoActualizado);
      if (nuevoEtag) {
        res.setHeader('ETag', nuevoEtag);
      }

      return res.status(200).json({
        message: `Estado del pedido actualizado a ${pedidoActualizado.status}.`,
        order: pedidoActualizado
      });
    } catch (error) {
      return next(error);
    }
  };
}


