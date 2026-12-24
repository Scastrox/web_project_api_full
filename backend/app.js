// carga las variables del archivo .env; va primero porque otros archivos las usan
require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const usersRouter = require('./routes/users');
const cardsRouter = require('./routes/cards');
const { createUser, login } = require('./controllers/users');
const auth = require('./middlewares/auth');
const { validateSignup, validateSignin } = require('./middlewares/validation');
const { requestLogger, errorLogger } = require('./middlewares/logger');
const errorHandler = require('./middlewares/errorHandler');
const NotFoundError = require('./errors/notFoundError');

const { PORT = 3000 } = process.env;

// orígenes del frontend que pueden usar la API desde el navegador
const allowedOrigins = [
  'http://localhost:3001',
  'https://around-scastro.on1a.com',
  'https://www.around-scastro.on1a.com',
];

const app = express();

mongoose
  .connect('mongodb://localhost:27017/aroundb')
  .then(() => console.log('Conectado a MongoDB'))
  .catch((err) => console.error('Error al conectar con MongoDB:', err));

// va primero para registrar todas las solicitudes, también las que terminan en error
app.use(requestLogger);

// va antes que las rutas para que también los errores lleven las cabeceras CORS
app.use(cors({ origin: allowedOrigins }));

app.use(express.json());

app.use((req, res, next) => {
  req.body = req.body || {};

  next();
});

// TODO: eliminar después de pasar la revisión. Tumba el servidor para probar que PM2 lo recupera
app.get('/crash-test', () => {
  setTimeout(() => {
    throw new Error('El servidor va a caer');
  }, 0);
});

app.post('/signin', validateSignin, login);
app.post('/signup', validateSignup, createUser);

// auth protege solo estas rutas; así una dirección inexistente llega al 404 sin pedir token
app.use('/users', auth, usersRouter);
app.use('/cards', auth, cardsRouter);

app.use((req, res, next) => {
  next(new NotFoundError('Recurso solicitado no encontrado'));
});

// guarda el error y lo pasa a errorHandler, que envía la respuesta
app.use(errorLogger);

// va al final para recibir los errores de todo lo anterior
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`El servidor está escuchando en el puerto ${PORT}`);
});
