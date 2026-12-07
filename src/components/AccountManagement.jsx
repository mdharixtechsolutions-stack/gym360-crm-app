import React, { useState, useMemo, useEffect } from 'react';
import DateRangeFilter from './DateRangeFilter';
import { exportToCSV, exportToPDF } from '../utils/exportUtils';

const initialLedgers = [
  { id: 'LED-101', name: 'Cash in Hand', group: 'Cash-in-hand', openingBalance: 85400, type: 'Debit' },
  { id: 'LED-102', name: 'HDFC Bank Current A/c', group: 'Bank Accounts', openingBalance: 560000, type: 'Debit' },
  { id: 'LED-103', name: 'Membership Fees Income', group: 'Direct Income', openingBalance: 385000, type: 'Credit' },
  { id: 'LED-104', name: 'Store Product Sales Income', group: 'Direct Income', openingBalance: 94500, type: 'Credit' },
  { id: 'LED-105', name: 'Trainer Salaries Expense', group: 'Direct Expense', openingBalance: 92000, type: 'Debit' },
  { id: 'LED-106', name: 'Electricity & Facility Expense', group: 'Indirect Expense', openingBalance: 34200, type: 'Debit' },
  { id: 'LED-107', name: 'Gym Equipment & Fitout', group: 'Fixed Assets', openingBalance: 1250000, type: 'Debit' },
  { id: 'LED-108', name: 'Owner Capital Equity', group: 'Capital Account', openingBalance: 1448100, type: 'Credit' }
];

