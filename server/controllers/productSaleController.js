import { memoryStore, saveDoc, updateDoc, deleteDoc } from '../config/db.js';

export const getAllSales = async (req, res) => {
  try {
    res.json({ success: true, data: memoryStore.productSales });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createSale = async (req, res) => {
  try {
    const qty = Number(req.body.quantity) || 1;
    const unitPrice = Number(req.body.unitPrice) || 0;
    const totalAmount = Number(req.body.totalAmount) || (qty * unitPrice);

    const newSale = {
      id: req.body.id || `POS-${Math.floor(500 + Math.random() * 500)}`,
      memberId: req.body.memberId || 'WALK-IN',
      memberName: req.body.memberName || 'Walk-in Customer',
      items: req.body.items || req.body.productName || 'Fitness Product',
      totalAmount: totalAmount,
      paymentMode: req.body.paymentMode || 'Cash',
      date: req.body.date || new Date().toISOString().split('T')[0]
    };
    memoryStore.productSales.unshift(newSale);
    await saveDoc('productSales', newSale);

    // Auto-update inventory stock if productId is passed
    if (req.body.productId) {
      const invItem = memoryStore.inventory.find(i => i.id === req.body.productId);
      if (invItem && invItem.stock >= qty) {
        invItem.stock -= qty;
        await updateDoc('inventory', invItem.id, invItem);
      }
    }

    // Auto-create income voucher
    const voucher = {
      id: `VOU-${Math.floor(1000 + Math.random() * 9000)}`,
      date: newSale.date,
      type: 'Receipt',
      ledgerId: 'LED-101',
      ledgerName: 'Cash in Hand',
      category: 'Store Product Sales Income',
      amount: newSale.totalAmount,
      narration: `POS Sale ${newSale.id} collected in ${newSale.paymentMode} from ${newSale.memberName}`,
      referenceId: newSale.id
    };
    memoryStore.vouchers.unshift(voucher);
    await saveDoc('vouchers', voucher);

    res.status(201).json({ success: true, data: newSale });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteSale = async (req, res) => {
  try {
    const { id } = req.params;
    memoryStore.productSales = memoryStore.productSales.filter(s => s.id !== id);
    await deleteDoc('productSales', id);
    res.json({ success: true, message: 'Sale deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
