# ADR 02: Uso de base documental Cloud Firestore con datos anidados para los pedidos

* **Estado:** Aceptado
* **Fecha:** 05/11/2026
* **Quiénes participaron:** Gallardi, Satina, Del Grecco

### Contexto
En `orders-api` necesitamos guardar las órdenes de compra con los datos del cliente, la lista de vinos pedidos al precio exacto que tenían en ese momento y el historial de cambios de estado (`history`). Debíamos elegir qué motor de base de datos usar para persistir estos pedidos.

### Opciones consideradas

* **Opción 1: Base de datos relacional SQL (PostgreSQL con ORM o SQL directo)**
  * *Ventajas:* Permite cruzar tablas con `JOIN` y responder preguntas nuevas que no habíamos previsto (*consultas ad hoc*) agrupando con `GROUP BY` sin repetir información.
  * *Desventajas:* Un solo pedido queda partido en al menos tres tablas (`pedidos`, `items_pedido` e `historial_estados`), obligando a hacer `JOIN` cada vez que el panel consulta una orden.

* **Opción 2: Base de datos documental NoSQL (Cloud Firestore con el SDK `firebase-admin`)**
  * *Ventajas:* Todo el pedido (cliente, ítems con su precio congelado y lista `history` de estados) se guarda y se lee entero como un único documento JSON en un solo paso, sin `JOIN`s.
  * *Desventajas:* No existen `JOIN`s y hay que saber qué consultas vamos a hacer antes de estructurar los datos. Se paga por cada documento leído y, para filtrar por un campo (`status`) y ordenar por otro (`createdAt`), exige crear índices compuestos de antemano.

### Decisión
Elegimos **Cloud Firestore con el SDK `firebase-admin`** (`FirestoreOrderRepository`) guardando cada pedido como un documento completo con sus ítems e historial de estados anidados.

### Consecuencias
* **Qué gana el sistema:** Leer o crear un pedido completo con todo su historial en una sola operación, dejando congelado el nombre y el precio que tenía cada vino en el momento de la compra.
* **Qué pierde el sistema:** La flexibilidad de SQL para cruzar tablas con `JOIN` y armar reportes nuevos no pensados de antemano.
* **Qué queda más difícil de ahora en adelante:** Crear índices compuestos en Firebase cuando agreguemos filtros combinados y mantener sincronizados datos si alguna vez hubiera que modificar un dato repetido en muchos pedidos.

### Qué nos haría cambiar de decisión
Si tuviéramos que hacer reportes contables cruzando más de 100.000 pedidos por consulta (donde leer documento por documento en Firestore sería caro y lento), crearíamos un adaptador de PostgreSQL y lo cambiaríamos en `src/composicion.js` sin tocar las reglas de negocio.
