const express = require('express');
const {
  getAllUsers,
  searchUsers,
  getUserById,
  updateProfile,
  addContact,
  blockUser
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All routes are protected

router.get('/', getAllUsers);
router.get('/search', searchUsers);
router.get('/:id', getUserById);
router.put('/profile', updateProfile);
router.post('/contacts/:userId', addContact);
router.post('/block/:userId', blockUser);

module.exports = router;
