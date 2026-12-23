# Tripleten web_project_api_full

Around es una aplicación web para compartir fotos de lugares. Cada persona puede
registrarse, iniciar sesión, editar su perfil, agregar y eliminar sus tarjetas, y
dar o quitar "me gusta".

## Acceso al servidor

- Sitio web: https://around-scastro.on1a.com (también https://www.around-scastro.on1a.com)
- API: https://api.around-scastro.on1a.com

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
