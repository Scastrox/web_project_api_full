# Alrededor de los EE. UU. — API con Express

API REST construida con Node.js, Express y MongoDB que gestiona los usuarios y las
tarjetas del proyecto "Alrededor de los EE. UU.".

Los datos se guardan en una base de datos MongoDB. La API permite registrarse e iniciar
sesión, editar el perfil y el avatar, publicar y eliminar tarjetas, y darles o quitarles
"me gusta".

- **API en producción:** https://api.around-scastro.on1a.com
- **Aplicación que la usa:** https://around-scastro.on1a.com
  ([código del frontend](../frontend/README.md))

## Funcionalidad

Todas las respuestas, correctas o de error, se envían en formato JSON. Las peticiones
que crean un documento responden con el estado 201.

### Registro e inicio de sesión

Son las únicas rutas de la aplicación que no requieren un token.

| Petición       | Descripción                                                                        |
| -------------- | ---------------------------------------------------------------------------------- |
| `POST /signup` | Crea un usuario con `email` y `password`; `name`, `about` y `avatar` son opcionales |
| `POST /signin` | Comprueba `email` y `password` y devuelve un token JWT válido durante 7 días       |

### Usuarios

| Petición                 | Descripción                                                              |
| ------------------------ | ------------------------------------------------------------------------ |
| `GET /users`             | Devuelve todos los usuarios                                              |
| `GET /users/me`          | Devuelve el usuario actual                                               |
| `GET /users/:userId`     | Devuelve el usuario cuyo `_id` coincide con el identificador recibido    |
| `PATCH /users/me`        | Actualiza `name` y `about` del usuario actual (basta con enviar uno)     |
| `PATCH /users/me/avatar` | Actualiza el `avatar` del usuario actual                                 |

### Tarjetas

| Petición                      | Descripción                                                          |
| ----------------------------- | -------------------------------------------------------------------- |
| `GET /cards`                  | Devuelve todas las tarjetas, de la más reciente a la más antigua     |
| `POST /cards`                 | Crea una tarjeta con `name` y `link`; el autor es el usuario actual  |
| `DELETE /cards/:cardId`       | Elimina una tarjeta propia                                           |
| `PUT /cards/:cardId/likes`    | Añade un "me gusta" del usuario actual (como máximo uno por usuario) |
| `DELETE /cards/:cardId/likes` | Quita el "me gusta" del usuario actual                               |

### Autorización

Todas las demás rutas requieren el token en el encabezado de la petición:

```
Authorization: Bearer <token>
```

El middleware `middlewares/auth.js` comprueba el token y guarda su contenido en
`req.user`. Así, cada persona solo puede editar su propio perfil y borrar sus propias
tarjetas.

Las contraseñas se guardan como hash, y la API nunca lo incluye en sus respuestas.

### CORS

El servidor acepta peticiones del navegador desde los orígenes de la lista
`allowedOrigins` de `app.js`:

- `http://localhost:3001`, donde se ejecuta el frontend de React en desarrollo.
- `https://around-scastro.on1a.com` y `https://www.around-scastro.on1a.com`, donde está
  publicado.

Para conectar un frontend publicado en otro dominio, añade su origen a esa lista.

### Validación de datos

Antes de llegar al controlador, `celebrate` comprueba el cuerpo y los identificadores de
la URL:

- `email` es un correo válido y `password` es obligatoria.
- `name` y `about` tienen de 2 a 30 caracteres.
- `avatar` y `link` son enlaces que empiezan por `http://` o `https://`.
- `userId` y `cardId` tienen 24 caracteres hexadecimales.

Los esquemas de Mongoose vuelven a validar los datos antes de guardarlos. Si al registrarse
no se envían `name`, `about` o `avatar`, se usan los valores predeterminados.

### Errores

Cuando algo falla, el servidor devuelve un objeto con un único campo `message`.

| Situación                                                   | Estado        | Mensaje                                                       |
| ----------------------------------------------------------- | ------------- | ------------------------------------------------------------- |
| Datos o identificadores no válidos                          | 400           | `Datos no válidos:` y los campos incorrectos                  |
| Actualizar el perfil sin enviar ningún dato                 | 400           | `Datos de usuario no válidos`                                 |
| El cuerpo de la petición no es un JSON válido               | 400           | `El cuerpo de la solicitud no es un JSON válido`              |
| El cuerpo de la petición es demasiado grande                | 413           | `El cuerpo de la solicitud es demasiado grande`               |
| Otra petición mal formada                                   | 400, 415      | `La solicitud tiene un formato incorrecto`                    |
| Correo o contraseña incorrectos                             | 401           | `Correo o contraseña incorrectos`                             |
| Token falso o caducado                                      | 401           | `Token no válido o caducado`                                  |
| Petición sin token                                          | 403           | `Se requiere autorización`                                    |
| Intento de borrar la tarjeta de otra persona                | 403           | `No puedes borrar tarjetas de otros usuarios`                 |
| No existe un usuario o una tarjeta con ese identificador    | 404           | `ID de usuario no encontrado` / `ID de tarjeta no encontrado` |
| La dirección solicitada no existe                           | 404           | `Recurso solicitado no encontrado`                            |
| El correo ya está registrado                                | 409           | `El correo electrónico ya está registrado`                    |
| Error inesperado del servidor                               | 500           | `Ha ocurrido un error en el servidor`                         |

