import express from 'express';
import * as controller from '../controllers/qualification.controller.js';
import { requireSignin, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(requireSignin, controller.list)
  .post(requireSignin, requireAdmin, controller.create)
  .delete(requireSignin, requireAdmin, controller.removeAll);
router.route('/:id')
  .get(requireSignin, controller.read)
  .put(requireSignin, requireAdmin, controller.update)
  .delete(requireSignin, requireAdmin, controller.remove);

export default router;
