# Around The U.S. — Registro y autorización

Aplicación web de una sola página (SPA) construida con React, donde los usuarios comparten fotografías de lugares de Estados Unidos. Este proyecto amplía la versión anterior de **Around The U.S.** con **registro e inicio de sesión de usuarios**: toda la funcionalidad principal queda protegida y solo es accesible después de autenticarse.

Es el frontend del proyecto final del programa de Desarrollo Web de TripleTen. Usa la [API propia](../backend/README.md) de este mismo repositorio.

**Ver la aplicación:** https://around-scastro.on1a.com

## Funcionalidad

### Autenticación

- **Registro** (`/signup`): el usuario crea una cuenta con su correo electrónico y una contraseña. Una ventana modal (`InfoTooltip`) le informa si el registro fue exitoso o si ocurrió un error.
- **Inicio de sesión** (`/signin`): al autenticarse, el usuario es redirigido a la página principal. Si los datos son incorrectos, el `InfoTooltip` muestra el error.
- **Sesión persistente**: al volver a abrir la aplicación, el usuario entra directamente sin iniciar sesión de nuevo mientras su sesión siga siendo válida.
- **Ruta protegida**: la página principal (`/`) solo es accesible con la sesión iniciada. Cualquier usuario no autorizado es redirigido a `/signin`, sin importar la ruta desde la que acceda.
- **Cierre de sesión**: termina la sesión y devuelve al usuario a `/signin`.
- **Encabezado dinámico**: muestra un enlace a la otra página de autenticación o, con la sesión iniciada, el correo del usuario y el botón "Cerrar sesión". En móvil, estos datos se agrupan en un menú desplegable (☰).

### Funcionalidad principal

- Ver las tarjetas de lugares y la información del perfil.
- Editar el nombre, la descripción y la foto de perfil.
- Agregar nuevas tarjetas.
- Dar y quitar "me gusta".
- Eliminar las tarjetas propias, con ventana de confirmación.
- Ampliar las imágenes en una ventana emergente.
- Las ventanas emergentes se cierran con el botón ✕, con la tecla Escape o al hacer clic fuera de ellas.

### Validación de formularios

Los cinco formularios (inicio de sesión, registro, editar perfil, cambiar foto de perfil y nueva tarjeta) se validan mientras el usuario escribe:

- Cada campo inválido muestra un mensaje de error debajo y se marca en rojo.
- El botón de envío permanece deshabilitado hasta que todos los campos son válidos, de modo que no se pueden enviar datos incompletos o incorrectos.

### Diseño adaptable

La interfaz sigue el diseño de Figma del proyecto y se adapta desde pantallas móviles de 320 px hasta escritorio de 1280 px.

## Cómo funciona

### Flujo de autenticación

La autenticación usa un **token JWT** que emite la API del proyecto y que dura 7 días:

1. **Registro**: `Register` envía el correo y la contraseña a `App`, que llama a `auth.register()`. Según la respuesta, `App` abre el `InfoTooltip` de éxito o de error; tras un registro exitoso, al cerrar la ventana el usuario pasa a `/signin`.
2. **Inicio de sesión**: `App` llama a `auth.authorize()`. Si el servidor devuelve un token, este se guarda en `localStorage` con la clave `jwt` y en el estado `token`, `isLoggedIn` pasa a `true` y el usuario es redirigido a `/`.
3. **Cargar los datos**: cada vez que cambia el token, un `useEffect` pide el perfil y las tarjetas, y envía el token en el encabezado `Authorization: Bearer <token>`. Al volver a abrir la página se usa el token guardado: si es válido, se restaura la sesión; si no, se elimina.
4. **Esperar la validación**: mientras llega la respuesta del token guardado (`isCheckingToken`), `App` no dibuja las rutas. Así se evita que `ProtectedRoute` expulse a `/signin` a un usuario que sí tiene una sesión válida.
5. **Cierre de sesión**: `App` borra el token de `localStorage`, reinicia el estado y redirige a `/signin`.

### Rutas

`App` define las rutas con React Router:

| Ruta | Componente | Acceso |
|---|---|---|
| `/` | `Main`, envuelto en `ProtectedRoute` | Solo con sesión iniciada |
| `/signin` | `Login` | Público |
| `/signup` | `Register` | Público |
| `*` (cualquier otra) | Redirección | A `/` con sesión, a `/signin` sin ella |

