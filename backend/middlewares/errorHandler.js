const { isCelebrateError } = require('celebrate');
const { BAD_REQUEST, INTERNAL_SERVER_ERROR } = require('../utils/statusCodes');

// errores que lanza express.json() al leer el cuerpo de la solicitud, según su propiedad "type"
const BODY_ERROR_MESSAGES = {
  'entity.parse.failed': 'El cuerpo de la solicitud no es un JSON válido',
  'entity.too.large': 'El cuerpo de la solicitud es demasiado grande',
};

// reúne los nombres de los campos que no pasaron la validación, por ejemplo "email"
const getInvalidFields = (err) => [...err.details.values()]
  .flatMap(({ details }) => details.map(({ path }) => path.join('.')))
  .join(', ');

// decide el código y el mensaje que corresponden a cada tipo de error
const getErrorResponse = (err) => {
  // validación de celebrate
  if (isCelebrateError(err)) {
    return { statusCode: BAD_REQUEST, message: `Datos no válidos: ${getInvalidFields(err)}` };
  }

  // errores propios de Express, que además de "statusCode" tienen "status"
  if (err.status && err.status < INTERNAL_SERVER_ERROR) {
    return {
      statusCode: err.status,
      message: BODY_ERROR_MESSAGES[err.type] || 'La solicitud tiene un formato incorrecto',
    };
  }

  // errores personalizados de la carpeta errors
  if (err.statusCode && err.statusCode < INTERNAL_SERVER_ERROR) {
    return { statusCode: err.statusCode, message: err.message };
  }

  // errores desconocidos: no se muestran los detalles al cliente
  return {
    statusCode: INTERNAL_SERVER_ERROR,
    message: 'Ha ocurrido un error en el servidor',
  };
};

module.exports = (err, req, res, next) => {
  const { statusCode, message } = getErrorResponse(err);

  if (statusCode === INTERNAL_SERVER_ERROR) {
    console.error(err);
  }

  return res.status(statusCode).send({ message });
};