const AccountManagement = ({
  initialTab = 'ledger-create',
  vouchers = [],
  invoices = [],
  purchases = [],
  sales = [],
  trainers = [],
  onAddVoucher
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [ledgers, setLedgers] = useState(initialLedgers);
  const [showLedgerModal, setShowLedgerModal] = useState(false);
  const [showVoucherModal, setShowVoucherModal] = useState(false);

  // Global Date Range Filter States
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Synchronize activeTab when navigation changes from sidebar
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // New Ledger Form State
  const [ledgerForm, setLedgerForm] = useState({
    name: '',
    group: 'Direct Expense',
    openingBalance: 0,
    type: 'Debit'
  });

  // New Double-Entry Voucher Form State
  const [voucherForm, setVoucherForm] = useState({
    voucherType: 'Receipt', // Receipt | Payment | Journal | Contra
    date: new Date().toISOString().split('T')[0],
    debitLedger: 'Cash in Hand',
    creditLedger: 'Membership Fees Income',
    amount: 1000,
    narration: ''
  });

  // Consolidated Double-Entry Day Book Transactions
  const rawDayBookData = useMemo(() => {
    const manualVouchers = vouchers.map((v, i) => ({
      id: v.id || `VOU-${1000 + i}`,
      date: v.date || new Date().toISOString().split('T')[0],
      voucherType: v.voucherType || (v.type === 'Income' ? 'Receipt' : 'Payment'),
      debitLedger: v.debitLedger || (v.type === 'Income' ? 'Cash in Hand' : v.category || 'General Expense'),
      creditLedger: v.creditLedger || (v.type === 'Income' ? v.category || 'Membership Fees Income' : 'Cash in Hand'),
      amount: Number(v.amount) || 0,
      narration: v.description || 'Journal Voucher Posting',
      source: 'Voucher'
    }));

    const invoiceVouchers = invoices
      .filter((i) => i.status === 'Paid')
      .map((i) => ({
        id: `REC-${i.id}`,
        date: i.date,
        voucherType: 'Receipt',
        debitLedger: 'Cash in Hand',
        creditLedger: 'Membership Fees Income',
        amount: Number(i.amount) || 0,
        narration: `Membership invoice collected from ${i.memberName}`,
        source: 'Invoice'
      }));

    const purchaseVouchers = purchases
      .filter((p) => p.status === 'Received')
      .map((p) => ({
        id: `PAY-${p.id}`,
        date: p.date,
        voucherType: 'Payment',
        debitLedger: 'Inventory Purchases',
        creditLedger: 'HDFC Bank Current A/c',
        amount: Number(p.totalAmount) || 0,
        narration: `Stock purchase of ${p.itemName} from ${p.supplierName}`,
        source: 'Purchase'
      }));

    const saleVouchers = sales.map((s) => ({
      id: `REC-${s.id}`,
      date: s.date,
      voucherType: 'Receipt',
      debitLedger: s.paymentMode === 'Bank' ? 'HDFC Bank Current A/c' : 'Cash in Hand',
      creditLedger: 'Store Product Sales Income',
      amount: Number(s.totalAmount) || 0,
      narration: `POS sale of ${s.productName} to ${s.memberName}`,
      source: 'Sale'
    }));

    const combined = [...manualVouchers, ...invoiceVouchers, ...purchaseVouchers, ...saleVouchers];
    return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [vouchers, invoices, purchases, sales]);

  // Apply Global Date Range Filter
  const dayBookData = useMemo(() => {
    return rawDayBookData.filter((tx) => {
      if (startDate && tx.date < startDate) return false;
      if (endDate && tx.date > endDate) return false;
      return true;
    });
  }, [rawDayBookData, startDate, endDate]);

  // Cash Book (All transactions involving 'Cash in Hand')
  const cashBook = useMemo(() => {
    let runningBalance = ledgers.find((l) => l.name === 'Cash in Hand')?.openingBalance || 85400;
    const entries = [];

    const sorted = [...dayBookData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    sorted.forEach((tx) => {
      const isReceipt = tx.debitLedger === 'Cash in Hand';
      const isPayment = tx.creditLedger === 'Cash in Hand';

      if (isReceipt || isPayment) {
        const debit = isReceipt ? tx.amount : 0;
        const credit = isPayment ? tx.amount : 0;
        runningBalance += debit - credit;

        entries.push({
          ...tx,
          particulars: isReceipt ? `To ${tx.creditLedger}` : `By ${tx.debitLedger}`,
          debit,
          credit,
          balance: runningBalance
        });
      }
    });

    return entries.reverse();
  }, [dayBookData, ledgers]);

  // Bank Book (All transactions involving 'HDFC Bank Current A/c')
  const bankBook = useMemo(() => {
    let runningBalance = ledgers.find((l) => l.group === 'Bank Accounts')?.openingBalance || 560000;
    const entries = [];

    const sorted = [...dayBookData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    sorted.forEach((tx) => {
      const isDeposit = tx.debitLedger.includes('Bank');
      const isWithdrawal = tx.creditLedger.includes('Bank');

      if (isDeposit || isWithdrawal) {
        const deposit = isDeposit ? tx.amount : 0;
        const withdrawal = isWithdrawal ? tx.amount : 0;
        runningBalance += deposit - withdrawal;

        entries.push({
          ...tx,
          particulars: isDeposit ? `To ${tx.creditLedger}` : `By ${tx.debitLedger}`,
          debit: deposit,
          credit: withdrawal,
          balance: runningBalance
        });
      }
    });

    return entries.reverse();
  }, [dayBookData, ledgers]);

  // Trial Balance (Aggregated per Ledger)
  const trialBalance = useMemo(() => {
    const ledgerMap = {};

    ledgers.forEach((l) => {
      ledgerMap[l.name] = {
        id: l.id,
        name: l.name,
        group: l.group,
        debit: l.type === 'Debit' ? l.openingBalance : 0,
        credit: l.type === 'Credit' ? l.openingBalance : 0
      };
    });

    dayBookData.forEach((tx) => {
      if (!ledgerMap[tx.debitLedger]) {
        ledgerMap[tx.debitLedger] = { id: 'LED-GEN', name: tx.debitLedger, group: 'Direct Expense', debit: 0, credit: 0 };
      }
      if (!ledgerMap[tx.creditLedger]) {
        ledgerMap[tx.creditLedger] = { id: 'LED-GEN', name: tx.creditLedger, group: 'Direct Income', debit: 0, credit: 0 };
      }

      ledgerMap[tx.debitLedger].debit += tx.amount;
      ledgerMap[tx.creditLedger].credit += tx.amount;
    });

    const totalTrainerSalaries = trainers.reduce((sum, t) => sum + (Number(t.salary) || 0), 0);
    if (ledgerMap['Trainer Salaries Expense']) {
      ledgerMap['Trainer Salaries Expense'].debit += totalTrainerSalaries;
    }

    return Object.values(ledgerMap);
  }, [ledgers, dayBookData, trainers]);

  // Profit & Loss Statement
  const profitLoss = useMemo(() => {
    let directIncome = 0;
    let indirectIncome = 0;
    let directExpenses = 0;
    let indirectExpenses = 0;

    const incomeBreakdown = {};
    const expenseBreakdown = {};

    trialBalance.forEach((l) => {
      const net = l.credit - l.debit;
      if (l.group === 'Direct Income' || l.group === 'Indirect Income') {
        const val = Math.max(0, net);
        if (l.group === 'Direct Income') directIncome += val;
        else indirectIncome += val;
        incomeBreakdown[l.name] = (incomeBreakdown[l.name] || 0) + val;
      } else if (l.group === 'Direct Expense' || l.group === 'Indirect Expense') {
        const expVal = Math.max(0, l.debit - l.credit);
        if (l.group === 'Direct Expense') directExpenses += expVal;
        else indirectExpenses += expVal;
        expenseBreakdown[l.name] = (expenseBreakdown[l.name] || 0) + expVal;
      }
    });

    const totalRevenue = directIncome + indirectIncome;
    const totalExpenses = directExpenses + indirectExpenses;
    const netProfit = totalRevenue - totalExpenses;

    return { totalRevenue, totalExpenses, netProfit, incomeBreakdown, expenseBreakdown };
  }, [trialBalance]);

  // Balance Sheet (Assets, Liabilities, Capital)
  const balanceSheet = useMemo(() => {
    let totalAssets = 0;
    let totalLiabilities = 0;

    const assetsList = [];
    const liabilitiesList = [];

    trialBalance.forEach((l) => {
      if (['Fixed Assets', 'Current Assets', 'Bank Accounts', 'Cash-in-hand'].includes(l.group)) {
        const netAsset = l.debit - l.credit;
        if (netAsset > 0) {
          totalAssets += netAsset;
          assetsList.push({ name: l.name, group: l.group, amount: netAsset });
        }
      } else if (['Capital Account', 'Current Liabilities'].includes(l.group)) {
        const netLiab = l.credit - l.debit;
        if (netLiab > 0) {
          totalLiabilities += netLiab;
          liabilitiesList.push({ name: l.name, group: l.group, amount: netLiab });
        }
      }
    });

    if (profitLoss.netProfit > 0) {
      liabilitiesList.push({ name: 'Retained Net Earnings', group: 'Reserves & Surplus', amount: profitLoss.netProfit });
      totalLiabilities += profitLoss.netProfit;
    }

    return { totalAssets, totalLiabilities, assetsList, liabilitiesList };
  }, [trialBalance, profitLoss]);

  // Handlers for exporting currently active screen
  const handleDateChange = (start, end) => {
    setStartDate(start);
    setEndDate(end);
  };

  const handleExportCSV = () => {
    const periodTag = startDate ? `${startDate}_to_${endDate || 'today'}` : 'all_time';

    if (activeTab === 'day-book') {
      exportToCSV(
        `gym360-day-book-${periodTag}.csv`,
        ['Date', 'Voucher ID', 'Debit Ledger', 'Credit Ledger', 'Voucher Type', 'Amount (₹)', 'Narration'],
        dayBookData.map((d) => [d.date, d.id, d.debitLedger, d.creditLedger, d.voucherType, d.amount, d.narration])
      );
    } else if (activeTab === 'cash-book') {
      exportToCSV(
        `gym360-cash-book-${periodTag}.csv`,
        ['Date', 'Particulars', 'Voucher ID', 'Debit (Receipt)', 'Credit (Payment)', 'Running Balance (₹)'],
        cashBook.map((c) => [c.date, c.particulars, c.id, c.debit, c.credit, c.balance])
      );
    } else if (activeTab === 'bank-book') {
      exportToCSV(
        `gym360-bank-book-${periodTag}.csv`,
        ['Date', 'Particulars', 'Voucher ID', 'Debit (Deposit)', 'Credit (Withdrawal)', 'Running Balance (₹)'],
        bankBook.map((b) => [b.date, b.particulars, b.id, b.debit, b.credit, b.balance])
      );
    } else if (activeTab === 'trial-balance') {
      exportToCSV(
        `gym360-trial-balance-${periodTag}.csv`,
        ['Ledger Name', 'Group', 'Debit Balance (₹)', 'Credit Balance (₹)'],
        trialBalance.map((t) => [t.name, t.group, t.debit, t.credit])
      );
    } else if (activeTab === 'profit-loss') {
      const rows = [];
      Object.entries(profitLoss.incomeBreakdown).forEach(([k, v]) => rows.push(['Income', k, v]));
      Object.entries(profitLoss.expenseBreakdown).forEach(([k, v]) => rows.push(['Expense', k, v]));
      rows.push(['Result', 'Net Profit / (Loss)', profitLoss.netProfit]);
      exportToCSV(`gym360-profit-loss-${periodTag}.csv`, ['Category', 'Line Item', 'Amount (₹)'], rows);
    } else if (activeTab === 'balance-sheet') {
      const rows = [];
      balanceSheet.assetsList.forEach((a) => rows.push(['Asset', a.name, a.group, a.amount]));
      balanceSheet.liabilitiesList.forEach((l) => rows.push(['Liability/Capital', l.name, l.group, l.amount]));
      exportToCSV(`gym360-balance-sheet-${periodTag}.csv`, ['Side', 'Particulars', 'Group', 'Amount (₹)'], rows);
    } else {
      exportToCSV(
        `gym360-chart-of-accounts.csv`,
        ['Ledger ID', 'Ledger Name', 'Account Group', 'Opening Balance (₹)', 'Type'],
        ledgers.map((l) => [l.id, l.name, l.group, l.openingBalance, l.type])
      );
    }
  };

  const handleExportPDF = () => {
    const meta = {
      'Date Range Filter': startDate ? `${startDate} to ${endDate || 'Today'}` : 'All Recorded Cycles',
      'Audit Timestamp': new Date().toLocaleString()
    };

    if (activeTab === 'day-book') {
      exportToPDF(
        'Gym360 - Day Book (Chronological Journal)',
        ['Date', 'Voucher ID', 'Debit Ledger', 'Credit Ledger', 'Type', 'Amount (₹)'],
        dayBookData.map((d) => [d.date, d.id, d.debitLedger, d.creditLedger, d.voucherType, `₹${d.amount.toLocaleString()}`]),
        { ...meta, 'Total Transactions': dayBookData.length }
      );
    } else if (activeTab === 'cash-book') {
      exportToPDF(
        'Gym360 - Cash Book (Cash In Hand Ledger)',
        ['Date', 'Particulars', 'Ref ID', 'Debit (Receipt)', 'Credit (Payment)', 'Running Balance'],
        cashBook.map((c) => [c.date, c.particulars, c.id, c.debit > 0 ? `₹${c.debit.toLocaleString()}` : '-', c.credit > 0 ? `₹${c.credit.toLocaleString()}` : '-', `₹${c.balance.toLocaleString()}`]),
        { ...meta, 'Closing Cash Balance': `₹${cashBook[0]?.balance?.toLocaleString() || '85,400'}` }
      );
    } else if (activeTab === 'bank-book') {
      exportToPDF(
        'Gym360 - Bank Book (HDFC Operational Account)',
        ['Date', 'Particulars', 'Ref ID', 'Debit (Deposit)', 'Credit (Withdrawal)', 'Running Balance'],
        bankBook.map((b) => [b.date, b.particulars, b.id, b.debit > 0 ? `₹${b.debit.toLocaleString()}` : '-', b.credit > 0 ? `₹${b.credit.toLocaleString()}` : '-', `₹${b.balance.toLocaleString()}`]),
        { ...meta, 'Closing Bank Balance': `₹${bankBook[0]?.balance?.toLocaleString() || '5,60,000'}` }
      );
    } else if (activeTab === 'trial-balance') {
      exportToPDF(
        'Gym360 - Trial Balance Statement',
        ['Ledger Name', 'Group', 'Debit Balance (₹)', 'Credit Balance (₹)'],
        trialBalance.map((t) => [t.name, t.group, t.debit > 0 ? `₹${t.debit.toLocaleString()}` : '-', t.credit > 0 ? `₹${t.credit.toLocaleString()}` : '-']),
        { ...meta, 'Total Debit Equality': `₹${trialBalance.reduce((s, i) => s + i.debit, 0).toLocaleString()}` }
      );
    } else if (activeTab === 'profit-loss') {
      const rows = [];
      Object.entries(profitLoss.incomeBreakdown).forEach(([k, v]) => rows.push([k, 'Income', `₹${v.toLocaleString()}`]));
      Object.entries(profitLoss.expenseBreakdown).forEach(([k, v]) => rows.push([k, 'Expense', `₹${v.toLocaleString()}`]));
      rows.push(['NET PROFIT / SURPLUS', 'Net Profit Margin', `₹${profitLoss.netProfit.toLocaleString()}`]);
      exportToPDF('Gym360 - Profit & Loss Operating Statement', ['Particulars', 'Account Type', 'Amount (₹)'], rows, {
        ...meta,
        'Gross Operating Revenue': `₹${profitLoss.totalRevenue.toLocaleString()}`,
        'Net Operating Surplus': `₹${profitLoss.netProfit.toLocaleString()}`
      });
    } else if (activeTab === 'balance-sheet') {
      const rows = [];
      balanceSheet.assetsList.forEach((a) => rows.push([a.name, a.group, 'Asset', `₹${a.amount.toLocaleString()}`]));
      balanceSheet.liabilitiesList.forEach((l) => rows.push([l.name, l.group, 'Liability/Capital', `₹${l.amount.toLocaleString()}`]));
      exportToPDF('Gym360 - Balance Sheet Statement of Financial Position', ['Line Item', 'Group', 'Side', 'Amount (₹)'], rows, {
        ...meta,
        'Total Assets': `₹${balanceSheet.totalAssets.toLocaleString()}`,
        'Total Capital & Liabilities': `₹${balanceSheet.totalLiabilities.toLocaleString()}`
      });
    } else {
      exportToPDF(
        'Gym360 - Master Chart of Accounts',
        ['Ledger ID', 'Ledger Name', 'Group', 'Opening Balance (₹)', 'Type'],
        ledgers.map((l) => [l.id, l.name, l.group, `₹${l.openingBalance.toLocaleString()}`, l.type]),
        { ...meta, 'Total Active Ledgers': ledgers.length }
      );
    }
  };

  const handleCreateLedger = (e) => {
    e.preventDefault();
    const newL = {
      id: `LED-${Math.floor(110 + Math.random() * 890)}`,
      name: ledgerForm.name,
      group: ledgerForm.group,
      openingBalance: Number(ledgerForm.openingBalance) || 0,
      type: ledgerForm.type
    };
    setLedgers([...ledgers, newL]);
    setShowLedgerModal(false);
    setLedgerForm({ name: '', group: 'Direct Expense', openingBalance: 0, type: 'Debit' });
  };

  const handleCreateVoucher = (e) => {
    e.preventDefault();
    const newV = {
      id: `VOU-${Math.floor(1000 + Math.random() * 9000)}`,
      date: voucherForm.date,
      voucherType: voucherForm.voucherType,
      debitLedger: voucherForm.debitLedger,
      creditLedger: voucherForm.creditLedger,
      amount: Number(voucherForm.amount) || 0,
      description: voucherForm.narration,
      source: 'Voucher'
    };

    onAddVoucher?.(newV);
    setShowVoucherModal(false);
    setVoucherForm({
      voucherType: 'Receipt',
      date: new Date().toISOString().split('T')[0],
      debitLedger: 'Cash in Hand',
      creditLedger: 'Membership Fees Income',
      amount: 1000,
      narration: ''
    });
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <header className="flex flex-col lg:flex-row lg:justify-between lg:items-center space-y-4 lg:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-lime-600 font-black text-xl">🏛️</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Accounts & Double-Entry Ledger
            </h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Real-time financial posting from billing, sales, vendor purchases, Day Book, and Balance Sheet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowLedgerModal(true)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all border border-slate-200 cursor-pointer"
          >
            + Create Ledger
          </button>
          <button
            onClick={() => setShowVoucherModal(true)}
            className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 active:scale-98 cursor-pointer"
          >
            + Post Voucher
          </button>
        </div>
      </header>

      {/* Auto360-Style Distinct Soft-Colored KPI Accent Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
        {/* Cash in Hand - Teal / Cyan */}
        <div className="p-4 rounded-3xl border bg-teal-50 border-teal-200 text-teal-700 shadow-xs hover:shadow-md transition-all">
          <span className="text-[10px] font-black uppercase tracking-wider text-teal-700 block">Cash in Hand</span>
          <span className="text-lg md:text-xl font-black text-teal-950 font-mono mt-1 block">
            ₹{cashBook[0]?.balance?.toLocaleString() || '85,400'}
          </span>
          <span className="text-[10px] text-teal-600 font-bold block mt-0.5">Physical Safe</span>
        </div>

        {/* Bank Balance - Sky / Blue */}
        <div className="p-4 rounded-3xl border bg-sky-50 border-sky-200 text-sky-700 shadow-xs hover:shadow-md transition-all">
          <span className="text-[10px] font-black uppercase tracking-wider text-sky-700 block">HDFC Bank A/c</span>
          <span className="text-lg md:text-xl font-black text-sky-950 font-mono mt-1 block">
            ₹{bankBook[0]?.balance?.toLocaleString() || '5,60,000'}
          </span>
          <span className="text-[10px] text-sky-600 font-bold block mt-0.5">Direct Clearing</span>
        </div>

        {/* Member Dues - Amber / Yellow */}
        <div className="p-4 rounded-3xl border bg-amber-50 border-amber-200 text-amber-700 shadow-xs hover:shadow-md transition-all">
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 block">Member Dues</span>
          <span className="text-lg md:text-xl font-black text-amber-950 font-mono mt-1 block">₹1,45,000</span>
          <span className="text-[10px] text-amber-700 font-bold block mt-0.5">Receivables</span>
        </div>

        {/* Supplier Dues - Rose / Red */}
        <div className="p-4 rounded-3xl border bg-rose-50 border-rose-200 text-rose-700 shadow-xs hover:shadow-md transition-all">
          <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 block">Vendor Bills</span>
          <span className="text-lg md:text-xl font-black text-rose-950 font-mono mt-1 block">₹62,500</span>
          <span className="text-[10px] text-rose-700 font-bold block mt-0.5">Accounts Payable</span>
        </div>

        {/* Net Profit - Emerald Green */}
        <div className="p-4 rounded-3xl border bg-emerald-50 border-emerald-200 text-emerald-700 shadow-xs hover:shadow-md transition-all">
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 block">Period Net Profit</span>
          <span className="text-lg md:text-xl font-black text-emerald-950 font-mono mt-1 block">
            ₹{profitLoss.netProfit.toLocaleString()}
          </span>
          <span className="text-[10px] text-emerald-600 font-bold block mt-0.5">Operating Surplus</span>
        </div>

        {/* Active Ledgers - Purple / Violet */}
        <div className="p-4 rounded-3xl border bg-purple-50 border-purple-200 text-purple-700 shadow-xs hover:shadow-md transition-all">
          <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 block">Active Ledgers</span>
          <span className="text-lg md:text-xl font-black text-purple-950 font-mono mt-1 block">
            {ledgers.length} Ledgers
          </span>
          <span className="text-[10px] text-purple-600 font-bold block mt-0.5">Balanced Books</span>
        </div>
      </div>

      {/* Global Date Range Filter & Tabular Export Bar */}
      <DateRangeFilter
        startDate={startDate}
        endDate={endDate}
        onDateChange={handleDateChange}
        onExportCSV={handleExportCSV}
        onExportPDF={handleExportPDF}
        exportLabel={
          activeTab === 'day-book'
            ? 'Day Book'
            : activeTab === 'cash-book'
            ? 'Cash Book'
            : activeTab === 'bank-book'
            ? 'Bank Book'
            : activeTab === 'trial-balance'
            ? 'Trial Balance'
            : activeTab === 'profit-loss'
            ? 'P&L Statement'
            : activeTab === 'balance-sheet'
            ? 'Balance Sheet'
            : 'Statement'
        }
      />

      {/* 1. LEDGER CREATE TAB */}
      {activeTab === 'ledger-create' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs space-y-4">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Chart of Accounts & Master Ledgers</h3>
              <p className="text-xs text-slate-500 font-medium">Standard financial groups for double-entry bookkeeping</p>
            </div>
            <button
              onClick={() => setShowLedgerModal(true)}
              className="bg-lime-500 text-slate-950 px-4 py-2 rounded-xl text-xs font-black uppercase hover:bg-lime-400 shadow-xs cursor-pointer"
            >
              + Add Ledger
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Ledger ID</th>
                  <th className="px-6 py-4">Ledger Name</th>
                  <th className="px-6 py-4">Account Group</th>
                  <th className="px-6 py-4">Opening Balance</th>
                  <th className="px-6 py-4">Balance Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {ledgers.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-600">{l.id}</td>
                    <td className="px-6 py-4 font-black text-slate-900">{l.name}</td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {l.group}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-800">
                      ₹{l.openingBalance.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          l.type === 'Debit' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {l.type} (Dr/Cr)
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. VOUCHER ENTRY TAB */}
      {activeTab === 'voucher' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs space-y-4">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Voucher Journal Transactions</h3>
              <p className="text-xs text-slate-500 font-medium">Receipts, payments, and contra entries</p>
            </div>
            <button
              onClick={() => setShowVoucherModal(true)}
              className="bg-lime-500 text-slate-950 px-4 py-2 rounded-xl text-xs font-black uppercase hover:bg-lime-400 shadow-xs cursor-pointer"
            >
              + Create Voucher
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Voucher No</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Debit Ledger (Dr)</th>
                  <th className="px-6 py-4">Credit Ledger (Cr)</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Narration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {dayBookData.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-700">{v.id}</td>
                    <td className="px-6 py-4 text-slate-600">{v.date}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-[10px] font-black px-2.5 py-1 rounded-full ${
                          v.voucherType === 'Receipt'
                            ? 'bg-emerald-100 text-emerald-900'
                            : v.voucherType === 'Payment'
                            ? 'bg-red-100 text-red-900'
                            : 'bg-purple-100 text-purple-900'
                        }`}
                      >
                        {v.voucherType}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-blue-700">{v.debitLedger}</td>
                    <td className="px-6 py-4 font-bold text-emerald-700">{v.creditLedger}</td>
                    <td className="px-6 py-4 font-black text-slate-900">₹{v.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-500 max-w-xs truncate">{v.narration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. DAY BOOK TAB */}
      {activeTab === 'day-book' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs space-y-4">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Day Book (Consolidated Journal)</h3>
              <p className="text-xs text-slate-500 font-medium">All financial events sorted chronologically</p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-xl">
              {dayBookData.length} Entries Filtered
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Voucher No</th>
                  <th className="px-6 py-4">Particulars</th>
                  <th className="px-6 py-4">Vch Type</th>
                  <th className="px-6 py-4 text-right">Debit Amount (Dr)</th>
                  <th className="px-6 py-4 text-right">Credit Amount (Cr)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {dayBookData.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-600">{d.date}</td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-700">{d.id}</td>
                    <td className="px-6 py-4">
                      <p className="font-black text-slate-900">{d.debitLedger}</p>
                      <p className="text-[11px] text-slate-500">Cr: {d.creditLedger} • {d.narration}</p>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700">{d.voucherType}</td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-slate-900">₹{d.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-slate-900">₹{d.amount.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. CASH BOOK TAB */}
      {activeTab === 'cash-book' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs space-y-4">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Cash Book (Cash in Hand Ledger)</h3>
              <p className="text-xs text-slate-500 font-medium">Receipts, payments, and running cash balance</p>
            </div>
            <div className="bg-teal-50 border border-teal-200 px-4 py-2 rounded-2xl">
              <span className="text-[10px] uppercase font-black text-teal-800 block">Closing Cash Balance</span>
              <span className="text-lg font-black text-teal-950 font-mono">₹{cashBook[0]?.balance?.toLocaleString() || '85,400'}</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Particulars</th>
                  <th className="px-6 py-4">Voucher Ref</th>
                  <th className="px-6 py-4 text-right">Debit (Receipt)</th>
                  <th className="px-6 py-4 text-right">Credit (Payment)</th>
                  <th className="px-6 py-4 text-right">Running Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {cashBook.map((c, i) => (
                  <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-600">{c.date}</td>
                    <td className="px-6 py-4 font-black text-slate-900">{c.particulars}</td>
                    <td className="px-6 py-4 font-mono text-slate-500">{c.id}</td>
                    <td className="px-6 py-4 text-right font-black text-emerald-600">
                      {c.debit > 0 ? `₹${c.debit.toLocaleString()}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-right font-black text-red-600">
                      {c.credit > 0 ? `₹${c.credit.toLocaleString()}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-right font-black text-slate-900 bg-slate-50/50 font-mono">
                      ₹{c.balance.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. BANK BOOK TAB */}
      {activeTab === 'bank-book' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs space-y-4">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Bank Book (Operational Accounts)</h3>
              <p className="text-xs text-slate-500 font-medium">Deposits, withdrawals, and bank ledger reconciliation</p>
            </div>
            <div className="bg-sky-50 border border-sky-200 px-4 py-2 rounded-2xl">
              <span className="text-[10px] uppercase font-black text-sky-800 block">Closing Bank Balance</span>
              <span className="text-lg font-black text-sky-950 font-mono">₹{bankBook[0]?.balance?.toLocaleString() || '5,60,000'}</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Particulars</th>
                  <th className="px-6 py-4">Voucher Ref</th>
                  <th className="px-6 py-4 text-right">Debit (Deposit)</th>
                  <th className="px-6 py-4 text-right">Credit (Withdrawal)</th>
                  <th className="px-6 py-4 text-right">Running Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {bankBook.map((b, i) => (
                  <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-600">{b.date}</td>
                    <td className="px-6 py-4 font-black text-slate-900">{b.particulars}</td>
                    <td className="px-6 py-4 font-mono text-slate-500">{b.id}</td>
                    <td className="px-6 py-4 text-right font-black text-emerald-600">
                      {b.debit > 0 ? `₹${b.debit.toLocaleString()}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-right font-black text-red-600">
                      {b.credit > 0 ? `₹${b.credit.toLocaleString()}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-right font-black text-slate-900 bg-slate-50/50 font-mono">
                      ₹{b.balance.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. TRIAL BALANCE TAB */}
      {activeTab === 'trial-balance' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs space-y-4">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-black text-slate-900 tracking-tight">Trial Balance Verification</h3>
            <p className="text-xs text-slate-500 font-medium">Debit and Credit totals equality audit</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Ledger Name</th>
                  <th className="px-6 py-4">Group</th>
                  <th className="px-6 py-4 text-right">Debit Balance (₹)</th>
                  <th className="px-6 py-4 text-right">Credit Balance (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {trialBalance.map((t, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-black text-slate-900">{t.name}</td>
                    <td className="px-6 py-4 text-slate-600">{t.group}</td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-slate-900">
                      {t.debit > 0 ? `₹${t.debit.toLocaleString()}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-slate-900">
                      {t.credit > 0 ? `₹${t.credit.toLocaleString()}` : '-'}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-900 text-white font-black text-sm">
                  <td colSpan="2" className="px-6 py-4 uppercase tracking-wider">Total Verification</td>
                  <td className="px-6 py-4 text-right font-mono text-lime-400">
                    ₹{trialBalance.reduce((s, i) => s + i.debit, 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-lime-400">
                    ₹{trialBalance.reduce((s, i) => s + i.credit, 0).toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7. PROFIT & LOSS TAB */}
      {activeTab === 'profit-loss' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Revenue Box */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-emerald-900 uppercase">Operating Revenue & Incomes</h3>
              <span className="text-lg font-black text-emerald-600 font-mono">₹{profitLoss.totalRevenue.toLocaleString()}</span>
            </div>
            <div className="space-y-3">
              {Object.entries(profitLoss.incomeBreakdown).map(([name, amount], i) => (
                <div key={i} className="flex justify-between items-center text-xs py-1.5 border-b border-slate-50">
                  <span className="font-bold text-slate-700">{name}</span>
                  <span className="font-black text-slate-900 font-mono">₹{amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Expenses Box */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-red-900 uppercase">Direct & Overhead Expenses</h3>
              <span className="text-lg font-black text-red-600 font-mono">₹{profitLoss.totalExpenses.toLocaleString()}</span>
            </div>
            <div className="space-y-3">
              {Object.entries(profitLoss.expenseBreakdown).map(([name, amount], i) => (
                <div key={i} className="flex justify-between items-center text-xs py-1.5 border-b border-slate-50">
                  <span className="font-bold text-slate-700">{name}</span>
                  <span className="font-black text-slate-900 font-mono">₹{amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Net Profit Banner */}
          <div className="md:col-span-2 bg-slate-900 text-white p-6 rounded-3xl shadow-md flex flex-col sm:flex-row justify-between items-center gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-slate-400">Net Profit / (Loss)</p>
              <h4 className="text-2xl font-black text-lime-400 mt-1 font-mono">₹{profitLoss.netProfit.toLocaleString()}</h4>
            </div>
            <span className="text-xs font-bold bg-white/10 px-4 py-2 rounded-xl text-slate-200">
              Operating Margin: {profitLoss.totalRevenue > 0 ? ((profitLoss.netProfit / profitLoss.totalRevenue) * 100).toFixed(1) : 0}%
            </span>
          </div>
        </div>
      )}

      {/* 8. BALANCE SHEET TAB */}
      {activeTab === 'balance-sheet' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Liabilities & Equity */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 uppercase">Liabilities & Capital</h3>
              <span className="text-lg font-black text-slate-900 font-mono">₹{balanceSheet.totalLiabilities.toLocaleString()}</span>
            </div>
            <div className="space-y-3">
              {balanceSheet.liabilitiesList.map((item, i) => (
                <div key={i} className="flex justify-between items-center text-xs py-1.5 border-b border-slate-50">
                  <div>
                    <span className="font-bold text-slate-800 block">{item.name}</span>
                    <span className="text-[10px] text-slate-400">{item.group}</span>
                  </div>
                  <span className="font-black text-slate-900 font-mono">₹{item.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Assets */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 uppercase">Assets</h3>
              <span className="text-lg font-black text-slate-900 font-mono">₹{balanceSheet.totalAssets.toLocaleString()}</span>
            </div>
            <div className="space-y-3">
              {balanceSheet.assetsList.map((item, i) => (
                <div key={i} className="flex justify-between items-center text-xs py-1.5 border-b border-slate-50">
                  <div>
                    <span className="font-bold text-slate-800 block">{item.name}</span>
                    <span className="text-[10px] text-slate-400">{item.group}</span>
                  </div>
                  <span className="font-black text-slate-900 font-mono">₹{item.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Create Ledger */}
      {showLedgerModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">Create New Ledger Master</h3>
              <button onClick={() => setShowLedgerModal(false)} className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleCreateLedger} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Ledger Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Electricity Expense"
                  value={ledgerForm.name}
                  onChange={(e) => setLedgerForm({ ...ledgerForm, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Group</label>
                <select
                  value={ledgerForm.group}
                  onChange={(e) => setLedgerForm({ ...ledgerForm, group: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="Direct Income">Direct Income</option>
                  <option value="Indirect Income">Indirect Income</option>
                  <option value="Direct Expense">Direct Expense</option>
                  <option value="Indirect Expense">Indirect Expense</option>
                  <option value="Fixed Assets">Fixed Assets</option>
                  <option value="Current Assets">Current Assets</option>
                  <option value="Bank Accounts">Bank Accounts</option>
                  <option value="Cash-in-hand">Cash-in-hand</option>
                  <option value="Current Liabilities">Current Liabilities</option>
                  <option value="Capital Account">Capital Account</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Opening Balance (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={ledgerForm.openingBalance}
                    onChange={(e) => setLedgerForm({ ...ledgerForm, openingBalance: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Balance Type</label>
                  <select
                    value={ledgerForm.type}
                    onChange={(e) => setLedgerForm({ ...ledgerForm, type: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  >
                    <option value="Debit">Debit (Dr)</option>
                    <option value="Credit">Credit (Cr)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowLedgerModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-lime-500 text-slate-950 font-black rounded-xl text-xs uppercase hover:bg-lime-400 cursor-pointer"
                >
                  Save Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Create Voucher */}
      {showVoucherModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">Post Double-Entry Voucher</h3>
              <button onClick={() => setShowVoucherModal(false)} className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleCreateVoucher} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Voucher Type</label>
                  <select
                    value={voucherForm.voucherType}
                    onChange={(e) => setVoucherForm({ ...voucherForm, voucherType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  >
                    <option value="Receipt">Receipt (Cr to Dr)</option>
                    <option value="Payment">Payment (Dr to Cr)</option>
                    <option value="Contra">Contra (Cash & Bank Transfer)</option>
                    <option value="Journal">Journal Adjustment</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Date</label>
                  <input
                    type="date"
                    value={voucherForm.date}
                    onChange={(e) => setVoucherForm({ ...voucherForm, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-blue-700 uppercase">Debit Ledger (Account Dr)</label>
                <select
                  value={voucherForm.debitLedger}
                  onChange={(e) => setVoucherForm({ ...voucherForm, debitLedger: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                >
                  {ledgers.map((l) => (
                    <option key={l.id} value={l.name}>
                      {l.name} ({l.group})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-emerald-700 uppercase">Credit Ledger (Account Cr)</label>
                <select
                  value={voucherForm.creditLedger}
                  onChange={(e) => setVoucherForm({ ...voucherForm, creditLedger: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                >
                  {ledgers.map((l) => (
                    <option key={l.id} value={l.name}>
                      {l.name} ({l.group})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={voucherForm.amount}
                  onChange={(e) => setVoucherForm({ ...voucherForm, amount: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Narration</label>
                <input
                  type="text"
                  placeholder="e.g. Monthly maintenance payment"
                  value={voucherForm.narration}
                  onChange={(e) => setVoucherForm({ ...voucherForm, narration: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowVoucherModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-lime-500 text-slate-950 font-black rounded-xl text-xs uppercase hover:bg-lime-400 cursor-pointer"
                >
                  Save & Post Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountManagement;
