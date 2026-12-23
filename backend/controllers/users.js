const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const {
  CREATED, BAD_REQUEST, UNAUTHORIZED, NOT_FOUND,
} = require('../utils/statusCodes');
const { JWT_SECRET } = require('../utils/config');

const SALT_ROUNDS = 10;

const getUsers = (req, res, next) => {
  User.find({})
    .then((users) => res.send(users))
    .catch(next);
};

const findUser = (res, next, userId) => {
  User.findById(userId)
    .orFail()
    .then((user) => res.send(user))
    .catch((err) => {
      if (err.name === 'CastError') {
        return res.status(BAD_REQUEST).send({ message: 'ID de usuario no válido' });
      }

      if (err.name === 'DocumentNotFoundError') {
        return res.status(NOT_FOUND).send({ message: 'ID de usuario no encontrado' });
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
    return res.status(BAD_REQUEST).send({ message: 'Datos de usuario no válidos' });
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
        return res.status(BAD_REQUEST).send({ message: 'Datos de usuario no válidos' });
      }

      return next(err);
    });
};

const login = (req, res, next) => {
  const { email, password } = req.body;

  // exigir texto evita que alguien envíe un operador de MongoDB como { "$ne": null }
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(BAD_REQUEST).send({ message: 'Datos de usuario no válidos' });
  }

  return User.findUserByCredentials(email, password)
    .then((user) => {
      if (!user) {
        return res.status(UNAUTHORIZED).send({ message: 'Correo o contraseña incorrectos' });
      }

      const token = jwt.sign({ _id: user._id }, JWT_SECRET, { expiresIn: '7d' });

      return res.send({ token });
    })
    .catch(next);
};

const updateUser = (req, res, next, data) => {
  const providedValues = Object.values(data).filter((value) => value !== undefined);

  if (providedValues.length === 0) {
    return res.status(BAD_REQUEST).send({ message: 'Datos de usuario no válidos' });
  }

  return User.findByIdAndUpdate(req.user._id, data, { new: true, runValidators: true })
    .orFail()
    .then((user) => res.send(user))
    .catch((err) => {
      if (err.name === 'ValidationError' || err.name === 'CastError') {
        return res.status(BAD_REQUEST).send({ message: 'Datos de usuario no válidos' });
      }

      if (err.name === 'DocumentNotFoundError') {
        return res.status(NOT_FOUND).send({ message: 'ID de usuario no encontrado' });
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
