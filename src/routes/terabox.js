const express = require('express');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const {
  uploadFile,
  uploadMultipleFiles,
  getDownloadLink,
  deleteFile,
  listFiles
} = require('../controllers/teraboxController');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Upload routes
router.post('/upload', upload.single('file'), uploadFile);
router.post('/upload-multiple', upload.array('files', 10), uploadMultipleFiles);

// File management routes
router.get('/download/:fileId', getDownloadLink);
router.delete('/:fileId', deleteFile);
router.get('/files', listFiles);

module.exports = router;
