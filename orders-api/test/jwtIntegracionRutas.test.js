import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import express from 'express';
import { InMemoryOrderRepository } from '../src/infra/memoria/InMemoryOrderRepository.js';
import { InMemoryStoreSettingsRepository } from '../src/infra/db/FirestoreStoreSettingsRepository.js';
import { CrearPedido } from '../src/aplicacion/casosUso/CrearPedido.js';
import { ListarPedidos } from '../src/aplicacion/casosUso/ListarPedidos.js';
import { CambiarEstadoPedido } from '../src/aplicacion/casosUso/CambiarEstadoPedido.js';
import { OrderController } from '../src/infra/http/controladores/orderController.js';
import { createOrderRouter } from '../src/infra/http/rutas/orderRoutes.js';
import { createSettingsRouter } from '../src/infra/http/rutas/settingsRoutes.js';
import { crearSeguridadJwt } from '../src/infra/seguridad/configurarSeguridadJwt.js';
import corsMiddleware from '../src/infra/http/middlewares/cors.js';
import errorMiddleware from '../src/infra/http/middlewares/errorMiddleware.js';

// Genera un par de claves RSA para simular los tokens que emite Django
function generarClavesPrueba() {
  const opcionesRsa = {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  };
  return crypto.generateKeyPairSync('rsa', opcionesRsa);
}

