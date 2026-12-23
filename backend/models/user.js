const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const validator = require('validator');
const { urlRegex } = require('../utils/validators');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    default: 'Jacques Cousteau',
    minlength: 2,
    maxlength: 30,
  },
  about: {
    type: String,
    default: 'Explorador',
    minlength: 2,
    maxlength: 30,
  },
  avatar: {
    type: String,
    default: 'https://practicum-content.s3.us-west-1.amazonaws.com/resources/moved_avatar_1604080799.jpg',
    validate: {
      validator: (url) => urlRegex.test(url),
      message: (props) => `${props.value} no es un enlace válido`,
    },
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    validate: {
      validator: (email) => validator.isEmail(email),
      message: (props) => `${props.value} no es un correo electrónico válido`,
    },
  },
  password: {
    type: String,
    required: true,
    select: false,
  },
});

// devuelve el usuario, o null si el correo o la contraseña no coinciden
userSchema.statics.findUserByCredentials = function findUserByCredentials(email, password) {
  return this.findOne({ email }).select('+password').then((user) => {
    if (!user || !user.password) {
      return null;
    }

    return bcrypt.compare(password, user.password).then((matched) => (matched ? user : null));
  });
};

module.exports = mongoose.model('user', userSchema);
