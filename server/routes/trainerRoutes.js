import express from 'express';
import { getAllTrainers, createTrainer, updateTrainer, deleteTrainer } from '../controllers/trainerController.js';

const router = express.Router();

router.get('/', getAllTrainers);
router.post('/', createTrainer);
router.put('/:id', updateTrainer);
router.delete('/:id', deleteTrainer);

export default router;
