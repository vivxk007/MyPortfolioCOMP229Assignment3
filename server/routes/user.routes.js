import express from 'express';
import * as users from '../controllers/user.controller.js';
import { requireSignin, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Signup always creates a regular account. Account management is admin-only.
router.route('/')
  .post(users.create)
  .get(requireSignin, requireAdmin, users.list)
  .delete(requireSignin, requireAdmin, users.removeAll);
router.route('/:id')
  .get(requireSignin, requireAdmin, users.read)
  .put(requireSignin, requireAdmin, users.update)
  .delete(requireSignin, requireAdmin, users.remove);

export default router;
