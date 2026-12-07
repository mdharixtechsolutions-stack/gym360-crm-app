import { memoryStore, saveDoc, deleteDoc } from '../config/db.js';

export const getAllVouchers = async (req, res) => {
  try {
    res.json({ success: true, data: memoryStore.vouchers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createVoucher = async (req, res) => {
  try {
    const newVoucher = {
      id: req.body.id || `VOU-${Math.floor(1000 + Math.random() * 9000)}`,
      date: req.body.date || new Date().toISOString().split('T')[0],
      type: req.body.type || 'Expense',
      ledgerId: req.body.ledgerId || 'LED-101',
      ledgerName: req.body.ledgerName || 'Cash in Hand',
      category: req.body.category || 'General',
      amount: Number(req.body.amount) || 0,
      narration: req.body.narration || req.body.description || '',
      description: req.body.description || req.body.narration || '',
      referenceId: req.body.referenceId || null
    };
    memoryStore.vouchers.unshift(newVoucher);
    await saveDoc('vouchers', newVoucher);
    res.status(201).json({ success: true, data: newVoucher });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteVoucher = async (req, res) => {
  try {
    const { id } = req.params;
    memoryStore.vouchers = memoryStore.vouchers.filter(v => v.id !== id);
    await deleteDoc('vouchers', id);
    res.json({ success: true, message: 'Voucher removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
