import express from 'express';
import { getAllAttendance, logAttendance, updateAttendance, deleteAttendance } from '../controllers/attendanceController.js';

const router = express.Router();

router.get('/', getAllAttendance);
router.post('/', logAttendance);
router.put('/:id', updateAttendance);
router.delete('/:id', deleteAttendance);

export default router;
