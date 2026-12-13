# CorscheCars

Aplicación web de catálogo y administración de vehículos. El frontend está desarrollado con React/Vite y Bootstrap; el backend es una API REST con Java 21, Spring Boot, PostgreSQL, Flyway y autenticación JWT.

## Requisitos

- Node.js y npm.
- JDK 21 y Maven.
- Base PostgreSQL/Supabase con permisos para crear/validar el esquema `corschecars`.
- Variables de entorno del backend descritas en [Integración y arranque](./docs/05_APIs_e_Integracion.md#8-cómo-levantar-el-proyecto).

## Levantar el backend

Desde PowerShell, en la raíz del repositorio, configure las variables requeridas para PostgreSQL y JWT. `APP_JWT_SECRET` debe ser Base64 de al menos 32 bytes aleatorios. `APP_BOOTSTRAP_ADMIN_PASSWORD` es necesaria solo para crear el primer `ADMIN` y debe tener al menos 12 caracteres y no más de 72 bytes UTF-8. No hay contraseña administrativa predeterminada en el código.

```powershell
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$jwtKeyBytes = New-Object byte[] 32
$rng.GetBytes($jwtKeyBytes)
$env:APP_JWT_SECRET = [Convert]::ToBase64String($jwtKeyBytes)
$rng.Dispose()
$env:SUPABASE_DB_URL = "jdbc:postgresql://<host>:5432/<db>?sslmode=require"
$env:SUPABASE_DB_USERNAME = "<usuario>"
$env:SUPABASE_DB_PASSWORD = "<contraseña>"
$env:APP_BOOTSTRAP_ADMIN_PASSWORD = "<contraseña-fuerte>"
$env:APP_CORS_ALLOWED_ORIGIN = "http://localhost:5173"
mvn -f backend\pom.xml spring-boot:run
```

El API queda por defecto en `http://localhost:8080`; las migraciones Flyway inicializan las tablas. Swagger UI está en `http://localhost:8080/swagger-ui.html`.

## Levantar el frontend

En una segunda terminal, desde la raíz:

```powershell
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

El archivo `.env` puede definir `VITE_API_URL` para apuntar a otra URL de backend. Reinicie Vite después de cambiar esta variable.

## Pruebas y build

```powershell
npm.cmd test -- --run
npm.cmd run build
mvn -f backend\pom.xml '-Dnet.bytebuddy.experimental=true' test
```

El flag de Byte Buddy permite ejecutar los tests en entornos con JDK 25; el proyecto declara Java 21.

## Documentación del Examen Final Transversal

1. [Especificación de Requerimientos de Software (ERS)](./docs/01_Documento_ERS.md)
2. [Manual de Usuario](./docs/02_Manual_de_Usuario.md)
3. [Cobertura de Testing](./docs/03_Cobertura_de_Testing.md)
4. [Documentación de APIs](./docs/04_Documentacion_APIs.md)
5. [APIs e Integración](./docs/05_APIs_e_Integracion.md)

## Alcance funcional actual

El catálogo y contacto están conectados a la API. El CRUD de vehículos está restringido a `ADMIN`. El carrito se conserva localmente y el checkout/pago es una simulación frontend; no existe API de órdenes ni pasarela bancaria en esta versión.
