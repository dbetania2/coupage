import { Order } from '../../dominio/entidades/Order.js';
import {
  EntidadNoEncontradaError,
  PrecondicionFallidaError
} from '../../dominio/errores/ErroresDominio.js';

// Calcula una etiqueta de versión débil a partir del estado y largo del historial del pedido
export function calcularEtagPedido(pedido) {
  if (!pedido || !pedido.id) return '';
  const version = Array.isArray(pedido.history) ? pedido.history.length : 1;
  return `W/"${pedido.id}-${pedido.status}-${version}"`;
}

// Caso de uso: valida la transición en la máquina de estados y guarda el cambio de forma atómica
export class CambiarEstadoPedido {
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }

  async ejecutar({ id, nuevoEstado, nota = '', autor = 'administrador', ifMatch = null }) {
    const datosActuales = await this.orderRepository.obtenerPorId(id);

    if (!datosActuales) {
      throw new EntidadNoEncontradaError(`El pedido con ID '${id}' no existe.`);
    }

    // Control de concurrencia optimista si el cliente envía cabecera If-Match
    if (ifMatch) {
      const etagActual = calcularEtagPedido(datosActuales);
      if (ifMatch.trim() !== etagActual) {
        throw new PrecondicionFallidaError(
          'El pedido fue modificado por otro operador. Recargá la lista antes de cambiar el estado.'
        );
      }
    }

    // Reconstruye la entidad de dominio para aplicar las reglas de transición (FSM)
    const orden = new Order(datosActuales);
    orden.cambiarEstado(nuevoEstado, autor, nota);

    const nuevoEvento = orden.history[orden.history.length - 1];
    const pedidoActualizado = await this.orderRepository.actualizarEstado(
      id,
      orden.status,
      nuevoEvento
    );

    if (!pedidoActualizado) {
      throw new EntidadNoEncontradaError(`El pedido con ID '${id}' ya no existe.`);
    }

    return pedidoActualizado;
  }
}

