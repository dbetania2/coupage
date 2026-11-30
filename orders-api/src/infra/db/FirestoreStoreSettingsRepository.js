// Valores comerciales predeterminados de la tienda
export const DEFAULT_STORE_SETTINGS = {
  businessName: 'Tu Gusto Gourmet',
  whatsappPhone: '+54 9 362 400-0000',
  pickupAddress: 'Julio A. Roca esq. Echeverría, Resistencia, Chaco',
  openingHours: 'Lunes a Sábados de 9:00 a 20:00 hs',
  whatsappTemplate:
    'Hola {cliente}, te escribimos de {negocio} por tu solicitud de pedido {pedido}. ¿Confirmamos disponibilidad y entrega?',
};

// Repositorio en Cloud Firestore para el documento único settings/store
export class FirestoreStoreSettingsRepository {
  constructor(db) {
    this.docRef = db.collection('settings').doc('store');
  }

  async obtener() {
    const snap = await this.docRef.get();
    if (!snap.exists) {
      return { ...DEFAULT_STORE_SETTINGS };
    }
    const data = snap.data() || {};
    return {
      businessName: data.businessName || DEFAULT_STORE_SETTINGS.businessName,
      whatsappPhone: data.whatsappPhone ?? DEFAULT_STORE_SETTINGS.whatsappPhone,
      pickupAddress: data.pickupAddress || DEFAULT_STORE_SETTINGS.pickupAddress,
      openingHours: data.openingHours || DEFAULT_STORE_SETTINGS.openingHours,
      whatsappTemplate: data.whatsappTemplate || DEFAULT_STORE_SETTINGS.whatsappTemplate,
    };
  }

  async guardar(partialSettings) {
    const actuales = await this.obtener();
    const actualizados = {
      ...actuales,
      ...partialSettings,
      updatedAt: new Date(),
    };
    await this.docRef.set(actualizados, { merge: true });
    return {
      businessName: actualizados.businessName,
      whatsappPhone: actualizados.whatsappPhone,
      pickupAddress: actualizados.pickupAddress,
      openingHours: actualizados.openingHours,
      whatsappTemplate: actualizados.whatsappTemplate,
    };
  }
}

// Adaptador equivalente en memoria RAM cuando PERSISTENCE_ADAPTER=memory
export class InMemoryStoreSettingsRepository {
  constructor(initial = {}) {
    this.current = { ...DEFAULT_STORE_SETTINGS, ...initial };
  }

  async obtener() {
    return { ...this.current };
  }

  async guardar(partialSettings) {
    this.current = { ...this.current, ...partialSettings };
    return { ...this.current };
  }
}

