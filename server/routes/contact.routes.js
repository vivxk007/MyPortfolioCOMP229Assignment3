import express from 'express';
import * as controller from '../controllers/contact.controller.js';
import { requireSignin, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(requireSignin, requireAdmin, controller.list)
  .post(requireSignin, requireAdmin, controller.create)
  .delete(requireSignin, requireAdmin, controller.removeAll);
router.route('/:id')
  .get(requireSignin, requireAdmin, controller.read)
  .put(requireSignin, requireAdmin, controller.update)
  .delete(requireSignin, requireAdmin, controller.remove);

export default router;
