const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../utils/config');
const { UNAUTHORIZED, FORBIDDEN } = require('../utils/statusCodes');

const BEARER_PREFIX = 'Bearer ';

module.exports = (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith(BEARER_PREFIX)) {
    return res.status(FORBIDDEN).send({ message: 'Se requiere autorización' });
  }

  const token = authorization.slice(BEARER_PREFIX.length);
  let payload;

  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return res.status(UNAUTHORIZED).send({ message: 'Token no válido o caducado' });
  }

  req.user = payload;

  return next();
};
