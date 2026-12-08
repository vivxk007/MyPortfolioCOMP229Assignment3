import mongoose from 'mongoose';
import config from './config/config.js';
import app from './server/express.js';

// Start the web server only after MongoDB is connected.
async function startServer() {
  if (!config.mongoUri || !config.jwtSecret) {
    console.error('Please add MONGODB_URI and JWT_SECRET to your .env file.');
    process.exit(1);
  }
  try {
    await mongoose.connect(config.mongoUri, { dbName: config.databaseName });
    console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);
    app.listen(config.port, () => {
      console.log(`Backend running at http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('Could not start the backend. Check the local MongoDB connection and port.');
    process.exit(1);
  }
}
startServer();
