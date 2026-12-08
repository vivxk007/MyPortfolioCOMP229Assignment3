// Keep all the main backend settings in one place.
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

// Load the .env file from the project root.
dotenv.config({
  path: fileURLToPath(new URL('../.env', import.meta.url))
});

const config = {
  port: process.env.PORT || 5000,
  databaseName: 'PortfolioAssignment3',
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET
};

export default config;
