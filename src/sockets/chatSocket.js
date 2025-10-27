const Message = require('../models/Message');
const Chat = require('../models/Chat');

const handleChatSocket = (io, socket) => {
  // Join chat room
  socket.on('join_chat', async (chatId) => {
    try {
      socket.join(chatId);
      console.log(`User ${socket.userId} joined chat ${chatId}`);
    } catch (error) {
      console.error('Error joining chat:', error);
    }
  });

  // Leave chat room
  socket.on('leave_chat', (chatId) => {
    socket.leave(chatId);
    console.log(`User ${socket.userId} left chat ${chatId}`);
  });

  // Send message
  socket.on('send_message', async (data) => {
    try {
      const { chatId, content, messageType, mediaUrl, replyTo } = data;

      const message = await Message.create({
        chatId,
        senderId: socket.userId,
        content,
        messageType: messageType || 'text',
        mediaUrl,
        replyTo
      });

      await message.populate('senderId', 'username profilePicture');

      // Update chat
      await Chat.findByIdAndUpdate(chatId, {
        lastMessage: message._id,
        updatedAt: new Date()
      });

      // Emit to all users in the chat
      io.to(chatId).emit('receive_message', message);
    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('message_error', { error: error.message });
    }
  });

  // Typing indicator
  socket.on('typing_start', (data) => {
    socket.to(data.chatId).emit('user_typing', {
      userId: socket.userId,
      username: socket.user.username
    });
  });

  socket.on('typing_stop', (data) => {
    socket.to(data.chatId).emit('user_stop_typing', {
      userId: socket.userId
    });
  });

  // Mark messages as read
  socket.on('mark_read', async (data) => {
    try {
      const { messageIds, chatId } = data;

      await Message.updateMany(
        { _id: { $in: messageIds } },
        { 
          $addToSet: { 
            readBy: { 
              userId: socket.userId, 
              readAt: new Date() 
            } 
          } 
        }
      );

      io.to(chatId).emit('messages_read', {
        userId: socket.userId,
        messageIds
      });
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  });

  // Delete message
  socket.on('delete_message', async (data) => {
    try {
      const { messageId, chatId, deleteFor } = data;

      const message = await Message.findById(messageId);

      if (!message) return;

      if (deleteFor === 'everyone' && message.senderId.toString() === socket.userId) {
        message.isDeleted = true;
        await message.save();
        io.to(chatId).emit('message_deleted', { messageId, deleteFor: 'everyone' });
      } else {
        message.deletedFor.push(socket.userId);
        await message.save();
        socket.emit('message_deleted', { messageId, deleteFor: 'me' });
      }
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  });

  // Add reaction
  socket.on('add_reaction', async (data) => {
    try {
      const { messageId, emoji, chatId } = data;

      const message = await Message.findById(messageId);
      
      if (!message) return;

      const existingReaction = message.reactions.find(
        r => r.userId.toString() === socket.userId
      );

      if (existingReaction) {
        existingReaction.emoji = emoji;
      } else {
        message.reactions.push({
          userId: socket.userId,
          emoji
        });
      }

      await message.save();

      io.to(chatId).emit('reaction_added', {
        messageId,
        userId: socket.userId,
        emoji
      });
    } catch (error) {
      console.error('Error adding reaction:', error);
    }
  });
};

module.exports = { handleChatSocket };
