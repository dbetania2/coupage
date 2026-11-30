import { db } from './src/config/firebase.js';

const HOUR_MS = 3600000;
const DAY_MS = HOUR_MS * 24;

function buildOrdersDataset() {
  const now = Date.now();

  return [
    {
      orderNumber: 'ORD-2026-0001',
      customer: {
        name: 'Martín Echeverría',
        email: 'martin.echeverria@correo.com',
        phone: '+54 9 362 445-6677',
        shippingAddress: 'Av. Sarmiento 1250, Resistencia, Chaco',
      },
      items: [
        {
          productId: 1,
          saleModeId: 1,
          productName: 'Rutini Cabernet Malbec',
          unitPrice: 18500,
          quantity: 2,
          subtotal: 37000,
        },
        {
          productId: 5,
          saleModeId: 5,
          productName: 'Queso Manchego Curado Añejo',
          unitPrice: 25000,
          quantity: 1,
          subtotal: 25000,
        },
      ],
      totalAmount: 62000,
      status: 'PENDIENTE',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - HOUR_MS * 2),
          note: 'Solicitud de pedido creada desde la tienda online',
          author: 'martin.echeverria@correo.com',
        },
      ],
      createdAt: new Date(now - HOUR_MS * 2),
      updatedAt: new Date(now - HOUR_MS * 2),
    },
    {
      orderNumber: 'ORD-2026-0002',
      customer: {
        name: 'Valeria Mendoza',
        email: 'valeria.mendoza@correo.com',
        phone: '+54 9 362 455-7788',
        shippingAddress: 'Julio A. Roca 450, Piso 3B, Resistencia, Chaco',
      },
      items: [
        {
          productId: 2,
          saleModeId: 2,
          productName: 'Catena Zapata Malbec Argentino',
          unitPrice: 115000,
          quantity: 1,
          subtotal: 115000,
        },
        {
          productId: 15,
          saleModeId: 15,
          productName: 'Jamón Ibérico de Bellota 100%',
          unitPrice: 42000,
          quantity: 1,
          subtotal: 42000,
        },
      ],
      totalAmount: 157000,
      status: 'CONFIRMADO',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - HOUR_MS * 6),
          note: 'Solicitud de compra iniciada',
          author: 'valeria.mendoza@correo.com',
        },
        {
          status: 'CONFIRMADO',
          timestamp: new Date(now - HOUR_MS * 4),
          note: 'Disponibilidad verificada y pago por transferencia confirmado vía WhatsApp',
          author: 'administrador',
        },
      ],
      createdAt: new Date(now - HOUR_MS * 6),
      updatedAt: new Date(now - HOUR_MS * 4),
    },
    {
      orderNumber: 'ORD-2026-0003',
      customer: {
        name: 'Lucas Benítez',
        email: 'lucas.benitez@correo.com',
        phone: '+54 9 379 467-8899',
        shippingAddress: 'Costanera Gral. San Martín 820, Corrientes',
      },
      items: [
        {
          productId: 3,
          saleModeId: 3,
          productName: 'Zuccardi Aluvional Gualtallary',
          unitPrice: 145000,
          quantity: 2,
          subtotal: 290000,
        },
      ],
      totalAmount: 290000,
      status: 'PREPARADO',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - DAY_MS * 1 - HOUR_MS * 4),
          note: 'Solicitud recibida',
          author: 'lucas.benitez@correo.com',
        },
        {
          status: 'CONFIRMADO',
          timestamp: new Date(now - DAY_MS * 1 - HOUR_MS * 2),
          note: 'Seña acreditada y botellas separadas',
          author: 'administrador',
        },
        {
          status: 'PREPARADO',
          timestamp: new Date(now - HOUR_MS * 14),
          note: 'Estuche isotérmico embalado listo para envío a Corrientes',
          author: 'administrador',
        },
      ],
      createdAt: new Date(now - DAY_MS * 1 - HOUR_MS * 4),
      updatedAt: new Date(now - HOUR_MS * 14),
    },
    {
      orderNumber: 'ORD-2026-0004',
      customer: {
        name: 'Lucía Fernández',
        email: 'lucia.fernandez@correo.com',
        phone: '+54 9 11 3322-1100',
        shippingAddress: 'Av. Italia 640, Resistencia, Chaco',
      },
      items: [
        {
          productId: 4,
          saleModeId: 4,
          productName: 'Johnnie Walker Blue Label',
          unitPrice: 320000,
          quantity: 1,
          subtotal: 320000,
        },
      ],
      totalAmount: 320000,
      status: 'ENTREGADO',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - DAY_MS * 4),
          note: 'Pedido registrado para regalo empresarial',
          author: 'lucia.fernandez@correo.com',
        },
        {
          status: 'CONFIRMADO',
          timestamp: new Date(now - DAY_MS * 4 + HOUR_MS * 2),
          note: 'Pago total confirmado',
          author: 'administrador',
        },
        {
          status: 'PREPARADO',
          timestamp: new Date(now - DAY_MS * 3),
          note: 'Preparado con tarjeta dedicatoria y bolsa de presentación',
          author: 'administrador',
        },
        {
          status: 'ENTREGADO',
          timestamp: new Date(now - DAY_MS * 2),
          note: 'Entregado en domicilio con conformidad de la titular',
          author: 'administrador',
        },
      ],
      createdAt: new Date(now - DAY_MS * 4),
      updatedAt: new Date(now - DAY_MS * 2),
    },
    {
      orderNumber: 'ORD-2026-0005',
      customer: {
        name: 'Martín Gómez',
        email: 'martin.gomez@correo.com',
        phone: '+54 9 362 498-7766',
        shippingAddress: 'Juan B. Justo 320, Resistencia, Chaco',
      },
      items: [
        {
          productId: 1,
          saleModeId: 1,
          productName: 'Rutini Cabernet Malbec',
          unitPrice: 18500,
          quantity: 3,
          subtotal: 55500,
        },
      ],
      totalAmount: 55500,
      status: 'CANCELADO',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - DAY_MS * 5),
          note: 'Orden creada pendiente de confirmación',
          author: 'martin.gomez@correo.com',
        },
        {
          status: 'CANCELADO',
          timestamp: new Date(now - DAY_MS * 5 + HOUR_MS * 3),
          note: 'Cancelado a pedido del cliente para rehacer la compra por caja cerrada',
          author: 'administrador',
        },
      ],
      createdAt: new Date(now - DAY_MS * 5),
      updatedAt: new Date(now - DAY_MS * 5 + HOUR_MS * 3),
    },
    {
      orderNumber: 'ORD-2026-0006',
      customer: {
        name: 'Carolina Quiroga',
        email: 'carolina.quiroga@correo.com',
        phone: '+54 9 362 412-9090',
        shippingAddress: 'Retiro por el local (Julio A. Roca esq. Echeverría)',
      },
      items: [
        {
          productId: 6,
          saleModeId: 6,
          productName: 'El Enemigo Cabernet Franc',
          unitPrice: 28500,
          quantity: 4,
          subtotal: 114000,
        },
        {
          productId: 16,
          saleModeId: 16,
          productName: 'Queso Brie Fermier Trufado',
          unitPrice: 18900,
          quantity: 2,
          subtotal: 37800,
        },
      ],
      totalAmount: 151800,
      status: 'PENDIENTE',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - HOUR_MS * 1),
          note: 'Solicitud ingresada para cena de degustación de esta noche',
          author: 'carolina.quiroga@correo.com',
        },
      ],
      createdAt: new Date(now - HOUR_MS * 1),
      updatedAt: new Date(now - HOUR_MS * 1),
    },
    {
      orderNumber: 'ORD-2026-0007',
      customer: {
        name: 'Valeria Mendoza',
        email: 'valeria.mendoza@correo.com',
        phone: '+54 9 362 455-7788',
        shippingAddress: 'Julio A. Roca 450, Piso 3B, Resistencia, Chaco',
      },
      items: [
        {
          productId: 10,
          saleModeId: 10,
          productName: 'Baron B Extra Brut Cuvée Especial (Caja x6)',
          unitPrice: 182000,
          quantity: 1,
          subtotal: 182000,
        },
      ],
      totalAmount: 182000,
      status: 'ENTREGADO',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - DAY_MS * 9),
          note: 'Solicitud de caja cerrada para evento familiar',
          author: 'valeria.mendoza@correo.com',
        },
        {
          status: 'CONFIRMADO',
          timestamp: new Date(now - DAY_MS * 9 + HOUR_MS * 2),
          note: 'Confirmado por WhatsApp',
          author: 'administrador',
        },
        {
          status: 'PREPARADO',
          timestamp: new Date(now - DAY_MS * 8),
          note: 'Caja refrigerada en cámara a 8°C',
          author: 'administrador',
        },
        {
          status: 'ENTREGADO',
          timestamp: new Date(now - DAY_MS * 8 + HOUR_MS * 5),
          note: 'Entregado sin novedades',
          author: 'administrador',
        },
      ],
      createdAt: new Date(now - DAY_MS * 9),
      updatedAt: new Date(now - DAY_MS * 8 + HOUR_MS * 5),
    },
    {
      orderNumber: 'ORD-2026-0008',
      customer: {
        name: 'Federico Villalba',
        email: 'federico.villalba@correo.com',
        phone: '+54 9 379 421-3344',
        shippingAddress: 'Pellegrini 1180, Corrientes Capital',
      },
      items: [
        {
          productId: 17,
          saleModeId: 17,
          productName: 'Cofre Gran Reserva Malbec & Ibérico',
          unitPrice: 168000,
          quantity: 2,
          subtotal: 336000,
        },
      ],
      totalAmount: 336000,
      status: 'CONFIRMADO',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - HOUR_MS * 18),
          note: 'Solicitud de 2 cofres de madera para obsequio corporativo',
          author: 'federico.villalba@correo.com',
        },
        {
          status: 'CONFIRMADO',
          timestamp: new Date(now - HOUR_MS * 12),
          note: 'Factura A emitida y stock reservado para armado',
          author: 'administrador',
        },
      ],
      createdAt: new Date(now - HOUR_MS * 18),
      updatedAt: new Date(now - HOUR_MS * 12),
    },
    {
      orderNumber: 'ORD-2026-0009',
      customer: {
        name: 'Lucía Fernández',
        email: 'lucia.fernandez@correo.com',
        phone: '+54 9 11 3322-1100',
        shippingAddress: 'Av. Italia 640, Resistencia, Chaco',
      },
      items: [
        {
          productId: 13,
          saleModeId: 13,
          productName: 'The Macallan Double Cask 12 Years',
          unitPrice: 195000,
          quantity: 1,
          subtotal: 195000,
        },
        {
          productId: 5,
          saleModeId: 5,
          productName: 'Queso Manchego Curado Añejo',
          unitPrice: 25000,
          quantity: 2,
          subtotal: 50000,
        },
      ],
      totalAmount: 245000,
      status: 'PREPARADO',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - DAY_MS * 2),
          note: 'Nueva compra de cliente frecuente',
          author: 'lucia.fernandez@correo.com',
        },
        {
          status: 'CONFIRMADO',
          timestamp: new Date(now - DAY_MS * 2 + HOUR_MS * 1),
          note: 'Confirmado por WhatsApp',
          author: 'administrador',
        },
        {
          status: 'PREPARADO',
          timestamp: new Date(now - DAY_MS * 1),
          note: 'Pedido listo esperando retiro por cadetería a las 19 hs',
          author: 'administrador',
        },
      ],
      createdAt: new Date(now - DAY_MS * 2),
      updatedAt: new Date(now - DAY_MS * 1),
    },
    {
      orderNumber: 'ORD-2026-0010',
      customer: {
        name: 'Hernán Roldán',
        email: 'hernan.roldan@correo.com',
        phone: '+54 9 362 477-1122',
        shippingAddress: 'Güemes 540, Resistencia, Chaco',
      },
      items: [
        {
          productId: 12,
          saleModeId: 12,
          productName: 'Moët & Chandon Impérial Brut',
          unitPrice: 135000,
          quantity: 2,
          subtotal: 270000,
        },
      ],
      totalAmount: 270000,
      status: 'RECHAZADO',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - DAY_MS * 6),
          note: 'Solicitud web ingresada',
          author: 'hernan.roldan@correo.com',
        },
        {
          status: 'RECHAZADO',
          timestamp: new Date(now - DAY_MS * 5),
          note: 'Sin respuesta del solicitante tras 48 hs de intentos de contacto por WhatsApp',
          author: 'administrador',
        },
      ],
      createdAt: new Date(now - DAY_MS * 6),
      updatedAt: new Date(now - DAY_MS * 5),
    },
    {
      orderNumber: 'ORD-2026-0011',
      customer: {
        name: 'Sofía Pellegrini',
        email: 'sofia.pellegrini@correo.com',
        phone: '+54 9 362 433-8899',
        shippingAddress: 'Av. Avalos 390, Resistencia, Chaco',
      },
      items: [
        {
          productId: 1,
          saleModeId: 2,
          productName: 'Rutini Cabernet Malbec (Caja x6)',
          unitPrice: 105000,
          quantity: 1,
          subtotal: 105000,
        },
        {
          productId: 8,
          saleModeId: 8,
          productName: 'Angélica Zapata Chardonnay Alta',
          unitPrice: 34000,
          quantity: 2,
          subtotal: 68000,
        },
      ],
      totalAmount: 173000,
      status: 'ENTREGADO',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - DAY_MS * 12),
          note: 'Pedido ingresado desde catálogo público',
          author: 'sofia.pellegrini@correo.com',
        },
        {
          status: 'CONFIRMADO',
          timestamp: new Date(now - DAY_MS * 12 + HOUR_MS * 3),
          note: 'Disponibilidad validada y pago acreditado',
          author: 'administrador',
        },
        {
          status: 'PREPARADO',
          timestamp: new Date(now - DAY_MS * 11),
          note: 'Empaquetado en caja reforzada',
          author: 'administrador',
        },
        {
          status: 'ENTREGADO',
          timestamp: new Date(now - DAY_MS * 11 + HOUR_MS * 4),
          note: 'Retirado por el local',
          author: 'administrador',
        },
      ],
      createdAt: new Date(now - DAY_MS * 12),
      updatedAt: new Date(now - DAY_MS * 11 + HOUR_MS * 4),
    },
    {
      orderNumber: 'ORD-2026-0012',
      customer: {
        name: 'Martín Echeverría',
        email: 'martin.echeverria@correo.com',
        phone: '+54 9 362 445-6677',
        shippingAddress: 'Av. Sarmiento 1250, Resistencia, Chaco',
      },
      items: [
        {
          productId: 7,
          saleModeId: 7,
          productName: 'Luigi Bosca De Sangre Malbec DOC',
          unitPrice: 24000,
          quantity: 3,
          subtotal: 72000,
        },
        {
          productId: 14,
          saleModeId: 14,
          productName: 'Gin Príncipe de los Apóstoles Mate',
          unitPrice: 22500,
          quantity: 1,
          subtotal: 22500,
        },
      ],
      totalAmount: 94500,
      status: 'ENTREGADO',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - DAY_MS * 15),
          note: 'Primera compra del cliente',
          author: 'martin.echeverria@correo.com',
        },
        {
          status: 'CONFIRMADO',
          timestamp: new Date(now - DAY_MS * 15 + HOUR_MS * 2),
          note: 'Pago confirmado por transferencia',
          author: 'administrador',
        },
        {
          status: 'PREPARADO',
          timestamp: new Date(now - DAY_MS * 14),
          note: 'Preparado en local',
          author: 'administrador',
        },
        {
          status: 'ENTREGADO',
          timestamp: new Date(now - DAY_MS * 14 + HOUR_MS * 3),
          note: 'Entregado en domicilio',
          author: 'administrador',
        },
      ],
      createdAt: new Date(now - DAY_MS * 15),
      updatedAt: new Date(now - DAY_MS * 14 + HOUR_MS * 3),
    },
    {
      orderNumber: 'ORD-2026-0013',
      customer: {
        name: 'Nicolás Aguirre',
        email: 'nicolas.aguirre@correo.com',
        phone: '+54 9 362 489-4512',
        shippingAddress: 'French 710, Piso 5A, Resistencia, Chaco',
      },
      items: [
        {
          productId: 18,
          saleModeId: 18,
          productName: 'Dúo Degustación Valle de Uco',
          unitPrice: 64000,
          quantity: 2,
          subtotal: 128000,
        },
      ],
      totalAmount: 128000,
      status: 'PENDIENTE',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - HOUR_MS * 0.5),
          note: 'Solicitud reciente pendiente de contacto por WhatsApp',
          author: 'nicolas.aguirre@correo.com',
        },
      ],
      createdAt: new Date(now - HOUR_MS * 0.5),
      updatedAt: new Date(now - HOUR_MS * 0.5),
    },
    {
      orderNumber: 'ORD-2026-0014',
      customer: {
        name: 'Lucas Benítez',
        email: 'lucas.benitez@correo.com',
        phone: '+54 9 379 467-8899',
        shippingAddress: 'Costanera Gral. San Martín 820, Corrientes',
      },
      items: [
        {
          productId: 9,
          saleModeId: 9,
          productName: 'Salentein Numina Gran Corte (Caja x6)',
          unitPrice: 178000,
          quantity: 1,
          subtotal: 178000,
        },
      ],
      totalAmount: 178000,
      status: 'CONFIRMADO',
      history: [
        {
          status: 'PENDIENTE',
          timestamp: new Date(now - HOUR_MS * 5),
          note: 'Segunda solicitud del cliente para envío conjunto',
          author: 'lucas.benitez@correo.com',
        },
        {
          status: 'CONFIRMADO',
          timestamp: new Date(now - HOUR_MS * 3),
          note: 'Confirmado para despachar junto al pedido ORD-2026-0003',
          author: 'administrador',
        },
      ],
      createdAt: new Date(now - HOUR_MS * 5),
      updatedAt: new Date(now - HOUR_MS * 3),
    },
  ];
}

async function seedDatabase() {
  console.log('🌱 Sincronizando colección "orders" con 14 pedidos enriquecidos en Cloud Firestore...\n');

  try {
    const orders = buildOrdersDataset();

    for (const order of orders) {
      const snapshot = await db
        .collection('orders')
        .where('orderNumber', '==', order.orderNumber)
        .limit(1)
        .get();

      if (!snapshot.empty) {
        const docRef = snapshot.docs[0].ref;
        await docRef.set(order, { merge: true });
        console.log(`🔄 [${order.status}] Pedido ${order.orderNumber} actualizado -> ID: ${docRef.id}`);
      } else {
        const docRef = await db.collection('orders').add(order);
        console.log(`✅ [${order.status}] Pedido ${order.orderNumber} creado -> ID: ${docRef.id}`);
      }
    }

    console.log('\n🎉 ¡Los 14 pedidos fueron cargados y actualizados con éxito en Firestore!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al sincronizar pedidos en Firebase:', error.message);
    process.exit(1);
  }
}

seedDatabase();
