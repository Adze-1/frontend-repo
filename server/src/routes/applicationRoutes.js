import express from 'express';
import {
  getAllApplications,
  getApplicationById,
  getMyApplications,
  createApplication,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/', protect, authorize('officer', 'surveyor', 'admin'), getAllApplications);
router.get('/my', protect, getMyApplications);
router.post('/', protect, upload.array('documents', 10), createApplication);
router.get('/:id', protect, getApplicationById);
router.patch('/:id/status', protect, authorize('officer', 'admin'), updateApplicationStatus);

export default router;