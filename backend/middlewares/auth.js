const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../utils/config');
const UnauthorizedError = require('../errors/unauthorizedError');
const ForbiddenError = require('../errors/forbiddenError');

const BEARER_PREFIX = 'Bearer ';

module.exports = (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith(BEARER_PREFIX)) {
    return next(new ForbiddenError('Se requiere autorización'));
  }

  const token = authorization.slice(BEARER_PREFIX.length);
  let payload;

  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return next(new UnauthorizedError('Token no válido o caducado'));
  }

  req.user = payload;

  return next();
};
