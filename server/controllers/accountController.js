import { memoryStore } from '../config/db.js';

export const getFinancialSummary = async (req, res) => {
  try {
    const { vouchers, invoices, purchases, productSales, trainers } = memoryStore;

    // Daybook calculation
    const allTransactions = [
      ...vouchers.map(v => ({ ...v, source: 'Voucher' })),
      ...invoices.filter(i => i.status === 'Paid').map(i => ({
        id: i.id,
        date: i.date,
        type: 'Income',
        category: 'Membership Fee',
        amount: i.amount,
        description: `Membership payment from ${i.memberName}`,
        source: 'Invoice'
      })),
      ...purchases.filter(p => p.status === 'Received').map(p => ({
        id: p.id,
        date: p.date,
        type: 'Expense',
        category: 'Inventory Purchase',
        amount: p.totalAmount,
        description: `Purchase of ${p.itemName} from ${p.supplierName}`,
        source: 'Purchase'
      })),
      ...productSales.map(s => ({
        id: s.id,
        date: s.date,
        type: 'Income',
        category: 'Product Sale',
        amount: s.totalAmount,
        description: `Sale of ${s.productName} to ${s.memberName}`,
        source: 'Sale'
      }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Profit & Loss
    const incomeTxs = allTransactions.filter(t => t.type === 'Income');
    const expenseTxs = allTransactions.filter(t => t.type === 'Expense');
    const totalIncome = incomeTxs.reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = expenseTxs.reduce((sum, t) => sum + t.amount, 0);
    const netProfit = totalIncome - totalExpenses;

    // Trial Balance categories
    const trialBalanceMap = {};
    allTransactions.forEach(tx => {
      if (!trialBalanceMap[tx.category]) {
        trialBalanceMap[tx.category] = { debit: 0, credit: 0 };
      }
      if (tx.type === 'Income') {
        trialBalanceMap[tx.category].credit += tx.amount;
      } else {
        trialBalanceMap[tx.category].debit += tx.amount;
      }
    });

    const trialBalance = Object.entries(trialBalanceMap).map(([name, bal]) => ({
      name,
      ...bal
    }));

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpenses,
        netProfit,
        daybookCount: allTransactions.length,
        trialBalance,
        daybook: allTransactions.slice(0, 50)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
