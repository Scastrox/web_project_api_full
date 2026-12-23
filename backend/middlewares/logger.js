const path = require('path');
const winston = require('winston');
const expressWinston = require('express-winston');

// cada línea del archivo es un objeto JSON con su fecha y hora
const format = winston.format.combine(
  winston.format.timestamp(),
  winston.format.json(),
);

// los archivos se crean en la carpeta backend
const createFileTransport = (filename) => new winston.transports.File({
  filename: path.join(__dirname, '..', filename),
});

// el token permite entrar en la cuenta del usuario, así que nunca se guarda
const headerBlacklist = ['authorization'];

const requestLogger = expressWinston.logger({
  transports: [createFileTransport('request.log')],
  format,
  headerBlacklist,
});

const errorLogger = expressWinston.errorLogger({
  transports: [createFileTransport('error.log')],
  format,
  headerBlacklist,
  msg: '{{err.message}}',
  // "error" puede incluir el cuerpo de la solicitud, con la contraseña;
  // el resto son datos repetidos o del equipo que no ayudan a encontrar el fallo
  blacklistedMetaFields: [
    'error', 'exception', 'level', 'message', 'date', 'process', 'os', 'trace',
  ],
});

module.exports = { requestLogger, errorLogger };
