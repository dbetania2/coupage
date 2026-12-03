# Justificación de la Autenticación JWT Asimétrica (`RS256`) entre Django, Node y Web

### Por qué cambiamos de clave compartida (`HS256`) a clave pública/privada (`RS256`)
Al principio Django firmaba los tokens de login con `HS256`, que usa una sola clave secreta (`SECRET_KEY`). Eso alcanzaba mientras solo Django revisaba el token, pero en el proyecto tenemos dos backends separados: **Django (`catalog-api`)** para catálogo/usuarios y **Node (`orders-api`)** para pedidos, configuración comercial y el asistente de IA.

Si usábamos `HS256` en los dos lados, teníamos que copiar el `SECRET_KEY` de Django adentro de Node. Eso es mala práctica en microservicios porque cualquiera con acceso a Node podría fabricar tokens falsos para Django. En cambio, con **`RS256` (asimétrico)**:
- **Django** es el único que tiene la **clave privada (`JWT_PRIVATE_KEY`)** y es el único que puede crear y firmar tokens cuando alguien inicia sesión.
- **Node** solo tiene la **clave pública (`JWT_PUBLIC_KEY`)**, que alcanza para comprobar si un token es auténtico pero no sirve para inventar tokens nuevos.

Además, dividimos todo en archivos chicos y separados para no amontonar lógica en `settings.py`, `composicion.js` ni en los hooks del frontend.

---

### Archivos que se crearon y por qué

### 1. Carga y respaldo de claves RSA en Django (`catalog-api/catalog/jwt_keys.py`)
Creamos este archivo para sacar de `settings.py` todo el manejo de claves criptográficas. Se encarga de:
- Leer `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY` y `JWT_KEY_ID` desde el `.env` (arreglando los saltos de línea `\n` cuando vienen cargadas en una sola línea desde Render).
- Generar un par de claves RSA en memoria si alguien levanta el proyecto en su máquina o corre `python manage.py test` sin haber configurado todavía las claves en el `.env`. Así el entorno local y los tests nunca se rompen al arrancar.
- Definir los valores fijos que comparten ambos servicios: `iss = "coupage-auth"`, `aud = "coupage-orders-api"` y `kid = "coupage-key-1"`.

### 2. Emisión de tokens compatibles con Node y publicación de clave pública (`catalog-api/catalog/jwt_auth.py`)
Por defecto, `SimpleJWT` en Django no pone el identificador de clave (`kid`) en el encabezado del token y guarda el usuario solo como `user_id` numérico, mientras que el verificador de Node exige `kid` en el header y `sub` como texto junto con el rol. Creamos `jwt_auth.py` para resolver eso en un solo lugar:
- **`TokenBackendConKid`:** extiende el motor de `SimpleJWT` para que tanto en el login (`/api/token/`) como al renovar (`/api/token/refresh/`) el header lleve siempre `"alg": "RS256"` y `"kid": "coupage-key-1"`.
- **Serializers y clases de token (`CoupageAccessToken` / `CoupageRefreshToken`):** agregan adentro del payload los datos que necesita Node (`sub` como string, `email`, `is_staff` y `rol: "admin"` o `"cliente"`).
- **Endpoint `GET /api/auth/keys/` (`obtener_claves_publicas`):** devuelve la clave pública activa en JSON (`{"coupage-key-1": "..."}`) para que Node pueda consultarla automáticamente si no la tiene cargada en su `.env`.

### 3. Pruebas de compatibilidad `RS256` en Django (`catalog-api/products/tests_jwt_rs256.py`)
Lo separamos de `products/tests.py` para mantener los archivos de test cortos y ordenados. Verifica dos cosas puntuales:
- Que al hacer login en `/api/token/`, el token venga firmado en `RS256`, traiga el `kid` en el header, los datos de admin en el payload y se pueda validar usando únicamente la clave pública que devuelve `/api/auth/keys/`.
- Que al renovar el token vencido en `/api/token/refresh/`, el nuevo `access` token conserve el `kid` y el rol `admin`.

### 4. Armado de middlewares de seguridad en Node (`orders-api/src/infra/seguridad/configurarSeguridadJwt.js`)
En Node ya existían `VerificadorJwtAsimetrico.js` y `authMiddleware.js`, pero faltaba enchufarlos a las rutas reales. Creamos `configurarSeguridadJwt.js` para centralizar esa conexión sin ensuciar `composicion.js`:
- Carga `JWT_PUBLIC_KEY` del `.env` de Node y configura una función de respaldo (`pedirClavesPublicasADjango`) con timeout de 5 segundos que consulta `/api/auth/keys/` en Django si hace falta.
- Devuelve los middlewares listos para usar en Express:
  - **Rutas públicas (sin exigir login):** `POST /api/orders` (para que cualquier cliente de la tienda pueda enviar su pedido) y `GET /api/settings` (para mostrar WhatsApp, dirección y horarios en la web).
  - **Rutas privadas (exigen token válido y rol `admin` u `operador`):** listado y cambio de estado de pedidos, edición de configuración (`PATCH /api/settings`) y todo el asistente de IA (`/api/ai/*`).

### 5. Test de integración de rutas públicas y privadas en Node (`orders-api/test/jwtIntegracionRutas.test.js`)
Creamos un test dedicado que levanta las rutas reales de pedidos y configuración en memoria y comprueba los 4 casos reales:
- Un comprador sin token puede leer `GET /api/settings` (`200`) y crear un pedido con `POST /api/orders` (`201`).
- Alguien sin token que intenta listar pedidos o editar la configuración recibe `401`.
- Un usuario logueado con rol `cliente` (no admin) que intenta entrar a pedidos recibe `403`.
- Un usuario con token `RS256` de rol `admin` puede listar pedidos y guardar la configuración (`200`).

### 6. Renovación automática del token en el panel Admin (`web/src/lib/authFetch.ts`)
Como el `access` token dura 15 minutos por seguridad, si el administrador dejaba abierta la pestaña de Pedidos o el chat de la IA un rato largo, las peticiones a Node iban a empezar a fallar con `401`. Creamos `authFetch.ts` con la función `fetchConTokenAdmin`:
- Adjunta automáticamente `Authorization: Bearer <token>` a las llamadas del panel admin (`useOrders.ts`, `useAiAssistant.ts` y `storeSettings.ts`).
- Si Node responde `401` porque el token de 15 minutos se venció, llama sola una vez a `/api/token/refresh/` en Django usando el `refresh` token, guarda el token nuevo y reintenta la petición sin cortarle el trabajo al usuario.

