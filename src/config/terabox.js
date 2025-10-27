const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

let teraboxAuth = {
  email: process.env.TERABOX_EMAIL,
  password: process.env.TERABOX_PASSWORD,
  cookie: process.env.TERABOX_COOKIE
};

const initializeTeraBox = async () => {
  try {
    if (!process.env.TERABOX_COOKIE) {
      throw new Error('TERABOX_COOKIE not configured in .env');
    }
    console.log('✅ TeraBox initialized with cookie authentication');
    return teraboxAuth;
  } catch (error) {
    console.error('❌ TeraBox initialization failed:', error.message);
    throw error;
  }
};

const uploadToTeraBox = async (fileBuffer, fileName, directory = '/edtalk/uploads') => {
  try {
    const cookies = process.env.TERABOX_COOKIE;
    
    if (!cookies) {
      throw new Error('TeraBox cookies not configured');
    }

    // Create temporary file
    const tempDir = path.join(__dirname, '../../temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    const tempFilePath = path.join(tempDir, fileName);
    fs.writeFileSync(tempFilePath, fileBuffer);

    const formData = new FormData();
    formData.append('file', fs.createReadStream(tempFilePath));
    formData.append('path', directory);

    const response = await axios.post('https://www.terabox.com/api/upload', formData, {
      headers: {
        ...formData.getHeaders(),
        'Cookie': cookies,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      maxBodyLength: Infinity,
      maxContentLength: Infinity
    });

    fs.unlinkSync(tempFilePath);

    if (response.data && response.data.errno === 0) {
      return {
        success: true,
        fileId: response.data.fs_id,
        fileName: fileName,
        path: response.data.path,
        size: response.data.size,
        downloadUrl: response.data.dlink,
        message: 'File uploaded to TeraBox successfully'
      };
    } else {
      throw new Error('TeraBox upload failed');
    }
  } catch (error) {
    console.error('TeraBox upload error:', error.message);
    
    // Fallback: Save locally
    const localDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    
    const localPath = path.join(localDir, fileName);
    fs.writeFileSync(localPath, fileBuffer);
    
    return {
      success: true,
      fileId: Date.now().toString(),
      fileName: fileName,
      path: `/uploads/${fileName}`,
      size: fileBuffer.length,
      downloadUrl: `http://localhost:${process.env.PORT || 5000}/uploads/${fileName}`,
      message: 'Saved locally (TeraBox unavailable)',
      fallback: true
    };
  }
};

const getTeraBoxDownloadLink = async (fileId) => {
  try {
    const cookies = process.env.TERABOX_COOKIE;
    
    const response = await axios.get(`https://www.terabox.com/api/getdownloadlink?fs_id=${fileId}`, {
      headers: {
        'Cookie': cookies,
        'User-Agent': 'Mozilla/5.0'
      }
    });

    return response.data.dlink || response.data.download_url;
  } catch (error) {
    console.error('TeraBox download link error:', error);
    throw error;
  }
};

const deleteFromTeraBox = async (fileId) => {
  try {
    const cookies = process.env.TERABOX_COOKIE;
    
    await axios.post('https://www.terabox.com/api/filemanager', {
      opera: 'delete',
      filelist: JSON.stringify([fileId])
    }, {
      headers: {
        'Cookie': cookies,
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    return { success: true, message: 'File deleted from TeraBox' };
  } catch (error) {
    console.error('TeraBox delete error:', error);
    throw error;
  }
};

const listTeraBoxFiles = async (directory = '/edtalk') => {
  try {
    const cookies = process.env.TERABOX_COOKIE;
    
    const response = await axios.get(`https://www.terabox.com/api/list?dir=${directory}`, {
      headers: {
        'Cookie': cookies,
        'User-Agent': 'Mozilla/5.0'
      }
    });

    return response.data.list || [];
  } catch (error) {
    console.error('TeraBox list error:', error);
    return [];
  }
};

module.exports = {
  initializeTeraBox,
  uploadToTeraBox,
  getTeraBoxDownloadLink,
  deleteFromTeraBox,
  listTeraBoxFiles
};
