# Especificación de Requerimientos de Software (ERS)

**Proyecto:** CorscheCars  
**Versión documental:** 1.0  
**Fecha:** 12 de diciembre de 2026  
**Base de análisis:** implementación presente en `src/` y `backend/`.

## 1. Introducción

CorscheCars es una aplicación web para consultar un catálogo de vehículos, mantener un carrito de compra en el navegador y administrar el inventario mediante una interfaz React conectada a una API REST Spring Boot. La plataforma también permite crear cuentas de cliente, iniciar sesión y enviar consultas de contacto.

Esta ERS describe el comportamiento que se encuentra implementado. No convierte elementos visuales de demostración en funcionalidades reales: el pago, las órdenes, las estadísticas fijas del dashboard y los módulos de usuarios/reportes no tienen persistencia o endpoints propios.

## 2. Propósito

Definir los requisitos funcionales, las restricciones técnicas, las reglas de negocio y los límites actuales de la solución para orientar su uso, evaluación y evolución.

## 3. Alcance

El sistema incluye:

- Sitio público con inicio, catálogo, ofertas, noticias, información institucional y contacto.
- Consulta de vehículos desde la API y filtrado en el frontend por texto/categoría.
- Carrito almacenado en el navegador y flujo de checkout simulado.
- Registro e inicio de sesión con JWT, roles `USER` y `ADMIN`, restauración de sesión y cierre de sesión.
- CRUD persistente de vehículos exclusivo de `ADMIN`.
- Recepción y persistencia de mensajes de contacto.

No incluye actualmente una pasarela bancaria, creación persistente de órdenes, gestión CRUD de usuarios, módulo real de reportes ni un servicio de envío de correo.

## 4. Actores y roles

| Actor | Descripción y permisos observados |
|---|---|
| **Visitante** | Navega por páginas públicas, consulta y filtra vehículos, usa el carrito/checkout simulado, envía contacto y puede registrarse o iniciar sesión. No necesita cuenta para consultar el catálogo. |
| **Usuario registrado (`USER`)** | Inicia sesión y mantiene una sesión JWT. Puede usar las funciones públicas de tienda. No puede crear, actualizar ni eliminar vehículos; la API devuelve `403 Forbidden` para esas operaciones. |
| **Administrador (`ADMIN`)** | Inicia sesión, accede a `/admin` y ejecuta el CRUD de vehículos mediante la API autenticada. |

El registro público asigna `USER` desde el backend; no existe una opción para elegir rol en el formulario.

## 5. Requerimientos funcionales

| ID | Requerimiento funcional | Estado/código observado |
|---|---|---|
| **RF-01** | El sistema debe mostrar navegación hacia Inicio, Vehículos, Ofertas, Noticias, Nosotros, Contacto y Carrito. | Implementado con React Router y `Navbar`. |
| **RF-02** | El sistema debe consultar el inventario disponible y mostrar tarjetas con nombre, categoría, precio e imagen. | Implementado; `Home`, `Vehiculos` y `Ofertas` consumen `GET /api/vehiculos`. |
| **RF-03** | El visitante debe poder filtrar el catálogo por categoría y por términos relacionados con marca, modelo, año, nombre o categoría. | Implementado en cliente; el catálogo devuelve registros y el filtrado ocurre en React. |
| **RF-04** | El sistema debe informar cuando no hay vehículos o no existen coincidencias, y mostrar errores de carga. | Implementado en inicio y catálogo. |
| **RF-05** | El visitante debe poder agregar un vehículo al carrito, aumentar/disminuir cantidad, eliminar ítems y vaciar el carrito. | Implementado en estado React; el carrito se serializa en `localStorage`. |
| **RF-06** | El sistema debe presentar un checkout con validaciones de datos de cliente y dirección. | Implementado en cliente: nombre, apellidos, correo, teléfono, calle, región y comuna son requeridos. |
| **RF-07** | El usuario debe poder simular una compra exitosa o un fallo de pago. | Simulado en frontend. El número de orden se genera localmente; no se cobra ni se crea una orden en backend. |
| **RF-08** | El visitante debe poder enviar una consulta de contacto con nombre, correo y mensaje. | Implementado; `POST /api/contactos` persiste el mensaje. |
| **RF-09** | El visitante debe poder registrarse con correo y contraseña. | Implementado; se crea una cuenta `USER` y se devuelve un JWT. |
| **RF-10** | Un usuario debe poder iniciar sesión y cerrar sesión. | Implementado; login obtiene JWT, cierre elimina el token y su vencimiento local. |
| **RF-11** | La aplicación debe validar al recargar la sesión guardada, consultar el perfil real y renovar preventivamente el token. | Implementado en `App.jsx` mediante `/api/auth/me` y `/api/auth/refresh`. |
| **RF-12** | El sistema debe proteger `/admin` según autenticación y rol. | Implementado en frontend con `ProtectedRoute`; además el backend protege escrituras. |
| **RF-13** | El administrador debe listar, crear, editar y eliminar vehículos. | Implementado en el panel y API REST. |
| **RF-14** | El sistema debe exponer documentación OpenAPI/Swagger. | Implementado mediante springdoc en Swagger UI y `/v3/api-docs`. |
| **RF-15** | El sitio debe presentar contacto, horario, navegación rápida y derechos de autor en el pie de página. | Implementado en el footer compartido de `App.jsx`. |

### Fuera del alcance implementado