`ProtectedRoute` muestra su contenido si `isLoggedIn` es `true` y, si no, redirige con `<Navigate replace />`. La opción `replace` evita que el botón "atrás" del navegador devuelva al usuario a la ruta protegida.

### Estado y peticiones

- **`App` es el único componente que habla con la API.** `Login`, `Register` y las ventanas emergentes solo recogen los datos y llaman a los controladores que reciben (`onLogin`, `onRegister`, `handleUpdateUser`…).
- `utils/auth.js` se encarga del registro y el inicio de sesión, y `utils/api.js` del perfil y las tarjetas. Ambos usan la dirección de `utils/constants.js`: `http://localhost:3000` en desarrollo y `https://api.around-scastro.on1a.com` en la versión publicada.
- Cada cuenta tiene su propio perfil, y el botón de eliminar solo aparece en las tarjetas propias.
- La API devuelve en `likes` los `_id` de los usuarios que dieron "me gusta" a cada tarjeta. La aplicación busca en esa lista el `_id` del usuario actual para saber si el corazón está activo.
- `CurrentUserContext` comparte el usuario actual y los controladores de los formularios con los componentes anidados, sin pasarlos por varios niveles de props.
- Las tarjetas y los datos del perfil se cargan al iniciar sesión o al recuperar una sesión guardada.

### Validación de formularios

La validación usa la **API de validación nativa del navegador**. Las reglas se declaran como atributos de cada campo (`required`, `type="email"`, `type="url"`, `minLength`, `maxLength`), y el hook personalizado `useFormValidation` (`utils/useFormValidation.js`):

- En cada cambio de un campo, guarda su `validationMessage`, el mensaje que genera el navegador en su idioma.
- Comprueba con `form.checkValidity()` si el formulario completo es válido, y con eso habilita o deshabilita el botón.

Cada formulario llama al hook y obtiene su propio estado (`errors`, `isValid`, `validateInput`). El formulario de editar perfil empieza como válido porque sus campos ya vienen rellenos con los datos actuales del usuario.

## Tecnologías y técnicas

- **React 19**: componentes funcionales, hooks (`useState`, `useEffect`, `useContext`, `useRef`) y un hook personalizado; componentes controlados para los formularios y elevación del estado al componente `App`.
- **Context API**: `CurrentUserContext`.
- **React Router 7**: `Routes`, `Route`, `Navigate`, `useNavigate` y `useLocation`, más el componente `ProtectedRoute`.
- **Autenticación con JWT** almacenado en `localStorage`.
- **Fetch API y promesas** para las peticiones a la API.
- **Validación nativa de formularios** (Constraint Validation API).
- **CSS con metodología BEM**: un archivo por bloque en `src/blocks`, Flexbox, Grid, media queries para el diseño adaptable y fuentes Inter cargadas con `@font-face`.
- **Vite**: servidor de desarrollo y empaquetado para producción.
- **ESLint**: análisis estático del código.

## Estructura del proyecto

```
src/
├── blocks/        # estilos por bloque (BEM)
├── components/    # componentes de React (App, Header, Main, Login, Register, ProtectedRoute, InfoTooltip…)
├── contexts/      # CurrentUserContext
├── images/        # íconos y logotipo
├── utils/         # api.js, auth.js, constants.js y el hook useFormValidation.js
├── vendor/        # normalize.css y fuentes
├── index.css
└── main.jsx       # punto de entrada
```

## Cómo ejecutar el proyecto

Requisitos: [Node.js](https://nodejs.org/), npm y la [API](../backend/README.md) en ejecución en `http://localhost:3000`.

```bash
# instalar las dependencias
npm install

# iniciar el servidor de desarrollo en http://localhost:3001
npm run dev

# revisar el código con ESLint
npm run lint

# generar la versión de producción en la carpeta dist
npm run build
```

## Despliegue

La aplicación está publicada en un servidor propio, donde **nginx** sirve los archivos estáticos por HTTPS. Para cualquier ruta que no corresponda a un archivo, como `/signin`, nginx entrega `index.html`, y React Router muestra la página correcta.

```bash
# genera la versión de producción y la copia al servidor por SSH
npm run deploy
```

Este comando necesita una clave SSH con acceso al servidor.

## Repositorio

[github.com/Scastrox/web_project_api_full](https://github.com/Scastrox/web_project_api_full)

## Autor

Sergio Castro
