import express from 'express';
import { signin, signout, currentUser } from '../controllers/auth.controller.js';
import { requireSignin } from '../middleware/auth.js';

const router = express.Router();
router.post('/signin', signin);
router.get('/signout', signout);
router.get('/me', requireSignin, currentUser);
export default router;
