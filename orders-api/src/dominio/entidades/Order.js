// Entidad principal del Pedido (Dominio puro)
// Este archivo solo tiene las reglas del negocio: no conoce Express ni Firebase

import { ReglaDeNegocioError, TransicionInvalidaError } from '../errores/ErroresDominio.js';

// Todos los estados por los que puede pasar un pedido en la vinoteca
export const ESTADOS_ORDEN = {
  PENDIENTE: 'PENDIENTE',
  CONFIRMADO: 'CONFIRMADO',
  PREPARADO: 'PREPARADO',
  ENTREGADO: 'ENTREGADO',
  CANCELADO: 'CANCELADO',
  RECHAZADO: 'RECHAZADO'
};

// Estados finales: cuando un pedido llega acá, queda cerrado y ya no se puede tocar más
const ESTADOS_TERMINALES = [
  ESTADOS_ORDEN.ENTREGADO,
  ESTADOS_ORDEN.CANCELADO,
  ESTADOS_ORDEN.RECHAZADO
];

// Mapa de qué cambios de estado están permitidos desde cada etapa
// Por ejemplo: de PENDIENTE puede pasar a CONFIRMADO, pero nunca saltar directo a ENTREGADO
const TRANSICIONES_VALIDAS = {
  [ESTADOS_ORDEN.PENDIENTE]: [ESTADOS_ORDEN.CONFIRMADO, ESTADOS_ORDEN.CANCELADO, ESTADOS_ORDEN.RECHAZADO],
  [ESTADOS_ORDEN.CONFIRMADO]: [ESTADOS_ORDEN.PREPARADO, ESTADOS_ORDEN.CANCELADO, ESTADOS_ORDEN.RECHAZADO],
  [ESTADOS_ORDEN.PREPARADO]: [ESTADOS_ORDEN.ENTREGADO, ESTADOS_ORDEN.RECHAZADO, ESTADOS_ORDEN.CANCELADO],
  [ESTADOS_ORDEN.ENTREGADO]: [],
  [ESTADOS_ORDEN.CANCELADO]: [],
  [ESTADOS_ORDEN.RECHAZADO]: []
};

export class Order {
  constructor({
    id = null,
    orderNumber,
    ownerId = null,
    customer,
    items,
    totalAmount,
    status = ESTADOS_ORDEN.PENDIENTE,
    history = [],
    createdAt = new Date(),
    updatedAt = new Date()
  }) {
    // Regla 1: No se puede crear un pedido con el carrito vacío
    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new ReglaDeNegocioError('La orden debe contener al menos un producto.');
    }

    // Regla 2: Cada vino del carrito tiene que pedir al menos 1 unidad (no acepta 0 ni negativos)
    for (const item of items) {
      if (!item.quantity || item.quantity < 1) {
        throw new ReglaDeNegocioError(`Cantidad inválida para el producto ${item.productName || item.productId}. Debe ser al menos 1.`);
      }
    }

    // Regla 3: El pedido sí o sí tiene que traer el nombre y el email del cliente
    if (!customer || !customer.name || !customer.email) {
      throw new ReglaDeNegocioError('Los datos del comprador (nombre y email) son obligatorios.');
    }

    // Si pasó todos los controles, guardamos los datos en la orden
    this.id = id;
    this.orderNumber = orderNumber;
    this.ownerId = ownerId;
    this.customer = customer;
    this.items = items;
    this.totalAmount = totalAmount;
    this.status = status;
    this.history = history;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  // Crea un pedido nuevo desde cero cuando el cliente compra en la web
  static crear({ orderNumber, ownerId = null, customer, items, totalAmount }) {
    const ahora = new Date();

    // Anotamos el primer movimiento en el historial de la orden
    const historialInicial = [
      {
        status: ESTADOS_ORDEN.PENDIENTE,
        timestamp: ahora,
        note: 'Solicitud de pedido creada en checkout',
        author: customer.email
      }
    ];

    // Regla 4: Todo pedido recién creado arranca siempre en estado PENDIENTE
    return new Order({
      orderNumber,
      ownerId,
      customer,
      items,
      totalAmount,
      status: ESTADOS_ORDEN.PENDIENTE,
      history: historialInicial,
      createdAt: ahora,
      updatedAt: ahora
    });
  }

  // Cambia el estado del pedido controlando que no se salteen etapas
  cambiarEstado(nuevoEstado, autor = 'sistema', nota = '') {
    // Si el pedido ya estaba entregado, cancelado o rechazado, frenamos el cambio con error
    if (ESTADOS_TERMINALES.includes(this.status)) {
      throw new TransicionInvalidaError(`No se puede modificar una orden en estado terminal: ${this.status}`);
    }

    // Nos fijamos en el mapa si desde el estado actual está permitido ir al nuevo estado
    const destinosPermitidos = TRANSICIONES_VALIDAS[this.status] || [];
    if (!destinosPermitidos.includes(nuevoEstado)) {
      throw new TransicionInvalidaError(`Transición inválida: no se puede pasar de ${this.status} a ${nuevoEstado}.`);
    }

    const ahora = new Date();
    this.status = nuevoEstado;
    this.updatedAt = ahora;

    // Regla 5: Agregamos el cambio al historial sin borrar los movimientos anteriores
    this.history.push({
      status: nuevoEstado,
      timestamp: ahora,
      note: nota || `Cambio de estado a ${nuevoEstado}`,
      author: autor
    });
  }

  // Transforma el pedido a un objeto JSON común listo para guardarse en la base de datos
  toPlainObject() {
    return {
      orderNumber: this.orderNumber,
      ownerId: this.ownerId,
      customer: this.customer,
      items: this.items,
      totalAmount: this.totalAmount,
      status: this.status,
      history: this.history,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}
