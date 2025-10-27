const Chat = require('../models/Chat');
const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Get all chats for current user
// @route   GET /api/chats
// @access  Private
exports.getAllChats = async (req, res, next) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id
    })
      .populate('participants', 'username profilePicture isOnline lastSeen')
      .populate('lastMessage')
      .populate('admin', 'username')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: chats.length,
      data: chats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or get private chat
// @route   POST /api/chats/private
// @access  Private
exports.createPrivateChat = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    // Check if chat already exists
    let chat = await Chat.findOne({
      chatType: 'private',
      participants: { $all: [req.user._id, userId], $size: 2 }
    })
      .populate('participants', 'username profilePicture isOnline lastSeen')
      .populate('lastMessage');

    if (chat) {
      return res.status(200).json({
        success: true,
        data: chat
      });
    }

    // Create new chat
    chat = await Chat.create({
      chatType: 'private',
      participants: [req.user._id, userId]
    });

    chat = await chat.populate('participants', 'username profilePicture isOnline lastSeen');

    res.status(201).json({
      success: true,
      message: 'Chat created successfully',
      data: chat
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create group chat
// @route   POST /api/chats/group
// @access  Private
exports.createGroupChat = async (req, res, next) => {
  try {
    const { groupName, groupDescription, participants } = req.body;

    if (!groupName || !participants || participants.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Group name and at least 2 participants are required'
      });
    }

    // Add current user to participants
    const allParticipants = [...new Set([req.user._id, ...participants])];

    const chat = await Chat.create({
      chatType: 'group',
      groupName,
      groupDescription,
      participants: allParticipants,
      admin: [req.user._id]
    });

    const populatedChat = await chat.populate('participants', 'username profilePicture');

    res.status(201).json({
      success: true,
      message: 'Group created successfully',
      data: populatedChat
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get chat by ID
// @route   GET /api/chats/:id
// @access  Private
exports.getChatById = async (req, res, next) => {
  try {
    const chat = await Chat.findById(req.params.id)
      .populate('participants', 'username profilePicture isOnline lastSeen')
      .populate('admin', 'username')
      .populate('lastMessage');

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Check if user is participant
    if (!chat.participants.some(p => p._id.toString() === req.user._id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(200).json({
      success: true,
      data: chat
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update group chat
// @route   PUT /api/chats/:id
// @access  Private
exports.updateGroupChat = async (req, res, next) => {
  try {
    const { groupName, groupDescription, groupIcon } = req.body;

    const chat = await Chat.findById(req.params.id);

    if (!chat || chat.chatType !== 'group') {
      return res.status(404).json({
        success: false,
        message: 'Group chat not found'
      });
    }

    // Check if user is admin
    if (!chat.admin.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only admins can update group details'
      });
    }

    chat.groupName = groupName || chat.groupName;
    chat.groupDescription = groupDescription || chat.groupDescription;
    chat.groupIcon = groupIcon || chat.groupIcon;

    await chat.save();

    res.status(200).json({
      success: true,
      message: 'Group updated successfully',
      data: chat
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete chat
// @route   DELETE /api/chats/:id
// @access  Private
exports.deleteChat = async (req, res, next) => {
  try {
    const chat = await Chat.findById(req.params.id);

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Delete all messages in chat
    await Message.deleteMany({ chatId: chat._id });

    // Delete chat
    await chat.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Chat deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
