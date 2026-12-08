const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const MONGODB_URI = process.env.MONGODB_URI;
  
  if (!MONGODB_URI) {
    console.log('[sniplog] No MongoDB URI provided, using in-memory storage');
    return false;
  }

  if (isConnected) {
    return true;
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    isConnected = true;
    console.log('[sniplog] Connected to MongoDB');
    return true;
  } catch (err) {
    console.error('[sniplog] MongoDB connection failed:', err.message);
    return false;
  }
};

module.exports = { connectDB, isConnected: () => isConnected };
