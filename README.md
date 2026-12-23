# Tripleten web_project_api_full

Around es una aplicación web para compartir fotos de lugares. Cada persona puede
registrarse, iniciar sesión, editar su perfil, agregar y eliminar sus tarjetas, y
dar o quitar "me gusta".

## Acceso al servidor

- Sitio web: https://around-scastro.on1a.com (también https://www.around-scastro.on1a.com)
- API: https://api.around-scastro.on1a.com

## Funcionalidad

- Registro e inicio de sesión con correo y contraseña. La sesión dura 7 días.
- Editar el nombre, la descripción y la foto de perfil propios.
- Agregar tarjetas y eliminar solo las propias.
- Dar y quitar "me gusta" a cualquier tarjeta.
- Validación de los datos en los formularios y en la API.

## Capturas de pantalla

Página principal, con el perfil y las tarjetas:

![Página principal con el perfil del usuario y tres tarjetas](frontend/screenshots/main.png)

Inicio de sesión:

![Formulario de inicio de sesión](frontend/screenshots/signin.png)

Registro:

![Formulario de registro](frontend/screenshots/signup.png)

## Tecnologías y técnicas

- **Frontend:** React 19, React Router 7, Vite, Context API, CSS con metodología BEM y
  diseño adaptable.
- **Backend:** Node.js, Express 5, MongoDB y Mongoose.
- **Seguridad:** contraseñas guardadas como hash con bcrypt, autorización con JWT y
  CORS limitado a los dominios del proyecto.
- **Validación y errores:** celebrate y Joi, con un único middleware que responde a
  todos los errores.
- **Registros:** winston guarda las solicitudes y los errores en formato JSON.
- **Despliegue:** máquina virtual de Google Cloud con nginx, PM2 y certificados HTTPS de
  Let's Encrypt.

## Estructura

- [`frontend/`](frontend/README.md): la aplicación de React.
- [`backend/`](backend/README.md): la API de Node.js, Express y MongoDB.

## Ejecutar en desarrollo

Se necesita Node.js y MongoDB en ejecución. No hace falta un archivo `.env`.

```bash
# API en http://localhost:3000
cd backend
npm install
npm run dev
```

```bash
# en otra terminal, el sitio en http://localhost:3001
cd frontend
npm install
npm run dev
```

## Variables de entorno en producción

El archivo `backend/.env` existe únicamente en el servidor:

- `NODE_ENV`: `production`.
- `JWT_SECRET`: la clave secreta con la que se firman los tokens.
