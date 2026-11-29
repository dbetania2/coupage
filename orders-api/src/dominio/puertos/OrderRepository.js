// Puerto / Contrato que define qué operaciones de guardado y lectura necesita el dominio
// No sabe si por detrás hay Firebase Firestore, SQL o un Map en la memoria RAM
export class OrderRepository {
  async guardar(order) {
    throw new Error('Método guardar no implementado');
  }

  async obtenerTodos(filtros = {}) {
    throw new Error('Método obtenerTodos no implementado');
  }

  async obtenerPorId(id) {
    throw new Error('Método obtenerPorId no implementado');
  }

  async actualizarEstado(id, nuevoEstado, eventoHistorial) {
    throw new Error('Método actualizarEstado no implementado');
  }
}


