import { memoryStore, saveDoc, deleteDoc } from '../config/db.js';

export const getAllInvoices = async (req, res) => {
  try {
    res.json({ success: true, data: memoryStore.invoices });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createInvoice = async (req, res) => {
  try {
    const newInvoice = {
      id: req.body.id || `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      memberId: req.body.memberId || '',
      memberName: req.body.memberName || 'Member',
      amount: Number(req.body.amount) || 0,
      paidAmount: Number(req.body.paidAmount || req.body.amount) || 0,
      dueAmount: Number(req.body.dueAmount) || 0,
      date: req.body.date || new Date().toISOString().split('T')[0],
      paymentMode: req.body.paymentMode || 'Cash',
      status: req.body.status || 'Paid',
      items: Array.isArray(req.body.items) ? req.body.items : ['Gym Membership']
    };
    memoryStore.invoices.unshift(newInvoice);
    await saveDoc('invoices', newInvoice);
    res.status(201).json({ success: true, data: newInvoice });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const processQuickBilling = async (req, res) => {
  try {
    const { items } = req.body; // Array of { memberId, memberName, amount, paymentMode, packageName }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No billing items provided' });
    }

    const createdInvoices = [];
    const dateStr = new Date().toISOString().split('T')[0];

    for (const item of items) {
      const inv = {
        id: `INV-${Math.floor(10000 + Math.random() * 90000)}`,
        memberId: item.memberId,
        memberName: item.memberName,
        amount: Number(item.amount) || 0,
        paidAmount: Number(item.amount) || 0,
        dueAmount: 0,
        date: dateStr,
        paymentMode: item.paymentMode || 'Cash',
        status: 'Paid',
        items: [`${item.packageName || 'Membership'} - ${item.paymentMode || 'Cash'}`]
      };
      memoryStore.invoices.unshift(inv);
      await saveDoc('invoices', inv);
      createdInvoices.push(inv);

      // Also create voucher entry for automatic day book sync
      const voucher = {
        id: `VOU-${Math.floor(1000 + Math.random() * 9000)}`,
        date: dateStr,
        type: 'Receipt',
        ledgerId: 'LED-101',
        ledgerName: item.paymentMode === 'UPI' ? 'HDFC Bank Current A/c' : 'Cash in Hand',
        category: 'Membership Fee',
        amount: inv.amount,
        narration: `Quick Billing from ${inv.memberName} (${item.paymentMode || 'Cash'})`,
        referenceId: inv.id
      };
      memoryStore.vouchers.unshift(voucher);
      await saveDoc('vouchers', voucher);
    }

    res.status(201).json({
      success: true,
      message: `Successfully processed ${createdInvoices.length} invoices`,
      data: createdInvoices
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    memoryStore.invoices = memoryStore.invoices.filter(i => i.id !== id);
    await deleteDoc('invoices', id);
    res.json({ success: true, message: 'Invoice removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
