const { INTERNAL_SERVER_ERROR } = require('../utils/statusCodes');

module.exports = (err, req, res, next) => {
  if (err.status && err.status < INTERNAL_SERVER_ERROR) {
    return res.status(err.status).send({ message: 'Solicitud no válida' });
  }

  const { statusCode = INTERNAL_SERVER_ERROR, message } = err;

  if (statusCode === INTERNAL_SERVER_ERROR) {
    console.error(err);
    return res.status(statusCode).send({ message: 'Ha ocurrido un error en el servidor' });
  }

  return res.status(statusCode).send({ message });
};
