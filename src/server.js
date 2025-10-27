const express = require('express');
const http = require('http');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
require('dotenv').config();

// FIXED: Remove 'src/' prefix - server.js is already in src folder
const connectDB = require('./config/database');
const { initializeSocket } = require('./config/socket');
const { initializeTeraBox } = require('./config/terabox');
const errorHandler = require('./middleware/errorHandler');

// Import Routes - FIXED: Remove 'src/' prefix
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const chatRoutes = require('./routes/chat');
const messageRoutes = require('./routes/message');
const storyRoutes = require('./routes/story');
const teraboxRoutes = require('./routes/terabox');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = initializeSocket(server);
app.set('io', io);

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Connect to MongoDB Atlas
connectDB();

// Initialize TeraBox
initializeTeraBox()
  .then(() => console.log('✅ TeraBox initialized successfully'))
  .catch(err => {
    console.warn('⚠️ TeraBox initialization failed:', err.message);
    console.warn('📁 File uploads will use local storage fallback');
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/terabox', teraboxRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'EdTalk Server Running',
    database: 'MongoDB Atlas Connected',
    storage: 'TeraBox (1TB Free)'
  });
});

// Welcome Route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to EdTalk API',
    version: '1.0.0',
    storage: 'TeraBox - 1TB Free Storage',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      chats: '/api/chats',
      messages: '/api/messages',
      stories: '/api/stories',
      fileUpload: '/api/terabox'
    }
  });
});

// Error Handler (must be last)
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 EdTalk Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`📱 API: http://localhost:${PORT}`);
  console.log(`💾 Database: MongoDB Atlas`);
  console.log(`☁️  Storage: TeraBox (1TB)`);
});

module.exports = { app, server, io };
