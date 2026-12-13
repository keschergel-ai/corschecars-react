# APIs e Integración Cliente–Servidor

## 1. Arquitectura

La solución tiene dos procesos:

1. **Frontend:** React 18, React Router y Bootstrap, servido por Vite. El código funcional está en `src/`.
2. **Backend:** Java 21 y Spring Boot 3.4.4, con controladores REST, Spring Security OAuth2 Resource Server, JPA, Flyway y PostgreSQL.

El navegador usa `fetch` para acceder al backend. Los datos persistidos del catálogo, usuarios y mensajes de contacto se almacenan en PostgreSQL. El carrito y la sesión JWT se guardan en `localStorage`; el checkout sigue siendo local/simulado.

```text
Navegador React
  ├─ GET público de catálogo ───────────────> Spring Boot /api/vehiculos
  ├─ POST público de contacto ──────────────> Spring Boot /api/contactos
  ├─ register/login ─────────────────────────> Spring Boot /api/auth
  └─ Bearer JWT: me/refresh y CRUD ADMIN ───> Spring Security → servicios JPA → PostgreSQL
```

## 2. URL del backend en el frontend

`src/api.js` establece:

```js
import.meta.env.VITE_API_URL || 'http://localhost:8080'
```

La URL se recorta de barras finales. En la raíz existe `.env.example`:

```env
VITE_API_URL=http://localhost:8080
```

Para desarrollo, copie el archivo a `.env` y sustituya la URL si el backend se ejecuta en otro host. Vite incorpora las variables `VITE_*` en tiempo de compilación; después de cambiar `.env`, reinicie el servidor Vite o reconstruya la app.

`src/api.js` conserva la configuración de URL y las funciones de sesión local (token, vencimiento, normalización del usuario). Las páginas no ejecutan `fetch` directamente: usan servicios de `src/services/`, que delegan solicitudes en el cliente HTTP común.

## 2.1 Cliente HTTP y servicios por dominio

`src/services/apiClient.js` exporta `apiFetch(endpoint, options = {})`. Este cliente:

- Construye la URL con `API_BASE_URL` exportada por `src/api.js`.
- Agrega `Content-Type: application/json` cuando no se ha especificado otro.
- Lee el token actual desde `localStorage` y adjunta `Authorization: Bearer <token>` si existe, salvo que la solicitud ya defina Authorization.
- Conserva opciones de `fetch`, como `method`, `body` y `AbortSignal`.
- Parsea respuestas JSON; devuelve `null` para `204 No Content` y permite leer respuestas de texto.
- Para errores HTTP lanza `Error` con el detalle, el título, errores de validación por campo o, como último recurso, el estado HTTP.

Los servicios de dominio exponen las operaciones actuales:

| Servicio | Funciones y endpoints |
|---|---|
| `src/services/authService.js` | `login` → POST `/api/auth/login`; `register` → POST `/api/auth/register`; `getCurrentUser` → GET `/api/auth/me`; `refreshToken` → POST `/api/auth/refresh`; `logout` limpia la sesión local. |
| `src/services/vehiculoService.js` | `listarVehiculos` → GET `/api/vehiculos`; `crearVehiculo` → POST; `actualizarVehiculo` → PUT `/api/vehiculos/{id}`; `eliminarVehiculo` → DELETE `/api/vehiculos/{id}`. |
| `src/services/contactoService.js` | `enviarContacto` → POST `/api/contactos`. |

`App.jsx`, Login, Registro, Home, Vehículos, Ofertas, Contacto y Admin consumen estos servicios; no llaman a `fetch` directamente. Checkout no realiza solicitudes HTTP.

## 3. Configuración de backend y base de datos

Variables leídas por `backend/src/main/resources/application.properties`:

| Variable | Requerida | Función / valor por defecto |
|---|---:|---|
| `PORT` | No | Puerto de Spring Boot; por defecto `8080`. |
| `SUPABASE_DB_URL` | Sí | URL JDBC PostgreSQL, por ejemplo `jdbc:postgresql://<host>:5432/<db>?sslmode=require`. |
| `SUPABASE_DB_USERNAME` | Sí | Usuario de la base de datos. |
| `SUPABASE_DB_PASSWORD` | Sí | Contraseña de la base de datos. |
| `APP_JWT_SECRET` | Sí | Secreto codificado en Base64, al menos 32 bytes aleatorios. Se utiliza para HS256. |
| `APP_JWT_EXPIRATION_SECONDS` | No | Expiración del access token; por defecto `3600`. |
| `APP_BOOTSTRAP_ADMIN_EMAIL` | No | Correo inicial; por defecto `admin@corschecars.cl`. |
| `APP_BOOTSTRAP_ADMIN_PASSWORD` | Para bootstrap | Contraseña inicial. No tiene valor por defecto en el código; si falta y no hay ADMIN, se registra advertencia y no se crea la cuenta. Requiere 12 caracteres como mínimo y máximo 72 bytes UTF-8. |
| `APP_CORS_ALLOWED_ORIGIN` | No | Origen autorizado; por defecto `http://localhost:5173`. |

Flyway aplica `V1__create_vehicles.sql` y `V2__create_users_and_contact_messages.sql` en el esquema `corschecars`. Hibernate valida el esquema (`ddl-auto=validate`).

## 4. CORS y cabeceras

`WebConfig` registra CORS para `/api/**` con un origen permitido configurable. Los métodos habilitados son GET, POST, PUT, DELETE y OPTIONS; las cabeceras permitidas son `Content-Type` y `Authorization`.

