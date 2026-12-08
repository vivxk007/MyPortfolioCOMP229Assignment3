import mongoose from 'mongoose';
import config from '../config/config.js';
import User from './models/user.model.js';

const email = 'admin@portfolio.example';
const password = process.env.ADMIN_PASSWORD;

async function seedAdmin() {
  if (!config.mongoUri || !password || password.length < 6 || Buffer.byteLength(password) > 72) {
    console.error('Set MONGODB_URI and an ADMIN_PASSWORD of at least 6 characters and at most 72 bytes.');
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(config.mongoUri, { dbName: config.databaseName });
    await User.init();
    const admin = await User.findOne({ email }).select('+password');
    // Protect an existing account that happens to use the predefined email.
    if (admin && admin.role !== 'admin') {
      console.error('The predefined email is already registered to a regular account.');
      process.exitCode = 1;
      return;
    }
    if (!admin) {
      await User.create({ name: 'Portfolio Administrator', email, password, role: 'admin' });
    } else if (!(await admin.checkPassword(password))) {
      admin.password = password;
      admin.updated = new Date();
      await admin.save();
    }
    console.log(`Administrator ready: ${email}`);
  } catch {
    console.error('Could not seed the administrator. Check MongoDB and the account configuration.');
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await seedAdmin();
