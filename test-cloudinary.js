require('dotenv').config();
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Test connection
const testCloudinary = async () => {
  try {
    console.log('🔄 Testing Cloudinary connection...');
    console.log('☁️  Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
    console.log('🔑 API Key:', process.env.CLOUDINARY_API_KEY);
    
    // Test by fetching account details
    const result = await cloudinary.api.ping();
    
    console.log('✅ Cloudinary connection successful!');
    console.log('📊 Status:', result.status);
    
    // Get usage info
    const usage = await cloudinary.api.usage();
    console.log('💾 Storage used:', usage.storage.usage / 1024 / 1024, 'MB');
    console.log('🌐 Bandwidth used:', usage.bandwidth.usage / 1024 / 1024, 'MB');
    
  } catch (error) {
    console.error('❌ Cloudinary connection failed:', error.message);
    
    if (error.message.includes('Invalid cloud_name')) {
      console.error('🔴 Check your CLOUDINARY_CLOUD_NAME');
    } else if (error.message.includes('Invalid API Key')) {
      console.error('🔴 Check your CLOUDINARY_API_KEY');
    } else if (error.message.includes('Invalid signature')) {
      console.error('🔴 Check your CLOUDINARY_API_SECRET');
    }
  }
};

testCloudinary();
