const User = require('../models/User');

const handleUserSocket = (io, socket) => {
  // User goes online
  socket.on('user_online', async () => {
    try {
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: true,
        socketId: socket.id
      });

      // Broadcast to all users
      io.emit('user_status_changed', {
        userId: socket.userId,
        isOnline: true
      });
    } catch (error) {
      console.error('Error updating online status:', error);
    }
  });

  // User goes offline
  socket.on('user_offline', async () => {
    try {
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: false,
        lastSeen: new Date()
      });

      io.emit('user_status_changed', {
        userId: socket.userId,
        isOnline: false,
        lastSeen: new Date()
      });
    } catch (error) {
      console.error('Error updating offline status:', error);
    }
  });
};

module.exports = { handleUserSocket };
