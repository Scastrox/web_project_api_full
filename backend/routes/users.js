const express = require('express');
const {
  getUsers,
  getUserById,
  getCurrentUser,
  updateProfile,
  updateAvatar,
} = require('../controllers/users');
const { validateProfile, validateAvatar, validateUserId } = require('../middlewares/validation');

const router = express.Router();

router.get('/', getUsers);
// '/me' va antes que '/:userId'; si no, Express tomaría "me" como un identificador
router.get('/me', getCurrentUser);
router.get('/:userId', validateUserId, getUserById);
router.patch('/me', validateProfile, updateProfile);
router.patch('/me/avatar', validateAvatar, updateAvatar);

module.exports = router;
