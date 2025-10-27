const User = require('../models/User');

// @desc    Get all users
// @route   GET /api/users
// @access  Private
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } })
      .select('username email profilePicture bio isOnline lastSeen')
      .sort({ username: 1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search users
// @route   GET /api/users/search?query=
// @access  Private
exports.searchUsers = async (req, res, next) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const users = await User.find({
      $and: [
        { _id: { $ne: req.user._id } },
        {
          $or: [
            { username: { $regex: query, $options: 'i' } },
            { email: { $regex: query, $options: 'i' } }
          ]
        }
      ]
    }).select('username email profilePicture bio isOnline lastSeen');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('username email profilePicture bio isOnline lastSeen createdAt');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { username, bio, profilePicture } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { username, bio, profilePicture },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add contact
// @route   POST /api/users/contacts/:userId
// @access  Private
exports.addContact = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(req.user._id);

    if (user.contacts.includes(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Contact already exists'
      });
    }

    user.contacts.push(userId);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Contact added successfully',
      data: user.contacts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Block user
// @route   POST /api/users/block/:userId
// @access  Private
exports.blockUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(req.user._id);

    if (user.blockedUsers.includes(userId)) {
      return res.status(400).json({
        success: false,
        message: 'User already blocked'
      });
    }

    user.blockedUsers.push(userId);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User blocked successfully'
    });
  } catch (error) {
    next(error);
  }
};
