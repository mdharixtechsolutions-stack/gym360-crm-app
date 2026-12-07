import { memoryStore, saveDoc, updateDoc, deleteDoc } from '../config/db.js';

export const getAllTrainers = async (req, res) => {
  try {
    res.json({ success: true, data: memoryStore.trainers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createTrainer = async (req, res) => {
  try {
    const newTrainer = {
      id: req.body.id || `TRN-${Math.floor(100 + Math.random() * 900)}`,
      name: req.body.name || 'Staff Member',
      role: req.body.role || 'Trainer',
      specialization: Array.isArray(req.body.specialization) ? req.body.specialization : ['General Fitness'],
      phone: req.body.phone || '',
      email: req.body.email || '',
      salary: req.body.salary || 25000,
      commission: req.body.commission || 0,
      rating: req.body.rating || 5.0,
      avatarUrl: req.body.avatarUrl || `https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80`
    };
    memoryStore.trainers.unshift(newTrainer);
    await saveDoc('trainers', newTrainer);
    res.status(201).json({ success: true, data: newTrainer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateTrainer = async (req, res) => {
  try {
    const { id } = req.params;
    const index = memoryStore.trainers.findIndex(t => t.id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Trainer not found' });
    memoryStore.trainers[index] = { ...memoryStore.trainers[index], ...req.body, id };
    await updateDoc('trainers', id, memoryStore.trainers[index]);
    res.json({ success: true, data: memoryStore.trainers[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteTrainer = async (req, res) => {
  try {
    const { id } = req.params;
    memoryStore.trainers = memoryStore.trainers.filter(t => t.id !== id);
    await deleteDoc('trainers', id);
    res.json({ success: true, message: 'Trainer removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
