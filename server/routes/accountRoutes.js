import express from 'express';
import { getFinancialSummary } from '../controllers/accountController.js';

const router = express.Router();

router.get('/summary', getFinancialSummary);

export default router;
