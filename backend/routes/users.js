const express = require('express');
const {
  getUsers,
  getUserById,
  getCurrentUser,
  createUser,
  updateProfile,
  updateAvatar,
} = require('../controllers/users');

const router = express.Router();

router.get('/', getUsers);
// '/me' va antes que '/:userId'; si no, Express tomaría "me" como un identificador
router.get('/me', getCurrentUser);
router.get('/:userId', getUserById);
router.post('/', createUser);
router.patch('/me', updateProfile);
router.patch('/me/avatar', updateAvatar);

module.exports = router;
