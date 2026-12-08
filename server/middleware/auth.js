import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import config from '../../config/config.js';

// Verify the token and use the account's current role from MongoDB.
export async function requireSignin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Please sign in first' });

  let account;
  try {
    account = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  try {
    req.user = await User.findById(account.id).select('name email role');
    if (!req.user) return res.status(401).json({ error: 'Account no longer exists' });
    next();
  } catch {
    res.status(500).json({ error: 'Could not check your account' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Administrator access required' });
  next();
}
