const { isCelebrateError } = require('celebrate');
const { BAD_REQUEST, INTERNAL_SERVER_ERROR } = require('../utils/statusCodes');

// reúne los nombres de los campos que no pasaron la validación, por ejemplo "email"
const getInvalidFields = (err) => [...err.details.values()]
  .flatMap(({ details }) => details.map(({ path }) => path.join('.')))
  .join(', ');

module.exports = (err, req, res, next) => {
  if (isCelebrateError(err)) {
    return res.status(BAD_REQUEST).send({ message: `Datos no válidos: ${getInvalidFields(err)}` });
  }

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