- `Checkout.jsx` no llama a un endpoint de pagos u órdenes. La opción de enviar boleta solo muestra una alerta y la impresión usa `window.print()`.
- El panel contiene opciones visuales para Órdenes, Usuarios y Reportes, pero el código solo renderiza contenido funcional para Dashboard y Productos (CRUD).
- Las cifras de compras y usuarios del dashboard son valores estáticos de demostración; el total de productos sí se calcula con el inventario cargado.
- La dirección, el horario y los datos de contacto del footer son texto del frontend, no datos configurables por API.

## 6. Requerimientos no funcionales

| ID | Requerimiento no funcional | Evidencia/condición |
|---|---|---|
| **RNF-01** | La interfaz debe ser una SPA desarrollada con React. | React 18 y React Router; código en `src/`. |
| **RNF-02** | El diseño debe adaptarse a tamaños de pantalla y utilizar Bootstrap. | Bootstrap 5 se importa desde `src/main.jsx` antes de `index.css`; grillas del catálogo usan `row`, `col-12`, `col-md-6`, `col-lg-4`; navbar con colapso móvil. |
| **RNF-03** | El backend debe ejecutarse sobre Java 21 y Spring Boot. | `backend/pom.xml` declara Java 21 y Spring Boot 3.4.4. |
| **RNF-04** | La comunicación de datos debe realizarse mediante API REST y persistencia relacional. | Spring Web, Spring Data JPA, PostgreSQL y migraciones Flyway. |
| **RNF-05** | Las contraseñas almacenadas deben estar cifradas con BCrypt y la autenticación debe usar JWT firmado. | `BCryptPasswordEncoder`, JWT HS256 y clave Base64 de al menos 32 bytes. |
| **RNF-06** | Las operaciones sensibles deben aplicar autorización por rol en servidor. | POST/PUT/DELETE de vehículos requieren `ROLE_ADMIN`; frontend no reemplaza esta autorización. |
| **RNF-07** | Las solicitudes desde el frontend deben estar limitadas por CORS a un origen configurado. | `APP_CORS_ALLOWED_ORIGIN`; permite GET/POST/PUT/DELETE/OPTIONS y cabeceras `Content-Type`, `Authorization`. |
| **RNF-08** | Los formularios deben tener etiquetas accesibles y validaciones antes de enviar. | `htmlFor`/`id`, `aria-invalid`, mensajes junto a campos y validadores compartidos en `src/utils/formValidation.js`. |
| **RNF-09** | El código debe poder verificarse mediante pruebas automatizadas. | Vitest/Testing Library en frontend; JUnit/Mockito/MockMvc mediante Maven en backend. |
| **RNF-10** | Los secretos y credenciales de despliegue no deben codificarse en el repositorio. | La clave JWT y credenciales de BD se leen de variables de entorno. La contraseña del administrador inicial se configura externamente. |

## 7. Reglas de negocio y validaciones

### Vehículos

- El modelo persistido contiene `id`, `nombre`, `precio`, `categoria`, `imagen` y `descripcion`; no hay columnas independientes de marca, modelo o año.
- `nombre` es obligatorio y admite hasta 160 caracteres; `categoria` hasta 60; `imagen` y `descripcion` hasta 1000.
- La API acepta precio mayor o igual a cero, hasta 10 dígitos enteros y 2 decimales. El formulario del administrador exige estrictamente un valor mayor que cero.
- El formulario permite dejar vacía la URL de imagen y utiliza una imagen predeterminada; la API recibe finalmente una imagen no vacía.
- Los GET del catálogo son públicos. Las escrituras requieren `ADMIN`.

### Cuentas y sesión

- El correo se normaliza con trim y minúsculas en el servicio.
- Registro: correo válido, contraseña de 8 a 128 caracteres y máximo 72 bytes UTF-8 para compatibilidad con BCrypt.
- El rol asignado en registro es `USER`.
- Los JWT se firman con HS256, incluyen subject/email, `roles` y expiración (3600 segundos por defecto).
- El administrador inicial usa `admin@corschecars.cl` por defecto. Si no existe un usuario `ADMIN`, se requiere `APP_BOOTSTRAP_ADMIN_PASSWORD` (mínimo 12 caracteres y máximo 72 bytes); si está vacía, se registra una advertencia y no se crea la cuenta.
- `/api/auth/refresh` requiere un access token todavía válido. El frontend intenta renovarlo antes de su vencimiento. No se implementó un refresh token independiente.
- El token se guarda en `localStorage`; el perfil/rol que habilita `/admin` se reconstruye desde el servidor al iniciar o recargar.

### Contacto y checkout

- Contacto exige nombre no vacío (máximo 120), correo válido (máximo 254) y mensaje no vacío (máximo 2000).
- Checkout valida los campos requeridos en frontend; la operación no se envía al backend y no constituye una transacción de pago.

## 8. Restricciones técnicas y configuración

El backend requiere PostgreSQL/Supabase y estas variables: `SUPABASE_DB_URL`, `SUPABASE_DB_USERNAME`, `SUPABASE_DB_PASSWORD` y `APP_JWT_SECRET`. La aplicación usa las migraciones `V1__create_vehicles.sql` y `V2__create_users_and_contact_messages.sql`.

El frontend usa `VITE_API_URL`; si no se define, su base URL es `http://localhost:8080`. Ver [05_APIs_e_Integracion.md](./05_APIs_e_Integracion.md) para el arranque.
