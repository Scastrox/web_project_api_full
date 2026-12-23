const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const usersRouter = require('./routes/users');
const cardsRouter = require('./routes/cards');
const { createUser, login } = require('./controllers/users');
const auth = require('./middlewares/auth');
const { NOT_FOUND, INTERNAL_SERVER_ERROR } = require('./utils/statusCodes');

const { PORT = 3000 } = process.env;

// orígenes del frontend que pueden usar la API desde el navegador
const allowedOrigins = [
  'http://localhost:3000',
  'https://around-scastro.on1a.com',
  'https://www.around-scastro.on1a.com',
];

const app = express();

mongoose
  .connect('mongodb://localhost:27017/aroundb')
  .then(() => console.log('Conectado a MongoDB'))
  .catch((err) => console.error('Error al conectar con MongoDB:', err));

// va antes que el resto para que también los errores lleven las cabeceras CORS
app.use(cors({ origin: allowedOrigins }));

app.use(express.json());

app.use((req, res, next) => {
  req.body = req.body || {};

  next();
});

app.post('/signin', login);
app.post('/signup', createUser);

// todas las rutas que van después de esta línea requieren un token
app.use(auth);

app.use('/users', usersRouter);
app.use('/cards', cardsRouter);

app.use((req, res) => {
  res.status(NOT_FOUND).send({ message: 'Recurso solicitado no encontrado' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const { status = INTERNAL_SERVER_ERROR } = err;

  if (status < INTERNAL_SERVER_ERROR) {
    return res.status(status).send({ message: 'Solicitud no válida' });
  }

  console.error(err);
  return res.status(INTERNAL_SERVER_ERROR).send({ message: 'Ha ocurrido un error en el servidor' });
});

app.listen(PORT, () => {
  console.log(`El servidor está escuchando en el puerto ${PORT}`);
});