Para acceder desde un puerto/origen distinto, configure `APP_CORS_ALLOWED_ORIGIN` con el origen exacto del frontend. No se usa un wildcard. Los GET públicos del catálogo y el POST de contacto no requieren JWT, pero el navegador sigue sujeto a CORS.

## 5. Endpoints integrados por la interfaz

- `Home`, `Vehiculos`, `Ofertas` y `Admin` llaman a `listarVehiculos` desde `vehiculoService`.
- `Contacto` llama a `enviarContacto` desde `contactoService`.
- `Login` y `Registro` llaman a `login` y `register` desde `authService`.
- `App` restaura la sesión con `getCurrentUser` y renueva con `refreshToken`.
- `Admin` usa `crearVehiculo`, `actualizarVehiculo` y `eliminarVehiculo`; `apiFetch` agrega el bearer token automáticamente.

**Ruta exacta:** el controlador expone `/api/vehiculos`; aunque el frontend representa “vehicles” como concepto, no existe endpoint `/api/vehicles`.

El checkout no integra API de pago ni endpoint de órdenes. Sus estados de éxito/error, folio y limpieza del carrito son simulaciones React.

## 6. Ciclo de vida JWT

### Registro e inicio

1. Registro envía correo y contraseña a `/api/auth/register`; el backend asigna `USER`, codifica la contraseña con BCrypt y devuelve `accessToken`, `tokenType`, `expiresIn`, `email` y `role`.
2. Login valida credenciales y devuelve el mismo contrato. El rol y el correo son emitidos por el backend.
3. `App.jsx` guarda el access token y su vencimiento en `localStorage`. El perfil de usuario se mantiene en estado React; no se confía en un rol persistido localmente.

### Consumo autenticado y autorización

El cliente adjunta el token en la cabecera:

```http
Authorization: Bearer <accessToken>
```

En el servidor, el decoder valida firma HS256, issuer y expiración. Las autoridades `ROLE_USER` y `ROLE_ADMIN` se derivan de la claim `roles`. `/api/auth/me` y `/api/auth/refresh` requieren autenticación; las escrituras de vehículos requieren `ADMIN`.

### Restauración al recargar (F5)

1. Si existe un token, `App.jsx` solicita `/api/auth/me`.
2. El backend devuelve el email y rol asociados al registro vigente en base de datos.
3. Si el token está próximo a expirar (umbral de cinco minutos) o no tiene vencimiento local conocido, el frontend llama a `/api/auth/refresh`, guarda el access token nuevo y su vencimiento.
4. Si `/me` o la renovación falla, se eliminan token, vencimiento y sesión en memoria.
5. La ruta `/admin` se envuelve en `ProtectedRoute`; sin sesión redirige a `/login` y un rol distinto de `admin` vuelve a `/`. La API vuelve a comprobar permisos, por lo que ocultar una ruta en el frontend no es la única barrera.

La app también programa una renovación preventiva durante la sesión. `/refresh` está protegido por un access token válido; si el temporizador no se ejecuta antes de que expire, la sesión se elimina y es necesario iniciar sesión otra vez. No hay refresh token de larga duración ni rotación independiente.

### Consideración de almacenamiento

El token se almacena en `localStorage` para soportar F5. Esto simplifica la persistencia, pero hace importante prevenir XSS y no insertar HTML no confiable. La implementación actual no usa cookies `HttpOnly`.

## 7. Manejo de errores HTTP

Los controladores devuelven Problem Details para validación, correo duplicado, credenciales incorrectas, contraseña excesiva y vehículo inexistente. Para estados HTTP no exitosos, las páginas muestran `detail`/`title` si la API lo entrega y, en caso contrario, el estado HTTP.

- `400`: datos no válidos.
- `401`: credenciales o JWT ausentes/invalidos.
- `403`: rol insuficiente.
- `404`: vehículo inexistente.
- `409`: correo ya registrado.

## 8. Cómo levantar el proyecto

### Backend

Requisitos: JDK 21, Maven y acceso a PostgreSQL/Supabase con permisos para el esquema `corschecars`.

En PowerShell, configure las variables en la terminal que ejecutará Maven:

```powershell
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$jwtKeyBytes = New-Object byte[] 32
$rng.GetBytes($jwtKeyBytes)
$env:APP_JWT_SECRET = [Convert]::ToBase64String($jwtKeyBytes)
$rng.Dispose()
$env:SUPABASE_DB_URL = "jdbc:postgresql://<host>:5432/<db>?sslmode=require"
$env:SUPABASE_DB_USERNAME = "<usuario>"
$env:SUPABASE_DB_PASSWORD = "<contraseña>"
$env:APP_BOOTSTRAP_ADMIN_PASSWORD = "<contraseña fuerte, 12+ caracteres>"
$env:APP_CORS_ALLOWED_ORIGIN = "http://localhost:5173"
mvn -f backend\pom.xml spring-boot:run
```

No escriba secretos reales en el repositorio. Si ya hay un usuario `ADMIN`, el inicializador no lo reemplaza. Swagger queda en `http://localhost:8080/swagger-ui.html`.

### Frontend

En otra terminal, desde la raíz:

```powershell
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

Si el backend no está en `http://localhost:8080`, edite `VITE_API_URL` en `.env` y reinicie Vite.

### Verificación local

```powershell
npm.cmd test -- --run
npm.cmd run build
mvn -f backend\pom.xml '-Dnet.bytebuddy.experimental=true' test
```

El flag Maven es el workaround utilizado en el entorno de ejecución con Java 25; el proyecto declara Java 21.
