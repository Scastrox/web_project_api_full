const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { CREATED } = require('../utils/statusCodes');
const { JWT_SECRET } = require('../utils/config');
const BadRequestError = require('../errors/badRequestError');
const UnauthorizedError = require('../errors/unauthorizedError');
const NotFoundError = require('../errors/notFoundError');
const ConflictError = require('../errors/conflictError');

const SALT_ROUNDS = 10;
// código con el que MongoDB avisa de un valor repetido en un índice único
const DUPLICATE_KEY_CODE = 11000;

const getUsers = (req, res, next) => {
  User.find({})
    .then((users) => res.send(users))
    .catch(next);
};

const findUser = (res, next, userId) => {
  User.findById(userId)
    .orFail(() => new NotFoundError('ID de usuario no encontrado'))
    .then((user) => res.send(user))
    .catch((err) => {
      if (err.name === 'CastError') {
        return next(new BadRequestError('ID de usuario no válido'));
      }

      return next(err);
    });
};

const getUserById = (req, res, next) => findUser(res, next, req.params.userId);

const getCurrentUser = (req, res, next) => findUser(res, next, req.user._id);

const createUser = (req, res, next) => {
  const {
    name, about, avatar, email, password,
  } = req.body;

  if (typeof password !== 'string' || password === '') {
    return next(new BadRequestError('Datos de usuario no válidos'));
  }

  return bcrypt.hash(password, SALT_ROUNDS)
    .then((hash) => User.create({
      name, about, avatar, email, password: hash,
    }))
    .then((user) => {
      // select: false solo actúa en las búsquedas; create devuelve también el hash
      const userData = user.toObject();
      delete userData.password;

      return res.status(CREATED).send(userData);
    })
    .catch((err) => {
      if (err.name === 'ValidationError') {
        return next(new BadRequestError('Datos de usuario no válidos'));
      }

      if (err.code === DUPLICATE_KEY_CODE) {
        return next(new ConflictError('El correo electrónico ya está registrado'));
      }

      return next(err);
    });
};

const login = (req, res, next) => {
  const { email, password } = req.body;

  // exigir texto evita que alguien envíe un operador de MongoDB como { "$ne": null }
  if (typeof email !== 'string' || typeof password !== 'string') {
    return next(new BadRequestError('Datos de usuario no válidos'));
  }

  return User.findUserByCredentials(email, password)
    .then((user) => {
      if (!user) {
        throw new UnauthorizedError('Correo o contraseña incorrectos');
      }

      const token = jwt.sign({ _id: user._id }, JWT_SECRET, { expiresIn: '7d' });

      return res.send({ token });
    })
    .catch(next);
};

const updateUser = (req, res, next, data) => {
  const providedValues = Object.values(data).filter((value) => value !== undefined);

  if (providedValues.length === 0) {
    return next(new BadRequestError('Datos de usuario no válidos'));
  }

  return User.findByIdAndUpdate(req.user._id, data, { new: true, runValidators: true })
    .orFail(() => new NotFoundError('ID de usuario no encontrado'))
    .then((user) => res.send(user))
    .catch((err) => {
      if (err.name === 'ValidationError' || err.name === 'CastError') {
        return next(new BadRequestError('Datos de usuario no válidos'));
      }

      return next(err);
    });
};

const updateProfile = (req, res, next) => {
  const { name, about } = req.body;

  updateUser(req, res, next, { name, about });
};

const updateAvatar = (req, res, next) => {
  const { avatar } = req.body;

  updateUser(req, res, next, { avatar });
};

module.exports = {
  getUsers,
  getUserById,
  getCurrentUser,
  createUser,
  login,
  updateProfile,
  updateAvatar,
};
