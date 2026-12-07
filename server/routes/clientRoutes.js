import express from 'express';
import {
  loginClient,
  getClientProfile,
  getClientQR,
  clientCheckIn,
  getClientAttendance,
  getClientWorkout,
  getClientDiet,
  getClientInvoices,
  getClientTrainer,
  getClientStore,
  askAICoach,
  scanMeal,
  logClientMeal,
  getClientTransformation,
  uploadTransformation
} from '../controllers/clientController.js';

const router = express.Router();

router.post('/login', loginClient);
router.get('/profile', getClientProfile);
router.get('/qr/:id', getClientQR);
router.post('/checkin', clientCheckIn);
router.get('/attendance', getClientAttendance);
router.get('/workout', getClientWorkout);
router.get('/diet', getClientDiet);
router.get('/invoices', getClientInvoices);
router.get('/trainer', getClientTrainer);
router.get('/store', getClientStore);
router.post('/ai-coach', askAICoach);
router.post('/scan-meal', scanMeal);
router.post('/log-meal', logClientMeal);
router.get('/transformation', getClientTransformation);
router.post('/transformation', uploadTransformation);

export default router;
