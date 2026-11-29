import crypto from 'crypto';
import { OrderRepository } from '../../dominio/puertos/OrderRepository.js';

// Adaptador en memoria RAM (usa un Map) que cumple exactamente el mismo contrato que Firestore
// Sirve para correr tests ultrarrápidos sin internet y demostrar que el dominio está desacoplado
export class InMemoryOrderRepository extends OrderRepository {
  constructor(initialOrders = []) {
    super();
    this.store = new Map();
    for (const ord of initialOrders) {
      const id = ord.id || crypto.randomUUID();
      this.store.set(id, { ...ord, id });
    }
  }

  async guardar(order) {
    const id = order.id || `mem-ord-${crypto.randomUUID().slice(0, 8)}`;
    const registro = {
      id,
      orderNumber: order.orderNumber,
      ownerId: order.ownerId || null,
      customer: structuredClone(order.customer),
      items: structuredClone(order.items),
      totalAmount: order.totalAmount,
      status: order.status,
      history: structuredClone(order.history),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    };
    this.store.set(id, registro);
    return structuredClone(registro);
  }

  async obtenerTodos(filtros = {}) {
    let lista = Array.from(this.store.values()).map((item) => structuredClone(item));
    if (filtros.status) {
      lista = lista.filter((item) => item.status === filtros.status);
    }
    return lista.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async obtenerPorId(id) {
    if (!this.store.has(id)) return null;
    return structuredClone(this.store.get(id));
  }

  async actualizarEstado(id, nuevoEstado, eventoHistorial) {
    if (!this.store.has(id)) return null;
    const actual = this.store.get(id);
    const actualizado = {
      ...actual,
      status: nuevoEstado,
      updatedAt: eventoHistorial?.timestamp || new Date(),
      history: [...(actual.history || []), structuredClone(eventoHistorial)]
    };
    this.store.set(id, actualizado);
    return structuredClone(actualizado);
  }
}

