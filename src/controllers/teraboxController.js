const { 
  uploadToTeraBox, 
  getTeraBoxDownloadLink, 
  deleteFromTeraBox,
  listTeraBoxFiles 
} = require('../config/terabox');

// @desc    Upload single file to TeraBox
// @route   POST /api/terabox/upload
// @access  Private
exports.uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { directory } = req.body;
    const uploadDirectory = directory || `/edtalk/users/${req.user._id}`;

    // Upload to TeraBox
    const result = await uploadToTeraBox(
      req.file.buffer,
      req.file.originalname,
      uploadDirectory
    );

    res.status(200).json({
      success: true,
      message: 'File uploaded to TeraBox successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload multiple files to TeraBox
// @route   POST /api/terabox/upload-multiple
// @access  Private
exports.uploadMultipleFiles = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    const { directory } = req.body;
    const uploadDirectory = directory || `/edtalk/users/${req.user._id}`;

    // Upload all files to TeraBox
    const uploadPromises = req.files.map(file =>
      uploadToTeraBox(file.buffer, file.originalname, uploadDirectory)
    );

    const results = await Promise.all(uploadPromises);

    res.status(200).json({
      success: true,
      message: 'Files uploaded to TeraBox successfully',
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get download link for file
// @route   GET /api/terabox/download/:fileId
// @access  Private
exports.getDownloadLink = async (req, res, next) => {
  try {
    const { fileId } = req.params;

    const downloadUrl = await getTeraBoxDownloadLink(fileId);

    res.status(200).json({
      success: true,
      data: {
        fileId,
        downloadUrl
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete file from TeraBox
// @route   DELETE /api/terabox/:fileId
// @access  Private
exports.deleteFile = async (req, res, next) => {
  try {
    const { fileId } = req.params;

    const result = await deleteFromTeraBox(fileId);

    res.status(200).json({
      success: true,
      message: 'File deleted from TeraBox',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List all files in directory
// @route   GET /api/terabox/files?directory=/edtalk
// @access  Private
exports.listFiles = async (req, res, next) => {
  try {
    const { directory } = req.query;
    const targetDirectory = directory || `/edtalk/users/${req.user._id}`;

    const files = await listTeraBoxFiles(targetDirectory);

    res.status(200).json({
      success: true,
      count: files.length,
      data: files
    });
  } catch (error) {
    next(error);
  }
};
