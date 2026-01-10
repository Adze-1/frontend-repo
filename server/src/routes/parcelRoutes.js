import express from 'express';
import {
  getAllParcels,
  getParcelById,
  verifyParcel,
  uploadSurvey,
} from '../controllers/parcelController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getAllParcels);
router.post('/verify', protect, verifyParcel);
router.get('/:id', protect, getParcelById);
router.post('/:id/survey', protect, authorize('surveyor', 'admin'), uploadSurvey);

export default router;