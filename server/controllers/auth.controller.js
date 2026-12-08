import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import config from '../../config/config.js';

// Check email/password and send back a JWT when they match.
export async function signin(req, res) {
  try {
    const user = await User.findOne({ email: String(req.body.email || '').trim().toLowerCase() }).select('+password');
    if (!user || typeof req.body.password !== 'string' || !(await user.checkPassword(req.body.password))) {
      return res.status(401).json({ error: 'Email or password is incorrect' });
    }
    const token = jwt.sign({ id: user._id.toString() }, config.jwtSecret, { expiresIn: '2h' });
    res.set('Cache-Control', 'no-store');
    res.json({ token, user: accountDetails(user) });
  } catch (error) { res.status(400).json({ error: 'Could not sign in' }); }
}
function accountDetails(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

export function currentUser(req, res) {
  res.set('Cache-Control', 'no-store');
  res.json(accountDetails(req.user));
}

// With Bearer tokens, the client signs out by forgetting the saved token.
export function signout(req, res) {
  res.clearCookie('t');
  res.json({ message: 'Signed out.' });
}
