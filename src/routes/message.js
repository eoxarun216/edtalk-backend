const express = require('express');
const {
  getMessages,
  sendMessage,
  deleteMessage,
  addReaction
} = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/:chatId', getMessages);
router.post('/', sendMessage);
router.delete('/:id', deleteMessage);
router.post('/:id/react', addReaction);

module.exports = router;
