const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../utils/config');
const { UNAUTHORIZED } = require('../utils/statusCodes');

const BEARER_PREFIX = 'Bearer ';

module.exports = (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith(BEARER_PREFIX)) {
    return res.status(UNAUTHORIZED).send({ message: 'Se requiere autorización' });
  }

  const token = authorization.slice(BEARER_PREFIX.length);
  let payload;

  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return res.status(UNAUTHORIZED).send({ message: 'Se requiere autorización' });
  }

  req.user = payload;

  return next();
};
