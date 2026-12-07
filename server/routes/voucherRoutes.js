import express from 'express';
import { getAllVouchers, createVoucher, deleteVoucher } from '../controllers/voucherController.js';

const router = express.Router();

router.get('/', getAllVouchers);
router.post('/', createVoucher);
router.delete('/:id', deleteVoucher);

export default router;
