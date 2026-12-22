const { NODE_ENV, JWT_SECRET } = process.env;

module.exports = {
  // en producción la clave debe venir del entorno; la de desarrollo es pública
  JWT_SECRET: NODE_ENV === 'production' ? JWT_SECRET : 'dev-secret',
};
