# Manual de Usuario — Tu Gusto Gourmet

Bienvenido al manual de uso de **Tu Gusto Gourmet**, plataforma digital de catálogo y gestión de solicitudes de pedidos para vinos, espumantes, destilados y productos delicatessen.

Este documento explica paso a paso cómo utilizar todas las funciones del sistema según los dos perfiles existentes:
1. **Cliente (Tienda Pública):** navegación del catálogo, búsqueda, armado del carrito y envío de solicitudes de pedido.
2. **Personal / Administrador (Panel de Gestión):** administración de inventario, seguimiento y cambio de estado de pedidos, envío de comprobantes por WhatsApp, directorio de clientes, reportes y uso del Asistente Operativo de IA.

---

## Índice

1. [Funcionamiento General de Compra](#1-funcionamiento-general-de-compra)
2. [Guía para el Cliente — Tienda Pública](#2-guía-para-el-cliente--tienda-pública)
   - [2.1. Página de Inicio y Navegación](#21-página-de-inicio-y-navegación)
   - [2.2. Buscador Rápido](#22-buscador-rápido)
   - [2.3. Catálogo Completo y Filtros](#23-catálogo-completo-y-filtros)
   - [2.4. Detalle de Producto y Modalidades de Venta](#24-detalle-de-producto-y-modalidades-de-venta)
   - [2.5. Carrito de Compras y Confirmación de Solicitud](#25-carrito-de-compras-y-confirmación-de-solicitud)
3. [Guía para el Administrador — Panel de Gestión](#3-guía-para-el-administrador--panel-de-gestión)
   - [3.1. Ingreso y Cierre de Sesión](#31-ingreso-y-cierre-de-sesión)
   - [3.2. Estructura General del Panel](#32-estructura-general-del-panel)
   - [3.3. Inicio (Resumen Diario)](#33-inicio-resumen-diario)
   - [3.4. Pedidos y Estados de Entrega](#34-pedidos-y-estados-de-entrega)
   - [3.5. Detalle del Pedido y Comprobante por WhatsApp](#35-detalle-del-pedido-y-comprobante-por-whatsapp)
   - [3.6. Inventario (Productos y Precios)](#36-inventario-productos-y-precios)
   - [3.7. Clientes](#37-clientes)
   - [3.8. Reportes y Exportación CSV](#38-reportes-y-exportación-csv)
   - [3.9. Configuración Comercial](#39-configuración-comercial)
4. [Asistente Operativo de IA](#4-asistente-operativo-de-ia)
   - [4.1. Acceso Rápido vs. Vista Completa](#41-acceso-rápido-vs-vista-completa)
   - [4.2. Consultas Frecuentes y Preguntas Libres](#42-consultas-frecuentes-y-preguntas-libres)
   - [4.3. Descarga de Tablas en CSV e Historial de Chats](#43-descarga-de-tablas-en-csv-e-historial-de-chats)
5. [Preguntas Frecuentes](#5-preguntas-frecuentes)

---

## 1. Funcionamiento General de Compra

A diferencia de un pago automático con tarjeta, **Tu Gusto Gourmet** trabaja con **solicitudes de reserva personalizadas**:

```mermaid
flowchart LR
    A["1. El cliente elige productos y modalidades"] --> B["2. Envía su solicitud desde el carrito"]
    B --> C["3. El pedido ingresa como PENDIENTE"]
    C --> D["4. El local confirma stock, pago y envío por WhatsApp"]
    D --> E["5. El pedido pasa a CONFIRMADO -> PREPARADO -> ENTREGADO"]
```

- El cliente arma su pedido sin abonar en la web y recibe al instante su **número de pedido** (por ejemplo, `ORD-2026-0001`).
- Los precios de los productos quedan **congelados** en ese pedido tal como figuraban al momento de enviarlo.
- El equipo del local revisa la solicitud en el panel, verifica disponibilidad física y se comunica con el cliente por **WhatsApp** para coordinar el medio de pago y la entrega o retiro.

---

## 2. Guía para el Cliente — Tienda Pública

### 2.1. Página de Inicio y Navegación
Desde la barra superior podés recorrer las secciones principales de la tienda:
- **Inicio:** portada principal con acceso directo al catálogo, etiquetas destacadas de la semana (*Los Más Solicitados*), *Colecciones de Autor* e historia de la casa.
- **Catálogo:** listado completo con filtros y ordenamiento.
- **Ícono de Carrito (arriba a la derecha):** muestra entre paréntesis la cantidad total de artículos cargados y abre el panel lateral del pedido.

### 2.2. Buscador Rápido
1. Hacé clic en el botón **`BUSCAR`** (ícono de lupa en la esquina superior derecha).
2. Escribí el nombre del vino, licor, queso, bodega o categoría que buscás.
3. Hacé clic sobre cualquiera de los resultados sugeridos para ir directo a su ficha, o presioná **`Ver Todo`** para ir al catálogo general.

### 2.3. Catálogo Completo y Filtros
Dentro de la sección **Catálogo**:
- **Filtrar por categoría:** en la columna izquierda (*Filtros*), marcá una categoría (*Vinos*, *Espumantes y Champagne*, *Licores y Espirituosas*, *Delicatessen* o *Cofres y Estuches*). Para volver a ver todos los productos, desmarcá la casilla o hacé clic en **`LIMPIAR TODO`**.
- **Ordenar resultados:** arriba a la derecha del listado, usá el selector **`Ordenar por`** para elegir entre *Más recientes*, *Nombre (A-Z)* o *Nombre (Z-A)*.
- **Agregado directo:** desde cualquier tarjeta podés presionar **`AGREGAR A SOLICITUD`** para sumar 1 unidad directamente al carrito.

### 2.4. Detalle de Producto y Modalidades de Venta
Al hacer clic en la foto o el nombre de un artículo accedés a su ficha completa:
1. Revisá las **Notas de Cata y Descripción**.
2. En **Modalidad Habilitada**, seleccioná cómo querés comprarlo (por ejemplo: **`Unidad`**, **`Caja (6 un.)`**, **`Porción 250g`** o **`Estuche x2`**). El precio se actualiza automáticamente según la modalidad elegida.
3. Ajustá la cantidad deseada con los botones **`−`** y **`+`**.
4. Presioná **`AGREGAR AL CARRITO`**.

### 2.5. Carrito de Compras y Confirmación de Solicitud
El carrito se abre como un panel lateral dividido en **3 pasos** y guarda tus productos aunque recargues la página:

- **Paso 1 — `1. Carrito`:**
  - Revisá los artículos elegidos, su modalidad y el *Total Estimado*.
  - Sumá o restá unidades con `+` / `−` (si bajás la cantidad a `0` o tocás **`Eliminar`**, el producto se quita).
  - Hacé clic en **`Continuar con Datos de Contacto →`** (esta opción solo se habilita cuando hay al menos un producto en el carrito).
- **Paso 2 — `2. Tus Datos`:**
  - Completá los 4 campos obligatorios:
    - *Nombre y Apellido Completo*
    - *Correo Electrónico*
    - *Teléfono / WhatsApp de Contacto*
    - *Dirección de Entrega o Notas de Retiro* (indicando domicilio o si retirás por el local).
  - Presioná **`Confirmar Solicitud de Pedido`**.
- **Paso 3 — `3. Confirmación`:**
  - Verás en pantalla tu **código de pedido** (ej. `ORD-2026-0015`), el estado inicial **`PENDIENTE`** y el resumen de tus datos.
  - Al cerrar la ventana, el carrito queda limpio y listo para una futura compra.

---

## 3. Guía para el Administrador — Panel de Gestión

### 3.1. Ingreso y Cierre de Sesión
1. Hacé clic en el **ícono de usuario** en la esquina superior derecha de la tienda (o ingresá a `/admin/login`).
2. Completá tu **Usuario** y **Contraseña** de administrador (podés usar el ícono del ojo para verificar lo que escribís) y presioná **`Iniciar Sesión`**.
3. Para salir de forma segura al terminar tu turno, hacé clic en el botón **Cerrar Sesión** (ícono de salida abajo a la izquierda en la barra lateral).

### 3.2. Estructura General del Panel
- **Barra lateral izquierda:** permite navegar entre **Inicio**, **Pedidos**, **Inventario**, **Asistente IA**, **Clientes**, **Reportes** y **Configuración**. Podés contraerla o expandirla con el botón de la esquina superior derecha del menú lateral, o volver a la tienda con **`← Ver Tienda Pública`**.
- **Barra superior de operaciones:** incluye en todo momento el botón **`✨ Asistente IA`** para hacer consultas rápidas sin salir de la sección en la que estés trabajando.

### 3.3. Inicio (Resumen Diario)
Ofrece un panorama rápido del día:
- **4 indicadores superiores con colores por estado:** *Pedidos de hoy*, *Por confirmar* (ámbar), *En preparación* (violeta) y *Entregados* (verde).
- **Tabla de pedidos + vista rápida lateral:** al hacer clic en cualquier fila de la tabla izquierda, a la derecha ves su línea de tiempo, datos del cliente, productos solicitados, botones rápidos de cambio de estado y opciones para copiar o enviar el comprobante.

### 3.4. Pedidos y Estados de Entrega
En la sección **Pedidos** se realiza el seguimiento completo de cada orden:

1. **Buscar y filtrar:** usá el buscador por número de orden, nombre o correo, o filtrá con las pestañas de estado (*TODOS*, *PENDIENTE*, *CONFIRMADO*, *PREPARADO*, *ENTREGADO*, *RECHAZADO*, *CANCELADO*).
2. **Seleccionar un pedido:** hacé clic sobre una fila para cargarla en el panel derecho (*Solicitud Seleccionada*).
3. **Agregar observación (opcional):** en el campo **`Nota Operativa / Observación`**, escribí un comentario interno o de seguimiento (ej. *"Stock verificado, 2 cajas separadas"* o *"Entregado en portería"*).
4. **Cambiar el estado:** el sistema habilita únicamente los botones permitidos según la etapa actual para evitar errores:

| Estado actual | Significado | Estados a los que puede pasar |
| :--- | :--- | :--- |
| **⏳ PENDIENTE** *(Ámbar)* | Recién ingresado; falta confirmar stock y pago. | `CONFIRMADO`, `RECHAZADO` o `CANCELADO` |
| **✓ CONFIRMADO** *(Azul)* | Stock validado y compra confirmada con el cliente. | `PREPARADO`, `RECHAZADO` o `CANCELADO` |
| **📦 PREPARADO** *(Violeta)* | Pedido armado y embalado listo para entregar/retirar. | `ENTREGADO`, `RECHAZADO` o `CANCELADO` |
| **🏁 ENTREGADO** *(Verde)* | Entregado al cliente *(estado final cerrado)*. | *Ninguno (finalizado)* |
| **⊘ CANCELADO** *(Gris)* | Anulado a pedido del cliente *(estado final cerrado)*. | *Ninguno (finalizado)* |
| **✕ RECHAZADO** *(Rojo)* | Descartado por falta de stock o falta de respuesta *(estado final cerrado)*. | *Ninguno (finalizado)* |

### 3.5. Detalle del Pedido y Comprobante por WhatsApp
Para revisar toda la auditoría de una orden o compartirle el comprobante al comprador:
1. Hacé clic en el **ícono del ojo (`👁`)** en la columna *Detalle* de la tabla (o en **`Ver Línea de Tiempo Completa →`** en el panel derecho).
2. Se abrirá la ventana con:
   - **1. Datos del Comprador**
   - **2. Productos** (con cantidades, precio unitario congelado y subtotales)
   - **3. Línea de Tiempo de Estados** (con todas las fechas, horas, responsables y notas registradas).
3. Al pie de la ventana (y también en el panel derecho) disponés de dos acciones directas:
   - **`📋 Copiar comprobante`:** copia al portapapeles el resumen completo del pedido incluyendo todos los productos, el total y el **historial cronológico de estados con sus fechas**.
   - **`📲 Compartir por WhatsApp` / `📲 Enviar WhatsApp`:** abre una conversación de WhatsApp directa al número del cliente con todo ese comprobante ya redactado listo para enviar.

### 3.6. Inventario (Productos y Precios)
Permite administrar el catálogo que se muestra en la tienda pública:
- **Buscar y filtrar:** buscá por nombre de producto o bodega, filtrá por categoría o alterná entre *Todos*, *Activos* e *Inactivos*. Abajo podés cambiar de página o elegir cuántos productos ver por página.
- **Crear un producto nuevo:**
  1. Hacé clic en **`+ Nuevo Producto`**.
  2. Completá *Nombre*, *Categoría*, *Marca / Bodega*, *Precio ($ ARS)*, *Modalidad de Venta* (*Unidad*, *Caja (6 un.)*, *Caja (12 un.)* o *Porción 250g*), *URL de Imagen* y *Notas de Cata / Descripción*.
  3. Dejá marcada la casilla *Producto Activo* si querés que se vea de inmediato en la tienda y presioná **`Crear Producto`**.
- **Editar un producto:** hacé clic en **`Editar`** en la fila deseada, modificá los campos necesarios y presioná **`Guardar Cambios`**.
- **Activar / Desactivar:** el botón **`Desactivar`** oculta el producto del catálogo público sin borrarlo de los pedidos históricos; podés volver a mostrarlo en cualquier momento tocando **`Activar`**.

### 3.7. Clientes
Reúne automáticamente a todas las personas que realizaron solicitudes de pedido:
- **Resumen superior:** muestra la cantidad de *Clientes únicos*, cuántos son *Clientes recurrentes* (más de un pedido) y el *Monto total comprado*.
- **Top 5 clientes por volumen de compra:** ranking ordenado de mayor a menor gasto efectivo (no suma pedidos cancelados ni rechazados), con botón directo a **`WhatsApp`**.
- **Buscador y tabla general:** permite buscar por nombre, correo o teléfono y contactar con un clic a cualquier comprador.

### 3.8. Reportes y Exportación CSV
Brinda métricas comerciales calculadas en tiempo real:
- **Controles superiores:**
  - Selector de período (*Últimos 30 días*, *Últimos 7 días* o *Histórico completo*).
  - Botón **`Filtrar` / `Solo Activas`** para excluir órdenes canceladas o rechazadas del análisis.
  - Botón **`Exportar CSV`** para descargar en tu computadora una planilla compatible con Excel o Google Sheets con los pedidos filtrados.
- **Indicadores principales:** *Monto Activo* (con detalle del saldo pendiente por confirmar), *Solicitudes Totales* y *Ticket Promedio* (con promedio de unidades por pedido).
- **Módulo 1 — Distribución por Estado:** gráfico de anillo y listado con la cantidad y el porcentaje de pedidos en cada etapa.
- **Módulo 2 — Productos Solicitados en Pedidos Activos:** ranking agrupado por etiqueta que podés alternar entre **`Por Monto`** y **`Por Unidades`**, mostrando en cuántos pedidos participa cada producto y qué porcentaje representa sobre las ventas activas.

### 3.9. Configuración Comercial
Permite personalizar los datos operativos del negocio en el navegador de trabajo:
- **Datos del negocio:** *Nombre comercial*, *Dirección de retiro en local/cava* y *Horarios de atención*.
- **Canal de WhatsApp:** teléfono oficial y *Mensaje plantilla para clientes* con vista previa automática (podés usar las etiquetas `{cliente}`, `{negocio}` y `{pedido}`).
- Presioná **`Guardar cambios`** para registrar las preferencias o **`Restaurar valores`** para volver al texto original.

---

## 4. Asistente Operativo de IA

El **Asistente Operativo** ayuda al personal a resolver consultas sobre pedidos, armado de cajas y precios del catálogo en segundos.

> **Seguridad de datos:** El asistente funciona **únicamente en modo de solo lectura**. Nunca modifica precios, stock ni estados de pedidos, y protege los datos sensibles de los compradores.

### 4.1. Acceso Rápido vs. Vista Completa
- **Acceso rápido (`✨ Asistente IA` en la barra superior):** abre una ventana lateral sobre la pantalla donde estés trabajando para hacer una consulta puntual sin perder de vista tu tarea. Con **`Vista Completa ↗`** pasás a la sección principal.
- **Vista completa (`Asistente IA` en el menú lateral):** organizada en 3 columnas:
  1. **Izquierda (*Conversaciones y Capacidad Operativa*):** botón `+ Nueva Conversación`, buscador de charlas guardadas, borrado individual con `✕` e indicador de consultas disponibles por minuto.
  2. **Centro (*Consola de Chat*):** área principal de preguntas y respuestas con tablas interactivas.
  3. **Derecha (*Monitor de Solicitudes*):** contadores en vivo por estado (*Pendientes*, *Confirmados*, *Preparados*, *Entregados*), botón para auditar todo un grupo en el chat y acceso rápido **`✨ Analizar en chat`** sobre cada pedido individual.

### 4.2. Consultas Frecuentes y Preguntas Libres
Al iniciar una conversación limpia podés:
- **Usar los botones rápidos por categoría** (*📦 Armado en Cava*, *⏳ Control de Estados*, *🍷 Demanda y Catálogo*), como *"Hoja de preparación del día"* o *"Ranking de etiquetas más pedidas"*.
- **Escribir cualquier pregunta libre abajo**, por ejemplo:
  - *"¿Qué pedidos están pendientes?"* o *"Mostrame los pedidos entregados"*
  - *"Analizá el pedido ORD-2026-0001"*
  - *"¿Qué productos tengo que preparar hoy?"*
  - *"¿Cuánto sale el Rutini o qué Malbec tenemos en catálogo?"*

### 4.3. Descarga de Tablas en CSV e Historial de Chats
- Cuando el asistente responde con un cuadro o listado, arriba a la derecha del mensaje aparecen los botones **`📋 Copiar`** y **`📥 Descargar CSV`** para bajar esa tabla directamente como planilla para impresión o control de depósito.
- Todas las consultas quedan guardadas en la columna izquierda de la vista completa para poder retomarlas más tarde o eliminarlas con **`✕`** cuando ya no las necesites.

---

## 5. Preguntas Frecuentes

**¿Por qué no puedo hacer clic en "2. Tus Datos" o "3. Confirmación" en el carrito?**
Porque los pasos siguen un orden guiado: *2. Tus Datos* se habilita recién cuando agregás al menos un producto al carrito, y *3. Confirmación* se habilita únicamente después de enviar la solicitud.

**¿Por qué algunos botones de estado aparecen deshabilitados al seleccionar un pedido?**
Para cuidar el orden del trabajo, solo se habilitan los estados válidos siguientes. Por ejemplo, un pedido `PENDIENTE` debe pasar primero por `CONFIRMADO` antes de marcarse como `PREPARADO` o `ENTREGADO`, y los pedidos `ENTREGADO`, `CANCELADO` o `RECHAZADO` ya están finalizados.

**Si desactivo un producto en Inventario, ¿se borra de los pedidos anteriores?**
No. Desactivar un artículo solo lo oculta del catálogo público para nuevas compras; todos los pedidos anteriores conservan intactos el nombre y el precio que tenían cuando se realizaron.

**¿Cómo le paso al cliente el estado y detalle de su pedido?**
Desde **Pedidos** (o desde **Inicio**), seleccioná la orden o abrí el ícono del ojo (`👁`) y presioná **`📲 Compartir por WhatsApp`** (o **`📋 Copiar comprobante`**). El sistema arma solo el mensaje con los productos, el total y el historial completo de fechas.

