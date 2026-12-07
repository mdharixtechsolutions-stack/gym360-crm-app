import { memoryStore, saveDoc, updateDoc, deleteDoc } from '../config/db.js';

export const getAllSuppliers = async (req, res) => {
  try {
    res.json({ success: true, data: memoryStore.suppliers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createSupplier = async (req, res) => {
  try {
    const newSup = {
      id: req.body.id || `SUP-${Math.floor(10 + Math.random() * 90)}`,
      name: req.body.name || 'Supplier Name',
      contactPerson: req.body.contactPerson || '',
      phone: req.body.phone || '',
      email: req.body.email || '',
      address: req.body.address || '',
      gstin: req.body.gstin || '',
      category: req.body.category || 'Supplements',
      pendingAmount: Number(req.body.pendingAmount) || 0
    };
    memoryStore.suppliers.unshift(newSup);
    await saveDoc('suppliers', newSup);
    res.status(201).json({ success: true, data: newSup });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const index = memoryStore.suppliers.findIndex(s => s.id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Supplier not found' });
    memoryStore.suppliers[index] = { ...memoryStore.suppliers[index], ...req.body, id };
    await updateDoc('suppliers', id, memoryStore.suppliers[index]);
    res.json({ success: true, data: memoryStore.suppliers[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    memoryStore.suppliers = memoryStore.suppliers.filter(s => s.id !== id);
    await deleteDoc('suppliers', id);
    res.json({ success: true, message: 'Supplier deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
