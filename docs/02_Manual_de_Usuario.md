# Manual de Usuario — CorscheCars

**Versión:** 1.0 · **Fecha:** 12 de diciembre de 2026

## 1. Acceso al sitio

Abra la URL entregada por el responsable de despliegue. En desarrollo, la dirección por defecto de Vite suele ser `http://localhost:5173`.

La barra superior incluye Inicio, Vehículos, Ofertas, Noticias, Nosotros, Contacto y Carrito. En pantallas pequeñas, pulse el botón hamburguesa para desplegar o cerrar el menú. Un usuario autenticado verá su sesión y el botón **SALIR**; un administrador también verá el acceso al panel.

**[Insertar captura de pantalla aquí — Inicio y navegación principal]**

## 2. Buscar y filtrar vehículos

1. En Inicio, escriba en **BUSCADOR RÁPIDO** una marca, nombre/modelo, año o categoría. La lista destacada se filtra mientras escribe.
2. Use el selector de categoría para limitar la búsqueda; puede combinar categoría y término.
3. Las sugerencias de marcas incluyen Porsche, BMW, Audi, Mercedes-Benz, Toyota, Mazda, Subaru y Ford. Son sugerencias, no una lista obligatoria.
4. Pulse **BUSCAR** para abrir el catálogo con el término/categoría seleccionados.
5. En **Catálogo de Vehículos**, elija Todas, SUVs, Deportivos, Camionetas o Seminuevos. Un mensaje indica si no hay resultados.
6. Para abrir las ofertas disponibles, use **Ofertas** en la navegación.

El filtrado funciona sobre los valores que devuelve la API. El modelo actual guarda nombre completo y categoría; marca, modelo y año no son campos persistidos independientes.

**[Insertar captura de pantalla aquí — Buscador y filtros del catálogo]**

## 3. Agregar productos al carrito

1. En una tarjeta de vehículo, pulse **Añadir al Carrito**.
2. Abra **Carrito** desde la navegación.
3. Use **+** o **−** para cambiar la cantidad; la cantidad mínima es uno.
4. Pulse **Eliminar** para retirar un vehículo, o **Vaciar Carrito** para borrar todos los ítems.
5. El total se calcula en el navegador como precio por cantidad. El contenido se conserva localmente en el mismo navegador mediante `localStorage`.
6. Pulse **IR AL CHECKOUT (PASO DE PAGO)** para continuar.

**[Insertar captura de pantalla aquí — Carrito con productos y total]**

## 4. Checkout y resultado simulado

1. Revise el total y complete nombre, apellidos, correo, teléfono, calle, región y comuna.
2. Departamento e indicaciones de entrega son opcionales.
3. Los campos obligatorios y los formatos de correo/teléfono se validan en la interfaz; los errores aparecen junto al campo.
4. **Pagar ahora** muestra un resultado exitoso local y limpia el carrito. **Simular fallo de pago** muestra la vista de error; desde allí puede volver a intentar o al carrito.
5. Puede imprimir la boleta mediante la función de impresión del navegador. La opción de enviar boleta por email solo muestra una confirmación visual.

**Importante:** este flujo es demostrativo. No se realiza un cobro real, no se invoca un banco y no se guarda una orden en el backend. No ingrese datos de tarjeta; el formulario actual no los solicita.

**[Insertar captura de pantalla aquí — Checkout con validaciones]**

**[Insertar captura de pantalla aquí — Resultado de compra simulada]**

## 5. Crear una cuenta

1. Pulse **Ingresar** y luego **Regístrate**, o vaya a `/registro`.
2. Ingrese un correo válido, una contraseña de al menos 8 caracteres y su confirmación.
3. La contraseña debe ajustarse además al límite de BCrypt: máximo 72 bytes UTF-8.
4. Pulse **CREAR CUENTA**. Si el registro tiene éxito, el backend asigna el rol `USER`, devuelve un JWT y la aplicación inicia la sesión.
5. Si el correo ya existe, la API devuelve un error y la página lo muestra.

El formulario no solicita nombre ni permite seleccionar el rol.

**[Insertar captura de pantalla aquí — Formulario de registro]**

## 6. Iniciar y cerrar sesión

1. En **Ingresar**, proporcione correo y contraseña y pulse **INGRESAR A LA PLATAFORMA**.
2. Un usuario `USER` vuelve a la tienda; un `ADMIN` es dirigido al panel.
3. Si la página se recarga, la aplicación comprueba el token con `/api/auth/me`. Si sigue vigente y próximo a expirar, lo renueva con `/api/auth/refresh`.
4. Use **SALIR** en la barra superior o **Cerrar Sesión Admin** en el panel para cerrar la sesión.
5. Si el token no es válido o expiró antes de renovarse, la aplicación elimina la sesión local y solicita iniciar sesión otra vez.

**[Insertar captura de pantalla aquí — Inicio de sesión]**

**[Insertar captura de pantalla aquí — Sesión activa y cierre de sesión]**

## 7. Panel de administración

1. Inicie sesión con una cuenta cuyo rol sea `ADMIN`.
2. Abra **PANEL ADMIN** o navegue a `/admin`.
3. En **Dashboard** verá las tarjetas de resumen. Los indicadores de compras y usuarios son cifras de demostración; el número de productos se obtiene del catálogo.
4. Seleccione **Productos (CRUD)**.
5. Para crear, complete nombre, precio positivo, categoría y descripción; la imagen puede dejarse vacía para usar la imagen predeterminada. Pulse **+ GUARDAR EN BASE DE DATOS**.
6. En el inventario, pulse **Editar** para cargar los datos en el formulario y **GUARDAR CAMBIOS** para actualizar. **Cancelar edición** descarta la edición.
7. Pulse **Eliminar** y confirme para borrar un vehículo.
8. Use **Ver Vista Tienda** para regresar al sitio o **Cerrar Sesión Admin** para salir.

La API valida nuevamente las operaciones. Un usuario `USER` que intente crear, editar o eliminar vehículos recibe `403 Forbidden`.

Las opciones **Órdenes**, **Usuarios** y **Reportes** aparecen en el menú, pero aún no tienen módulos funcionales conectados.

**[Insertar captura de pantalla aquí — Dashboard de administración]**

**[Insertar captura de pantalla aquí — Gestión CRUD de vehículos]**

## 8. Contacto y pie de página

En **Contacto**, complete nombre, correo y mensaje y pulse **ENVIAR MENSAJE**. El backend guarda la consulta y la interfaz muestra confirmación. El footer contiene correo, teléfono, dirección, horario y enlaces de navegación.

**[Insertar captura de pantalla aquí — Formulario de contacto y footer]**
