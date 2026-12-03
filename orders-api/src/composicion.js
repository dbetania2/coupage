import envConfig from './config/environment.js';
import { db } from './config/firebase.js';
import { FirestoreOrderRepository } from './infra/db/FirestoreOrderRepository.js';
import { FirestoreAiSessionRepository } from './infra/db/FirestoreAiSessionRepository.js';
import {
  FirestoreStoreSettingsRepository,
  InMemoryStoreSettingsRepository,
} from './infra/db/FirestoreStoreSettingsRepository.js';
import { InMemoryOrderRepository } from './infra/memoria/InMemoryOrderRepository.js';
import { CrearPedido } from './aplicacion/casosUso/CrearPedido.js';
import { ListarPedidos } from './aplicacion/casosUso/ListarPedidos.js';
import { CambiarEstadoPedido } from './aplicacion/casosUso/CambiarEstadoPedido.js';
import { OrderController } from './infra/http/controladores/orderController.js';
import { createOrderRouter } from './infra/http/rutas/orderRoutes.js';
import { createAiToolsExecutor } from './infra/ai/aiTools.js';
import { AsistenteOperativoService } from './aplicacion/servicios/AsistenteOperativoService.js';
import { AiController } from './infra/http/controladores/aiController.js';
import { createAiRouter } from './infra/http/rutas/aiRoutes.js';
import { createSettingsRouter } from './infra/http/rutas/settingsRoutes.js';
import { getAiRateLimitSnapshot } from './infra/http/middlewares/aiRateLimiter.js';
import { crearSeguridadJwt } from './infra/seguridad/configurarSeguridadJwt.js';

// Lee desde el archivo .env (PERSISTENCE_ADAPTER=firestore o memory)
const usarAdaptadorEnMemoria = envConfig.persistenceAdapter === 'memory';

export const orderRepository = usarAdaptadorEnMemoria
  ? new InMemoryOrderRepository()
  : new FirestoreOrderRepository(db);

// Permisos JWT compartidos para proteger las rutas de administración
const seguridadJwt = crearSeguridadJwt();
const { autenticacionOpcional, middlewaresAdmin } = seguridadJwt;

// Casos de uso de Pedidos
const crearPedido = new CrearPedido(orderRepository);
const listarPedidos = new ListarPedidos(orderRepository);
const cambiarEstadoPedido = new CambiarEstadoPedido(orderRepository);

// Controlador y Router de Pedidos (POST público, lectura/gestión solo admin)
const dependenciasPedidos = {
  crearPedido,
  listarPedidos,
  cambiarEstadoPedido,
  orderRepository,
};
const orderController = new OrderController(dependenciasPedidos);
const opcionesRutasPedidos = {
  authMiddlewares: middlewaresAdmin,
  optionalAuthMiddleware: autenticacionOpcional,
};
export const orderRouter = createOrderRouter(orderController, opcionesRutasPedidos);

// Módulo Asistente Operativo de IA (solo admin)
const aiSessionRepository = new FirestoreAiSessionRepository(db);
const dependenciasTools = { orderRepository };
const toolsExecutor = createAiToolsExecutor(dependenciasTools);
const dependenciasAsistente = {
  sessionRepository: aiSessionRepository,
  toolsExecutor,
  getRateLimitSnapshot: getAiRateLimitSnapshot,
};
const asistenteService = new AsistenteOperativoService(dependenciasAsistente);
const dependenciasAiController = {
  asistenteService,
  sessionRepository: aiSessionRepository,
};
const aiController = new AiController(dependenciasAiController);
const opcionesRutasAi = { authMiddlewares: middlewaresAdmin };
export const aiRouter = createAiRouter(aiController, opcionesRutasAi);

// Configuración Comercial de la Tienda (GET público, PATCH solo admin)
const storeSettingsRepository = usarAdaptadorEnMemoria
  ? new InMemoryStoreSettingsRepository()
  : new FirestoreStoreSettingsRepository(db);
const opcionesRutasSettings = { authMiddlewares: middlewaresAdmin };
export const settingsRouter = createSettingsRouter(storeSettingsRepository, opcionesRutasSettings);
