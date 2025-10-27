const Story = require('../models/Story');

// @desc    Create story
// @route   POST /api/stories
// @access  Private
exports.createStory = async (req, res, next) => {
  try {
    const { mediaType, mediaUrl, thumbnailUrl, caption } = req.body;

    const story = await Story.create({
      userId: req.user._id,
      mediaType,
      mediaUrl,
      thumbnailUrl,
      caption
    });

    res.status(201).json({
      success: true,
      message: 'Story created successfully',
      data: story
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all stories
// @route   GET /api/stories
// @access  Private
exports.getAllStories = async (req, res, next) => {
  try {
    const stories = await Story.find({
      expiresAt: { $gt: new Date() }
    })
      .populate('userId', 'username profilePicture')
      .sort({ createdAt: -1 });

    // Group stories by user
    const groupedStories = stories.reduce((acc, story) => {
      const userId = story.userId._id.toString();
      if (!acc[userId]) {
        acc[userId] = {
          user: story.userId,
          stories: []
        };
      }
      acc[userId].stories.push(story);
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      data: Object.values(groupedStories)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    View story
// @route   POST /api/stories/:id/view
// @access  Private
exports.viewStory = async (req, res, next) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    // Check if already viewed
    const alreadyViewed = story.viewedBy.some(
      v => v.userId.toString() === req.user._id.toString()
    );

    if (!alreadyViewed) {
      story.viewedBy.push({ userId: req.user._id });
      await story.save();
    }

    res.status(200).json({
      success: true,
      data: story
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete story
// @route   DELETE /api/stories/:id
// @access  Private
exports.deleteStory = async (req, res, next) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    if (story.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this story'
      });
    }

    await story.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Story deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
