import mongoose from 'mongoose';
import User from '../models/user.model.js';

// Never send the saved password hash back in a JSON response.
const accountFields = 'name email role created updated';

function accountError(error) {
  if (error.code === 11000) return 'Email already exists';
  if (error.errors?.password) return 'Password must be at least 6 characters and at most 72 bytes';
  return 'Enter a name and a valid email address';
}
export async function list(req, res) {
  try { res.json(await User.find().select(accountFields)); }
  catch (error) { res.status(500).json({ error: 'Could not list users' }); }
}
export async function read(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid ID' });
  try {
    const user = await User.findById(req.params.id).select(accountFields);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) { res.status(500).json({ error: 'Could not get user' }); }
}
export async function create(req, res) {
  try {
    const { name, email, password } = req.body;
    if (typeof password !== 'string') {
      return res.status(400).json({ error: 'Enter a password of at least 6 characters' });
    }
    const user = await User.create({ name, email, password, role: 'user' });
    res.status(201).json({ message: 'User created', id: user._id });
  } catch (error) {
    res.status(400).json({ error: accountError(error) });
  }
}
export async function update(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid ID' });
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    // Only update the allowed fields. Saving runs password hashing if needed.
    if (req.body.name !== undefined) user.name = req.body.name;
    if (req.body.email !== undefined) user.email = req.body.email;
    if (req.body.password !== undefined) {
      if (typeof req.body.password !== 'string') {
        return res.status(400).json({ error: 'Enter a password of at least 6 characters' });
      }
      user.password = req.body.password;
    }
    user.updated = new Date();
    await user.save();
    res.json({ message: 'User updated', id: user._id });
  } catch (error) { res.status(400).json({ error: accountError(error) }); }
}
export async function remove(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid ID' });
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (error) { res.status(500).json({ error: 'Could not delete user' }); }
}
export async function removeAll(req, res) {
  try {
    const result = await User.deleteMany({});
    res.json({ message: `${result.deletedCount} users deleted` });
  } catch (error) { res.status(500).json({ error: 'Could not delete users' }); }
}
