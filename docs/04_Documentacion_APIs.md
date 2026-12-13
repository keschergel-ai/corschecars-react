# Documentación de APIs REST

**API:** CorscheCars API v1 · **Base local por defecto:** `http://localhost:8080`

## 1. Convenciones

- Cuerpos JSON: `Content-Type: application/json`.
- Operaciones protegidas: `Authorization: Bearer <JWT>`.
- Los errores de validación usan `400 Bad Request` y Problem Details con `title`, `detail` y propiedad `errors` por campo.
- La ruta real del catálogo en el código es **`/api/vehiculos`**. No existe alias `/api/vehicles`; las solicitudes a la ruta inglesa no corresponden a un endpoint implementado.
- Se utiliza el término “vehículo” tanto en URL como en los nombres JSON del modelo.

## 2. Autenticación — `/api/auth`

| Método | Ruta | Acceso | Respuesta esperada |
|---|---|---|---|
| `POST` | `/api/auth/register` | Público | `201 Created`, `AuthResponse`; crea siempre rol `USER`. |
| `POST` | `/api/auth/login` | Público | `200 OK`, `AuthResponse`. |
| `GET` | `/api/auth/me` | JWT requerido | `200 OK`, perfil del usuario real (`email`, `role`). |
| `POST` | `/api/auth/refresh` | JWT válido requerido | `200 OK`, nuevo `AuthResponse`. Sin cuerpo. |

### Registro

Request:

```json
{
  "email": "cliente@example.com",
  "password": "SecurePass123"
}
```

Response ilustrativa (`201`):

```json
{
  "accessToken": "<JWT emitido por el servidor>",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "email": "cliente@example.com",
  "role": "USER"
}
```

Reglas: email obligatorio y válido (máximo 254 caracteres); contraseña obligatoria de 8 a 128 caracteres. El servicio rechaza más de 72 bytes UTF-8 para compatibilidad BCrypt. El correo se guarda recortado y en minúsculas. Un duplicado devuelve `409 Conflict`.

### Login

Request:

```json
{
  "email": "cliente@example.com",
  "password": "SecurePass123"
}
```

La respuesta comparte el formato `AuthResponse`. Credenciales incorrectas devuelven `401 Unauthorized`.

### Perfil y renovación

Request del perfil:

```http
GET /api/auth/me
Authorization: Bearer <JWT>
```

Response:

```json
{
  "email": "cliente@example.com",
  "role": "USER"
}
```

Renovación:

```http
POST /api/auth/refresh
Authorization: Bearer <JWT vigente>
```

No requiere JSON. La respuesta es un nuevo `AuthResponse`. La ruta usa el usuario actual de la base de datos para reconstruir rol/token. El access token expirado no permite renovar porque este endpoint exige autenticación JWT válida; la aplicación realiza renovación preventiva.

## 3. Catálogo CRUD — `/api/vehiculos`

| Método | Ruta | Acceso | Respuesta |
|---|---|---|---|
| `GET` | `/api/vehiculos` | Público | `200 OK`, arreglo de vehículos. |
| `GET` | `/api/vehiculos/{id}` | Público | `200 OK`, un vehículo; `404` si no existe. |
| `POST` | `/api/vehiculos` | `ADMIN` | `201 Created`, vehículo creado y cabecera `Location`. |
| `PUT` | `/api/vehiculos/{id}` | `ADMIN` | `200 OK`, vehículo actualizado; `404` si no existe. |
| `DELETE` | `/api/vehiculos/{id}` | `ADMIN` | `204 No Content`; `404` si no existe. |

Request de creación/actualización:

```json
{
  "nombre": "Toyota Corolla 2023",
  "precio": 15990000,
  "categoria": "Seminuevos",
  "imagen": "https://example.com/toyota-corolla.jpg",
  "descripcion": "Sedán seminuevo certificado."
}
```

Response:

```json
{
  "id": 12,
  "nombre": "Toyota Corolla 2023",
  "precio": 15990000.00,
  "categoria": "Seminuevos",
  "imagen": "https://example.com/toyota-corolla.jpg",
  "descripcion": "Sedán seminuevo certificado."
}
```

Validaciones: nombre requerido (máximo 160), precio requerido y no negativo (hasta 10 enteros y 2 decimales), categoría requerida (máximo 60), imagen y descripción requeridas (máximo 1000 cada una). El formulario de administración exige precio positivo aunque la API admite cero.

Las escrituras requieren cabecera `Authorization: Bearer <JWT de ADMIN>`. Sin autenticación o con rol insuficiente se rechaza la operación; un `USER` obtiene `403 Forbidden`.

## 4. Contacto — `/api/contactos`

| Método | Ruta | Acceso | Respuesta |
|---|---|---|---|
| `POST` | `/api/contactos` | Público | `201 Created`, identificador y hora de recepción. |

Request:

```json
{
  "nombre": "Ana Pérez",
  "email": "ana@example.com",
  "mensaje": "Necesito información sobre un vehículo."
}
```

Response:

```json
{
  "id": 31,
  "receivedAt": "2026-12-12T17:00:00Z"
}
```

Nombre (máximo 120), correo válido (máximo 254) y mensaje (máximo 2000) son obligatorios. El backend recorta campos y normaliza el correo antes de persistirlos.

## 5. Respuestas de error y permisos

| Estado | Uso habitual |
|---|---|
| `400 Bad Request` | JSON/formato o validación de campos inválidos. En errores de Bean Validation, `errors` contiene nombres de campo y mensajes. |
| `401 Unauthorized` | JWT ausente/invalidado en rutas protegidas o credenciales de login incorrectas. |
| `403 Forbidden` | Usuario autenticado sin rol `ADMIN` en una escritura de vehículo. |
| `404 Not Found` | Identificador de vehículo inexistente. |
| `409 Conflict` | Correo ya registrado. |
| `201 Created` | Registro, creación de vehículo o contacto aceptados. |
| `204 No Content` | Vehículo eliminado correctamente. |

## 6. Swagger / OpenAPI

Con el backend activo:

- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

En Swagger UI, use **Authorize** para ingresar `Bearer <JWT>` en operaciones protegidas. Swagger documenta los controladores implementados. No hay endpoints de pagos/órdenes ni ruta `/api/vehicles`.