// Firma un token RS256 igual al que entrega el login de Django
function firmarTokenSimulado(privateKey, datosUsuario) {
  const headerObj = {
    alg: 'RS256',
    typ: 'JWT',
    kid: 'coupage-key-1',
  };
  const ahoraSeg = Math.floor(Date.now() / 1000);
  const payloadObj = {
    iss: 'coupage-auth',
    aud: 'coupage-orders-api',
    exp: ahoraSeg + 900,
    jti: 'jti-prueba-1',
    ...datosUsuario,
  };

  const headerTexto = JSON.stringify(headerObj);
  const payloadTexto = JSON.stringify(payloadObj);
  const headerB64 = Buffer.from(headerTexto).toString('base64url');
  const payloadB64 = Buffer.from(payloadTexto).toString('base64url');

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${headerB64}.${payloadB64}`);
  signer.end();
  const firmaB64 = signer.sign(privateKey).toString('base64url');

  return `${headerB64}.${payloadB64}.${firmaB64}`;
}

test('Rutas públicas abiertas (POST /orders, GET /settings) y rutas admin protegidas con JWT RS256', async () => {
  const { publicKey, privateKey } = generarClavesPrueba();
  const clavesIniciales = { 'coupage-key-1': publicKey };
  const opcionesSeguridad = { clavesIniciales };
  const seguridad = crearSeguridadJwt(opcionesSeguridad);

  const orderRepository = new InMemoryOrderRepository();
  const settingsRepository = new InMemoryStoreSettingsRepository();

  const crearPedido = new CrearPedido(orderRepository);
  const listarPedidos = new ListarPedidos(orderRepository);
  const cambiarEstadoPedido = new CambiarEstadoPedido(orderRepository);

  const depsControlador = {
    crearPedido,
    listarPedidos,
    cambiarEstadoPedido,
    orderRepository,
  };
  const orderController = new OrderController(depsControlador);

  const opcionesRutasOrden = {
    authMiddlewares: seguridad.middlewaresAdmin,
    optionalAuthMiddleware: seguridad.autenticacionOpcional,
  };
  const opcionesRutasSettings = {
    authMiddlewares: seguridad.middlewaresAdmin,
  };

  const routerOrdenes = createOrderRouter(orderController, opcionesRutasOrden);
  const routerSettings = createSettingsRouter(settingsRepository, opcionesRutasSettings);

  const app = express();
  const jsonMiddleware = express.json();
  app.use(corsMiddleware);
  app.use(jsonMiddleware);
  app.use('/api/orders', routerOrdenes);
  app.use('/api/settings', routerSettings);
  app.use(errorMiddleware);

  function iniciarServidor(resolve) {
    const instancia = app.listen(0, '127.0.0.1', () => resolve(instancia));
  }
  const server = await new Promise(iniciarServidor);
  const puerto = server.address().port;
  const baseUrl = `http://127.0.0.1:${puerto}`;

  try {
    // 1. GET /api/settings es público (sin token devuelve 200)
    const urlSettings = `${baseUrl}/api/settings`;
    const resSettingsPublico = await fetch(urlSettings);
    assert.equal(resSettingsPublico.status, 200);

    // 2. POST /api/orders es público para cualquier comprador de la tienda (devuelve 201)
    const nuevoPedido = {
      customer: {
        name: 'Lucía Fernández',
        email: 'lucia@coupage.com',
        phone: '+54 9 362 455-1122',
        shippingAddress: 'Av. Sarmiento 450, Resistencia',
      },
      items: [
        {
          productId: 1,
          saleModeId: 1,
          productName: 'Rutini Malbec',
          unitPrice: 25000,
          quantity: 2,
        },
      ],
    };
    const cabecerasJson = { 'Content-Type': 'application/json' };
    const cuerpoNuevoPedido = JSON.stringify(nuevoPedido);
    const opcionesPostPedido = {
      method: 'POST',
      headers: cabecerasJson,
      body: cuerpoNuevoPedido,
    };
    const urlOrders = `${baseUrl}/api/orders`;
    const resCrearPublico = await fetch(urlOrders, opcionesPostPedido);
    assert.equal(resCrearPublico.status, 201);

    // 3. GET /api/orders sin token devuelve 401
    const resListarSinToken = await fetch(urlOrders);
    assert.equal(resListarSinToken.status, 401);

    // 4. GET /api/orders con token de cliente común devuelve 403
    const datosCliente = { sub: '20', is_staff: false, rol: 'cliente', email: 'cli@coupage.com' };
    const tokenCliente = firmarTokenSimulado(privateKey, datosCliente);
    const cabecerasCliente = { Authorization: `Bearer ${tokenCliente}` };
    const opcionesGetCliente = { headers: cabecerasCliente };
    const resListarCliente = await fetch(urlOrders, opcionesGetCliente);
    assert.equal(resListarCliente.status, 403);

    // 5. GET /api/orders y PATCH /api/settings con token admin devuelven 200
    const datosAdmin = { sub: '1', is_staff: true, rol: 'admin', email: 'admin@coupage.com' };
    const tokenAdmin = firmarTokenSimulado(privateKey, datosAdmin);
    const cabecerasAdmin = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenAdmin}`,
    };
    const opcionesGetAdmin = { headers: cabecerasAdmin };
    const resListarAdmin = await fetch(urlOrders, opcionesGetAdmin);
    assert.equal(resListarAdmin.status, 200);

    const nuevosSettings = {
      businessName: 'Tu Gusto Gourmet',
      whatsappPhone: '+54 9 362 400-1111',
      pickupAddress: 'Julio A. Roca esq. Echeverría',
      openingHours: 'Lun a Sáb 9 a 20 hs',
      whatsappTemplate: 'Hola {cliente}, recibimos tu pedido {pedido}.',
    };
    const cuerpoSettings = JSON.stringify(nuevosSettings);
    const cabecerasMismoOrigen = {
      'Content-Type': 'application/json',
      Origin: baseUrl,
    };
    const opcionesPatchSinToken = {
      method: 'PATCH',
      headers: cabecerasMismoOrigen,
      body: cuerpoSettings,
    };
    const resPatchSettingsSinToken = await fetch(urlSettings, opcionesPatchSinToken);
    assert.equal(resPatchSettingsSinToken.status, 401);

    const opcionesPatchSettings = {
      method: 'PATCH',
      headers: cabecerasAdmin,
      body: cuerpoSettings,
    };
    const resPatchSettingsAdmin = await fetch(urlSettings, opcionesPatchSettings);
    assert.equal(resPatchSettingsAdmin.status, 200);
  } finally {
    server.close();
  }
});
