# Pendientes y Mejoras (TODO)

---

## PARTE 1: Mejoras de Web (UI / UX — Frontend `web`)

### 1.1. Panel de Administración (`/admin`)

- [x] **Inicio (antes "Escritorio" — `/admin` y `AdminSidebar.tsx`)**:
  - Cambiar el nombre en el menú lateral de *"Escritorio"* a **"Inicio"**.
  - Aplicar a las tarjetas KPI superiores los colores semánticos correspondientes a cada estado (`--status-pendiente-*`, `--status-confirmado-*`, `--status-preparado-*`, `--status-entregado-*`).
- [x] **Pedidos (`/admin/orders`)**:
  - Quitar el cartel informativo superior: *"📌 Flujo Operativo de Pedidos: PENDIENTE → CONFIRMADO → PREPARADO → ENTREGADO..."*.
- [x] **Clientes (`/admin/customers`)**:
  - Mejorar el diseño visual de la sección de clientes.
  - Agregar bloque o ranking de **Top 5 Clientes con Mayor Volumen de Compra** y botón/link directo a **WhatsApp (`wa.me/549...`)** en el teléfono de cada cliente.
- [x] **Configuración (`/admin/settings`)**:
  - Reemplazar la vista de diagnóstico por **Datos Comerciales y Canal de WhatsApp**: nombre comercial (*Tu Gusto Gourmet*), teléfono/WhatsApp oficial, dirección de retiro en cava (*Julio A. Roca esq. Echeverría, Resistencia*), horarios de atención y mensaje plantilla para contactar clientes.
- [x] **Reportes (`/admin/reports`)**:
  - 3 Tarjetas KPI superiores (`Monto Activo`, `Solicitudes Totales`, `Ticket Promedio`) y botón de **Exportar CSV**.
  - Módulo 1: Distribución por Estado con gráfico de anillo y barras usando los tokens semánticos unificados.
  - Módulo 2: Ranking de Productos Más Solicitados agrupado por monto y unidades.
- [x] **Colores Semánticos de Estados de Pedido (`admin.css` y `useOrders.ts`)**:
  - Unificados en variables CSS (`⏳ PENDIENTE` ámbar, `✓ CONFIRMADO` azul, `📦 PREPARADO` violeta, `🏁 ENTREGADO` verde, `⊘ CANCELADO` gris, `✕ RECHAZADO` rojo).

### 1.2. Tienda Pública y Carrito de Compras (`web`)

- [x] **Tarjetas de productos en la Home (`FeaturedProducts.tsx` / `ProductCard.tsx`)**:
  - Unificar los productos destacados iniciales con IDs válidos o permitir agregarlos directo al carrito sin que redirijan a `/catalogo` cuando llevan IDs `fp-1`, `fp-2`.
- [x] **Bloquear pasos vacíos en las pestañas del Carrito (`CartDrawer.tsx`)**:
  - Deshabilitar la pestaña `2. Tus Datos` cuando el carrito está vacío (`items.length === 0`).
  - Deshabilitar la pestaña `3. Confirmación` cuando todavía no se envió ningún pedido (`!createdOrder`).
- [x] **Limpiar estado al cerrar el Carrito tras confirmar (`CartDrawer.tsx`)**:
  - Al cerrar el carrito luego de confirmar un pedido (o al agregar un producto nuevo), limpiar `createdOrder` y los campos del formulario para que no quede mostrando el pedido anterior.

---

## PARTE 2: Mejoras Técnicas (Backend `orders-api`)

### 2.1. Asistente Operativo de IA (`AsistenteOperativoService.js`)
- [x] **Mejorar respuesta local ante preguntas libres (fuera de los botones rápidos)**:
  - Ajustar el analizador de intenciones/consultas libres del asistente para que, cuando el usuario escriba cualquier pregunta por teclado que no sea uno de los botones predeterminados, interprete los términos buscados (nombres de clientes, estados, productos o montos) y responda con precisión en lugar de devolver siempre el mismo resumen genérico.

### 2.2. Validación y Cálculo Financiero de Pedidos (`orderValidator.js` / `CrearPedido.js` — T17)
- [ ] **Validación estricta de tipos en Joi (`orderValidator.js`)**:
  - Activar `{ convert: false }` para rechazar números enviados como strings (`"2"`).
- [ ] **Función pura de cálculo financiero en servidor (`CrearPedido.js` / `Order.js`)**:
  - Asegurar que el cálculo de subtotales y total en el servidor esté aislado en una función pura verificable.
