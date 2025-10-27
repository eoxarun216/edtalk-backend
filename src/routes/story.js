const express = require('express');
const {
  createStory,
  getAllStories,
  viewStory,
  deleteStory
} = require('../controllers/storyController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', createStory);
router.get('/', getAllStories);
router.post('/:id/view', viewStory);
router.delete('/:id', deleteStory);

module.exports = router;
