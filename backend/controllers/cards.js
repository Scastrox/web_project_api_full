const Card = require('../models/card');
const { CREATED } = require('../utils/statusCodes');
const BadRequestError = require('../errors/badRequestError');
const ForbiddenError = require('../errors/forbiddenError');
const NotFoundError = require('../errors/notFoundError');

const getCards = (req, res, next) => {
  // -1 ordena de la más reciente a la más antigua
  Card.find({})
    .sort({ createdAt: -1 })
    .then((cards) => res.send(cards))
    .catch(next);
};

const createCard = (req, res, next) => {
  const { name, link } = req.body;

  Card.create({ name, link, owner: req.user._id })
    .then((card) => res.status(CREATED).send(card))
    .catch((err) => {
      if (err.name === 'ValidationError') {
        return next(new BadRequestError('Datos de tarjeta no válidos'));
      }

      return next(err);
    });
};

const deleteCard = (req, res, next) => {
  Card.findById(req.params.cardId)
    .orFail(() => new NotFoundError('ID de tarjeta no encontrado'))
    .then((card) => {
      // owner es un ObjectId y el _id del token es texto; equals compara ambos
      if (!card.owner.equals(req.user._id)) {
        throw new ForbiddenError('No puedes borrar tarjetas de otros usuarios');
      }

      return card.deleteOne().then(() => res.send(card));
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        return next(new BadRequestError('ID de tarjeta no válido'));
      }

      return next(err);
    });
};

const updateLikes = (req, res, next, operator) => {
  Card.findByIdAndUpdate(
    req.params.cardId,
    { [operator]: { likes: req.user._id } },
    { new: true },
  )
    .orFail(() => new NotFoundError('ID de tarjeta no encontrado'))
    .then((card) => res.send(card))
    .catch((err) => {
      if (err.name === 'CastError') {
        return next(new BadRequestError('ID de tarjeta no válido'));
      }

      return next(err);
    });
};

const likeCard = (req, res, next) => updateLikes(req, res, next, '$addToSet');

const dislikeCard = (req, res, next) => updateLikes(req, res, next, '$pull');

module.exports = {
  getCards,
  createCard,
  deleteCard,
  likeCard,
  dislikeCard,
};
