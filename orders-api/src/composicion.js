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

// Lee desde el archivo .env (PERSISTENCE_ADAPTER=firestore o memory)
const usarAdaptadorEnMemoria = envConfig.persistenceAdapter === 'memory';

export const orderRepository = usarAdaptadorEnMemoria
  ? new InMemoryOrderRepository()
  : new FirestoreOrderRepository(db);

// Casos de uso de Pedidos
const crearPedido = new CrearPedido(orderRepository);
const listarPedidos = new ListarPedidos(orderRepository);
const cambiarEstadoPedido = new CambiarEstadoPedido(orderRepository);

// Controlador y Router de Pedidos
const orderController = new OrderController({
  crearPedido,
  listarPedidos,
  cambiarEstadoPedido,
  orderRepository
});
export const orderRouter = createOrderRouter(orderController);

// Módulo Asistente Operativo de IA
const aiSessionRepository = new FirestoreAiSessionRepository(db);
const toolsExecutor = createAiToolsExecutor({ orderRepository });
const asistenteService = new AsistenteOperativoService({
  sessionRepository: aiSessionRepository,
  toolsExecutor,
  getRateLimitSnapshot: getAiRateLimitSnapshot,
});
const aiController = new AiController({
  asistenteService,
  sessionRepository: aiSessionRepository,
});
export const aiRouter = createAiRouter(aiController);

// Configuración Comercial de la Tienda
const storeSettingsRepository = usarAdaptadorEnMemoria
  ? new InMemoryStoreSettingsRepository()
  : new FirestoreStoreSettingsRepository(db);
export const settingsRouter = createSettingsRouter(storeSettingsRepository);
