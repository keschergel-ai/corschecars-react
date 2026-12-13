# Informe de Testing y Cobertura Funcional

**Fecha de ejecución documentada:** 12 de diciembre de 2026  
**Resultado general:** 16 pruebas frontend aprobadas y 21 pruebas backend aprobadas.

## 1. Resumen

| Capa | Herramientas | Casos aprobados | Fallos |
|---|---|---:|---:|
| Frontend | Vitest 1.6.1, Testing Library y jsdom | 16 | 0 |
| Backend | JUnit 5, Mockito, MockMvc y Maven | 21 | 0 |
| Build frontend | Vite | Producción construida | 0 |

Los conteos corresponden a casos automatizados ejecutados; no son un porcentaje de cobertura de líneas. El proyecto no genera actualmente un informe porcentual de cobertura.

## 2. Pruebas de Frontend

### `src/components/VehiculoCard.test.jsx` — 1 test

1. **`debe renderizar la informacion del vehiculo correctamente`**: verifica que la tarjeta muestre el nombre del vehículo y su precio con formato CLP.

### `src/pages/FormValidation.test.jsx` — 4 tests

1. **Contacto vacío**: comprueba asociación de etiqueta/campo, mensajes de nombre/correo/mensaje y que no se invoque `fetch`.
2. **Login incompleto**: valida los mensajes por correo y contraseña obligatorios y bloquea la solicitud.
3. **Checkout invitado**: comprueba que nombre y calle parten vacíos y que el formulario bloquea el pago con datos incompletos.
4. **Precio de vehículo**: comprueba que un precio no positivo genera error y no se ejecuta POST; se permite la carga inicial GET del inventario.

### `src/pages/Home.test.jsx` — 2 tests

1. Filtra en vivo por términos incluidos en el nombre (modelo/año) y categoría.
2. Presenta un mensaje de estado cuando el término no coincide con ningún vehículo.

### `src/components/ProtectedRoute.test.jsx` — 3 tests

1. Redirige visitantes no autenticados a login.
2. Redirige un usuario sin el rol exigido a Inicio.
3. Permite renderizar la ruta a un usuario con rol `admin`.

### `src/App.test.jsx` — 3 tests

1. Verifica los datos de contacto, horario, navegación y derechos del footer.
2. Comprueba que se valide una sesión con `/api/auth/me`, se llame a `/api/auth/refresh` cuando el vencimiento está próximo y se guarde el token renovado.
3. Comprueba que se limpie el token y el vencimiento local cuando el servidor rechaza la sesión.

### `src/components/Navbar.test.jsx` — 1 test

Verifica que el menú móvil abra/cierre, que navegar cierre el colapso y que un administrador vea el enlace al panel.

### `src/pages/Registro.test.jsx` — 2 tests

1. Envía el registro válido a `/api/auth/register`, entrega la respuesta de sesión al componente padre y navega al finalizar.
2. Impide que un formulario vacío realice una solicitud.

## 3. Pruebas de Backend

### `VehicleAuthorizationTest` — 7 tests

- `userCannotCreateVehicle`: rol USER recibe 403 al crear; el servicio no se ejecuta.
- `userCannotUpdateVehicle`: rol USER recibe 403 al actualizar; el servicio no se ejecuta.
- `userCannotDeleteVehicle`: rol USER recibe 403 al eliminar; el servicio no se ejecuta.
- `adminCanCreateVehicle`: rol ADMIN puede crear y obtiene 201.
- `adminCanUpdateVehicle`: rol ADMIN puede actualizar y obtiene 200.
- `adminCanDeleteVehicle`: rol ADMIN puede eliminar y obtiene 204.
- `vehicleCatalogRemainsPublic`: GET de catálogo sin autenticación obtiene 200.

### `AuthControllerTest` — 4 tests

- `profileEndpointRequiresAuthentication`: `/api/auth/me` sin JWT devuelve 401.
- `refreshEndpointRequiresAuthentication`: `/api/auth/refresh` sin JWT devuelve 401.
- `profileReturnsTheAuthenticatedUsersPersistedRole`: con JWT, devuelve email y rol suministrados por el servicio de perfil.
- `refreshIssuesANewAccessTokenForTheAuthenticatedUser`: con JWT, devuelve el nuevo access token y los datos de sesión.

### `AuthServiceTest` — 5 tests

- `registerNormalizesEmailAndStoresEncodedPassword`: normaliza correo, guarda el hash codificado y asigna `USER`.
- `registerRejectsAnExistingEmail`: rechaza correo duplicado antes de codificar o guardar contraseña.
- `loginRejectsAnIncorrectPassword`: rechaza una contraseña incorrecta y no emite JWT.
- `currentProfileUsesTheRoleStoredForTheUser`: devuelve el rol asociado al usuario persistido.
- `refreshIssuesATokenUsingTheCurrentUserRecord`: emite el token a partir del registro de usuario vigente.

### `AdminAccountInitializerTest` — 3 tests

- `createsDefaultAdminWithBcryptEncodedPasswordWhenNoAdminExists`: crea el email configurado como `ADMIN` y verifica hash BCrypt.
- `doesNotChangeExistingAdminAccounts`: no reemplaza ni modifica un administrador existente.
- `skipsAdminCreationWithoutConfiguredPassword`: no crea cuenta ni intenta guardar si falta contraseña de bootstrap.

### `JwtTokenServiceTest` — 1 test

`issuedTokenCanBeDecodedWithExpectedSubjectAndRole`: decodifica el JWT emitido y verifica subject, issuer, rol `ROLE_USER` y vencimiento.

### `ContactServiceTest` — 1 test

`createTrimsFieldsNormalizesEmailAndPersistsMessage`: limpia espacios, normaliza el correo, persiste el mensaje y devuelve fecha de recepción.

## 4. Comandos de reproducción

Desde la raíz del repositorio:

```powershell
npm.cmd test -- --run
npm.cmd run build
mvn -f backend\pom.xml '-Dnet.bytebuddy.experimental=true' test
```

El flag de Byte Buddy se utilizó porque el entorno de ejecución dispone de Java 25, mientras que el proyecto declara Java 21. En un entorno con JDK 21 compatible, se puede ejecutar Maven sin ese workaround.

## 5. Límites de la evidencia

- Las pruebas cubren reglas y componentes identificados; no prueban cada combinación de navegador, dispositivo, base de datos real o integración de pasarela.
- No existe suite E2E de checkout, prueba de cobro real ni API de órdenes.
- No se generó métrica de cobertura por líneas/ramas; los números reportados son cantidad de casos ejecutados.
