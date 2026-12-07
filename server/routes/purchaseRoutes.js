import express from 'express';
import { getAllPurchases, createPurchase, updatePurchase, deletePurchase } from '../controllers/purchaseController.js';

const router = express.Router();

router.get('/', getAllPurchases);
router.post('/', createPurchase);
router.put('/:id', updatePurchase);
router.delete('/:id', deletePurchase);

export default router;