### Registros

Cada petición se guarda en `request.log` y cada error en `error.log`, en formato JSON.
No incluyen contraseñas ni tokens, y no se suben al repositorio.

## Tecnologías y técnicas

- **Node.js** como entorno de ejecución del servidor.
- **Express** para el enrutamiento y el manejo de peticiones HTTP, con un **Router**
  por recurso montado sobre su prefijo desde el punto de entrada.
- **MongoDB** como base de datos y **Mongoose** para definir los esquemas y modelos
  `user` y `card`.
- **bcryptjs** para guardar las contraseñas como hash y **jsonwebtoken** para crear y
  comprobar los tokens.
- **celebrate** y **Joi** para validar las peticiones, y **validator** para los correos y
  enlaces. Mongoose aplica una segunda validación en los esquemas.
- **winston** y **express-winston** para registrar las peticiones y los errores.
- **dotenv** para cargar las variables de entorno del archivo `.env`.
- **Operadores de MongoDB `$addToSet` y `$pull`** para que cada usuario pueda dar como
  máximo un "me gusta" por tarjeta.
- **Arquitectura por capas**: rutas, controladores y modelos en carpetas separadas.
- **Middlewares de Express**: lectura del cuerpo JSON, autorización, validación,
  registros y errores.
- **CORS** con el paquete `cors` y una lista de orígenes permitidos.
- **Manejo centralizado de errores**: los controladores pasan los errores con `next()`, y
  `middlewares/errorHandler.js` envía todas las respuestas de error. Las clases de
  `errors/` indican el código de estado de cada una.
- **ESLint** con la guía de estilo de Airbnb, con excepciones documentadas para el campo
  `_id`, el uso de `console` y el estilo de salto de línea.
- **EditorConfig** para mantener un formato de archivo común entre editores.
- **nodemon** para recargar el servidor automáticamente durante el desarrollo.
- **CommonJS** con `require` para importar módulos, y sintaxis ES6 en el resto del
  código.

## Estructura del proyecto

```
app.js                 Punto de entrada: conexión a MongoDB, middlewares, routers y errores
errors/                Clases de error con su código de estado
middlewares/           Autorización, validación, registros y manejo de errores
routes/users.js        Rutas de usuarios
routes/cards.js        Rutas de tarjetas
controllers/users.js   Lógica de las rutas de usuarios
controllers/cards.js   Lógica de las rutas de tarjetas
models/user.js         Esquema y modelo user
models/card.js         Esquema y modelo card
utils/config.js        Clave con la que se firman los tokens
utils/statusCodes.js   Constantes de los códigos de estado HTTP
utils/validators.js    Expresión regular para validar enlaces
```

## Requisitos

- Node.js y npm.
- Un servidor de MongoDB en ejecución en `localhost:27017`. La aplicación usa la base
  de datos `aroundb`, que MongoDB crea automáticamente al guardar el primer documento.

## Instalación

```bash
npm install
```

## Comandos disponibles

| Comando         | Descripción                                                  |
| --------------- | ------------------------------------------------------------ |
| `npm run start` | Inicia el servidor en `localhost:3000`                       |
| `npm run dev`   | Inicia el servidor con recarga automática al guardar cambios |
| `npm run lint`  | Revisa el estilo del código con ESLint                       |

El puerto se toma de la variable de entorno `PORT` y, si no está definida, se usa el
3000 de forma predeterminada.

## Variables de entorno

En desarrollo no hace falta ninguna. En producción, el archivo `.env` existe únicamente en
el servidor, dentro de esta carpeta:

- `NODE_ENV`: `production`.
- `JWT_SECRET`: la clave secreta con la que se firman los tokens.

## Despliegue

La API está publicada en una máquina virtual de Google Cloud con Ubuntu:

- **PM2** mantiene la aplicación en ejecución y la inicia al arrancar el servidor.
- **nginx** funciona como proxy inverso: recibe las peticiones de
  `api.around-scastro.on1a.com` y las envía al puerto 3000.
- **Let's Encrypt** (con certbot) proporciona el certificado HTTPS.

Para publicar una versión nueva, después de subir los cambios a GitHub, ejecuta en la
carpeta `backend` del servidor:

```bash
git pull
npm ci --omit=dev   # solo si cambiaron las dependencias
pm2 restart backend
```
