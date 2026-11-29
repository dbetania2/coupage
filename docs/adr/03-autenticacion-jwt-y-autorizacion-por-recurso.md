# ADR 03: Autenticación con JWT asimétrico (RS256) y autorización por rol y por dueño del pedido

* **Estado:** Aceptado
* **Fecha:** 08/11/2026
* **Quiénes participaron:** Gallardi, Satina, Del Grecco

### Contexto
En `orders-api` interactúan distintos tipos de usuarios: el administrador del catálogo (`admin`), el operador de depósito (`operador`) que prepara y despacha los pedidos, y el comprador (`cliente`). Necesitamos verificar quién hace cada petición (`401 Unauthorized` si el token falta, está vencido o fue adulterado) y qué tiene permiso para hacer (`403 Forbidden` si su rol no alcanza o si un cliente cambia el `:id` en la URL para espiar el pedido de otra persona).

### Opciones consideradas

* **Opción 1: Sesiones guardadas en base de datos**
  * *Ventajas:* Es muy fácil cerrar la sesión de un usuario al instante borrando su fila en la base de datos.
  * *Desventajas:* Obliga a consultar la base de datos en cada petición HTTP para saber quién es el usuario, y complica compartir la sesión entre dos servicios distintos (Python en `catalog-api` y Node.js en `orders-api`).

* **Opción 2: Token JWT con firma simétrica (`HS256` con clave secreta compartida)**
  * *Ventajas:* Es rápido y no consulta la base de datos en cada pedido.
  * *Desventajas:* Tanto el servidor que crea el token como todos los servicios que lo verifican tienen que tener exactamente la misma clave secreta (`SECRET_KEY`). Si esa clave se filtra en cualquiera de los servicios, un atacante puede fabricar tokens falsos de administrador.

* **Opción 3: Token JWT con firma asimétrica (`RS256` con clave privada y clave pública por `kid`)**
  * *Ventajas:* Solo el servidor de login tiene la clave privada para firmar; `orders-api` únicamente guarda el diccionario de claves públicas (`kid`) para verificar la firma (`VerificadorJwtAsimetrico.js`), fijando `RS256` en el servidor y enfriamiento entre descargas (`minimoEntreDescargasMs`).
  * *Desventajas:* El token es un poco más grande y un JWT válido sigue funcionando hasta que vence su tiempo `exp`, por lo que exige usar tiempos de expiración cortos (15 minutos) y lista negra por `jti`.

### Decisión
Elegimos **JWT con firma asimétrica `RS256`** verificando en el servidor el algoritmo fijo, el `kid` seguro con `Object.hasOwn`/`Map`, la firma, `exp`, `aud` e `iss`. Además, separamos la autorización en tres roles (`admin`, `operador`, `cliente`) y verificamos en `GET /api/orders/:id` que un `cliente` solo pueda leer pedidos cuyo dueño coincida con la identidad de su token (`req.uid`), devolviendo `403 Forbidden` si intenta abrir un pedido ajeno.

### Consecuencias
* **Qué gana el sistema:** `orders-api` puede verificar tokens sin conocer nunca la clave privada de firma, nunca confía en identidades enviadas en el `req.body` y frena tanto el acceso con tokens falsos (`401`) como el robo de pedidos ajenos cambiando el ID en la URL (`403`).
* **Qué pierde el sistema:** La revocación instantánea sin estado que tendrían las sesiones tradicionales en base de datos si no se controla una lista negra de `jti`.
* **Qué queda más difícil de ahora en adelante:** Coordinar la rotación de claves públicas (`kid`) y asegurarse de que cada nuevo endpoint que reciba un `:id` pase siempre por la función `verificarAccesoAPedido(req.usuario, pedido)`.

### Qué nos haría cambiar de decisión
Si el sistema pasara a ser un único monolito donde necesitamos revocar permisos de operadores en el mismo milisegundo en cada petición sin mantener listas negras de `jti`, volveríamos a sesiones en un almacén compartido (como Redis) o a consultar el rol en tiempo real en la base de datos.

