const mongoose = require('mongoose');

const connectDB = async (mongoUri) => {
  try {
    const uri = mongoUri || process.env.MONGODB_URI || 'mongodb://localhost:27017/stockmate';
    const conn = await mongoose.connect(uri);
    console.log(`[MongoDB] Connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error('[MongoDB Error]', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
