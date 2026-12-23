const { FORBIDDEN } = require('../utils/statusCodes');

class ForbiddenError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ForbiddenError';
    this.statusCode = FORBIDDEN;
  }
}

module.exports = ForbiddenError;
