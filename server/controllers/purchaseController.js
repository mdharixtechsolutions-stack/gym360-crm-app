import { memoryStore, saveDoc, updateDoc, deleteDoc } from '../config/db.js';

export const getAllPurchases = async (req, res) => {
  try {
    res.json({ success: true, data: memoryStore.purchases });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createPurchase = async (req, res) => {
  try {
    const qty = Number(req.body.quantity) || 1;
    const unitPrice = Number(req.body.unitPrice) || 0;
    const totalAmount = Number(req.body.totalAmount) || (qty * unitPrice);

    const newPurchase = {
      id: req.body.id || `PUR-${Math.floor(100 + Math.random() * 900)}`,
      supplierId: req.body.supplierId || '',
      supplierName: req.body.supplierName || 'Supplier',
      items: req.body.items || req.body.itemName || 'Inventory Item',
      quantity: qty,
      unitPrice: unitPrice,
      totalAmount: totalAmount,
      paidAmount: Number(req.body.paidAmount) || totalAmount,
      balanceAmount: Number(req.body.balanceAmount) || 0,
      date: req.body.date || new Date().toISOString().split('T')[0],
      status: req.body.status || 'Received'
    };
    memoryStore.purchases.unshift(newPurchase);
    await saveDoc('purchases', newPurchase);

    // If Received, create expense voucher automatically
    if (newPurchase.status === 'Received' || newPurchase.status === 'Delivered') {
      const voucher = {
        id: `VOU-${Math.floor(1000 + Math.random() * 9000)}`,
        date: newPurchase.date,
        type: 'Payment',
        ledgerId: 'LED-102',
        ledgerName: 'HDFC Bank Current A/c',
        category: 'Supplier Payments',
        amount: newPurchase.totalAmount,
        narration: `Purchase of ${newPurchase.items} from ${newPurchase.supplierName}`,
        referenceId: newPurchase.id
      };
      memoryStore.vouchers.unshift(voucher);
      await saveDoc('vouchers', voucher);
    }

    res.status(201).json({ success: true, data: newPurchase });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePurchase = async (req, res) => {
  try {
    const { id } = req.params;
    const index = memoryStore.purchases.findIndex(p => p.id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Purchase not found' });
    memoryStore.purchases[index] = { ...memoryStore.purchases[index], ...req.body, id };
    await updateDoc('purchases', id, memoryStore.purchases[index]);
    res.json({ success: true, data: memoryStore.purchases[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deletePurchase = async (req, res) => {
  try {
    const { id } = req.params;
    memoryStore.purchases = memoryStore.purchases.filter(p => p.id !== id);
    await deleteDoc('purchases', id);
    res.json({ success: true, message: 'Purchase record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
