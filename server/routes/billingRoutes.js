import express from 'express';
import { getAllInvoices, createInvoice, processQuickBilling, deleteInvoice } from '../controllers/billingController.js';

const router = express.Router();

router.get('/', getAllInvoices);
router.post('/', createInvoice);
router.post('/quick', processQuickBilling);
router.delete('/:id', deleteInvoice);

export default router;
