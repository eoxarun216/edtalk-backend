require('dotenv').config();
const mongoose = require('mongoose');

const testConnection = async () => {
  try {
    console.log('🔄 Testing MongoDB Atlas connection...');
    console.log('📍 Connection String:', process.env.MONGODB_URI.replace(/:[^:]*@/, ':****@'));

    // Remove deprecated options
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('✅ Successfully connected to MongoDB Atlas!');
    console.log('📊 Database:', mongoose.connection.name);
    console.log('🌐 Host:', mongoose.connection.host);

    // Test creating a document
    const TestSchema = new mongoose.Schema({ test: String });
    const TestModel = mongoose.model('Test', TestSchema);
    
    const doc = await TestModel.create({ test: 'Connection successful!' });
    console.log('✅ Test document created:', doc);

    // Clean up
    await TestModel.deleteOne({ _id: doc._id });
    console.log('🧹 Test document deleted');

    await mongoose.connection.close();
    console.log('📴 Connection closed successfully');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    process.exit(1);
  }
};

testConnection();
