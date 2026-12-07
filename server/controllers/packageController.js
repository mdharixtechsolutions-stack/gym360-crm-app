import { memoryStore, saveDoc, updateDoc, deleteDoc } from '../config/db.js';

export const getAllPackages = async (req, res) => {
  try {
    res.json({ success: true, data: memoryStore.packages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createPackage = async (req, res) => {
  try {
    const newPkg = {
      id: req.body.id || `PKG-${Math.floor(100 + Math.random() * 900)}`,
      name: req.body.name || req.body.packagename || 'New Package',
      price: Number(req.body.price) || 0,
      duration: Number(req.body.duration) || 1,
      planType: req.body.planType || 'Monthly',
      category: req.body.category || 'General',
      features: Array.isArray(req.body.features) ? req.body.features : ['Gym Floor Access']
    };
    memoryStore.packages.unshift(newPkg);
    await saveDoc('packages', newPkg);
    res.status(201).json({ success: true, data: newPkg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePackage = async (req, res) => {
  try {
    const { id } = req.params;
    const index = memoryStore.packages.findIndex(p => p.id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Package not found' });
    memoryStore.packages[index] = { ...memoryStore.packages[index], ...req.body, id };
    await updateDoc('packages', id, memoryStore.packages[index]);
    res.json({ success: true, data: memoryStore.packages[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deletePackage = async (req, res) => {
  try {
    const { id } = req.params;
    memoryStore.packages = memoryStore.packages.filter(p => p.id !== id);
    await deleteDoc('packages', id);
    res.json({ success: true, message: 'Package deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
