import express from 'express';
import {
  getAllComplaints,
  getComplaintById,
  getMyComplaints,
  createComplaint,
  respondToComplaint,
} from '../controllers/complaintController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, authorize('officer', 'admin'), getAllComplaints);
router.get('/my', protect, getMyComplaints);
router.post('/', protect, createComplaint);
router.get('/:id', protect, getComplaintById);
router.patch('/:id/respond', protect, authorize('officer', 'admin'), respondToComplaint);

export default router;