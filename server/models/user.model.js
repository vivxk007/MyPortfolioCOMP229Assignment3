import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Password is accepted when creating an account, but we save only its hash.
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  password: { type: String, required: true, minlength: 6, select: false },
  created: { type: Date, default: Date.now },
  updated: { type: Date, default: Date.now }
});

// Also hide the password when serializing a newly created document.
userSchema.set('toJSON', {
  transform: function (document, result) {
    delete result.password;
  }
});

userSchema.path('password').validate(function (password) {
  return Buffer.byteLength(password, 'utf8') <= 72;
}, 'Password must be at most 72 bytes');

// Before saving a new password, turn it into a hash.
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (error) { next(error); }
});

// Compare the sign-in password with the saved hash.
userSchema.methods.checkPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};
export default mongoose.model('User', userSchema, 'users');
