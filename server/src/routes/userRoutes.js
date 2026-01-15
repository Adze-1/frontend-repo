import express from 'express';
import { getAllUsers, getUserStats } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/stats', protect, authorize('admin', 'officer'), getUserStats);

export default router;