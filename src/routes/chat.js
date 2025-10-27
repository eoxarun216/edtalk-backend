const express = require('express');
const {
  getAllChats,
  createPrivateChat,
  createGroupChat,
  getChatById,
  updateGroupChat,
  deleteChat
} = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getAllChats);
router.post('/private', createPrivateChat);
router.post('/group', createGroupChat);
router.get('/:id', getChatById);
router.put('/:id', updateGroupChat);
router.delete('/:id', deleteChat);

module.exports = router;
