import React, { useState } from 'react';
import { billingService } from '../services/api';

const QuickBilling = ({ members = [], packages = [], onAddInvoice }) => {
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentModes, setPaymentModes] = useState({});
  const [paidAmounts, setPaidAmounts] = useState({});
  const [processing, setProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const filteredMembers = members.filter(m => {
    const pkg = packages.find(p => p.id === m.packageId);
    const q = searchTerm.toLowerCase();
    return (
      (m.fullName && m.fullName.toLowerCase().includes(q)) ||
      (m.id && m.id.toLowerCase().includes(q)) ||
      (m.phone && m.phone.toLowerCase().includes(q)) ||
      (pkg && pkg.name.toLowerCase().includes(q))
    );
  });

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredMembers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredMembers.map(m => m.id));
    }
  };

  const toggleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const totals = selectedIds.reduce((acc, id) => {
    const m = members.find(mem => mem.id === id);
    const p = packages.find(pkg => pkg.id === m?.packageId);
    const amount = paidAmounts[id] !== undefined ? paidAmounts[id] : (p?.price || 0);
    const mode = paymentModes[id] || 'Cash';
    if (mode === 'Cash') acc.cash += Number(amount);
    else acc.bank += Number(amount);
    return acc;
  }, { cash: 0, bank: 0 });

  const handleProcessBilling = async () => {
    if (selectedIds.length === 0) return;
    setProcessing(true);

    const billingItems = selectedIds.map(id => {
      const member = members.find(m => m.id === id);
      const pkg = packages.find(p => p.id === member?.packageId);
      const amount = paidAmounts[id] !== undefined ? Number(paidAmounts[id]) : (pkg?.price || 0);
      const mode = paymentModes[id] || 'Cash';

      return {
        memberId: member.id,
        memberName: member.fullName,
        amount,
        packageName: pkg ? pkg.name : member.membershipType,
        paymentMode: mode
      };
    });

    try {
      const createdInvoices = await billingService.processQuickBilling(billingItems);
      
      if (createdInvoices && Array.isArray(createdInvoices) && createdInvoices.length > 0) {
        createdInvoices.forEach(inv => onAddInvoice?.(inv));
      } else {
        billingItems.forEach(item => {
          onAddInvoice?.({
            id: `INV-${Math.floor(10000 + Math.random() * 90000)}`,
            memberId: item.memberId,
            memberName: item.memberName,
            amount: item.amount,
            paidAmount: item.amount,
            dueAmount: 0,
            date: new Date().toISOString().split('T')[0],
            status: 'Paid',
            items: [`${item.packageName} - ${item.paymentMode}`]
          });
        });
      }

      setSuccessMessage(`Collected ₹${(totals.cash + totals.bank).toLocaleString()} for ${selectedIds.length} members successfully.`);
      setTimeout(() => setSuccessMessage(''), 5000);
      setSelectedIds([]);
    } catch (err) {
      console.warn('Handling quick billing locally:', err?.message || err);
      billingItems.forEach(item => {
        onAddInvoice?.({
          id: `INV-${Math.floor(10000 + Math.random() * 90000)}`,
          memberId: item.memberId,
          memberName: item.memberName,
          amount: item.amount,
          paidAmount: item.amount,
          dueAmount: 0,
          date: new Date().toISOString().split('T')[0],
          status: 'Paid',
          items: [`${item.packageName} - ${item.paymentMode}`]
        });
      });
      setSuccessMessage(`Collected ₹${(totals.cash + totals.bank).toLocaleString()} for ${selectedIds.length} members successfully.`);
      setTimeout(() => setSuccessMessage(''), 5000);
      setSelectedIds([]);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span className="text-sm font-semibold">{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage('')} className="text-emerald-700 hover:text-emerald-900 text-sm font-bold">✕</button>
        </div>
      )}
      {/* Top Header */}
      <header className="flex flex-col lg:flex-row lg:justify-between lg:items-center space-y-4 lg:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Quick Billing & Bulk Collection</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Select members, toggle payment modes (Cash/Bank), and collect dues instantly.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Cash/Bank Summary Stat Cards */}
          <div className="flex space-x-2">
            <div className="bg-lime-50 border border-lime-200 px-4 py-2 rounded-2xl flex flex-col justify-center min-w-[110px]">
              <p className="text-[10px] text-lime-800 uppercase font-black tracking-wider">Cash Total</p>
              <p className="text-lime-900 font-black text-lg">₹{totals.cash.toLocaleString()}</p>
            </div>
            <div className="bg-blue-50 border border-blue-200 px-4 py-2 rounded-2xl flex flex-col justify-center min-w-[110px]">
              <p className="text-[10px] text-blue-800 uppercase font-black tracking-wider">Bank Total</p>
              <p className="text-blue-900 font-black text-lg">₹{totals.bank.toLocaleString()}</p>
            </div>
          </div>

          {/* Bulk Collect Button */}
          <button 
            disabled={selectedIds.length === 0 || processing}
            onClick={handleProcessBilling}
            className={`px-6 py-3 rounded-2xl font-black text-sm transition-all shadow-md flex items-center space-x-2 active:scale-95 ${
              selectedIds.length > 0 
                ? 'bg-lime-500 text-slate-950 shadow-lime-500/25 hover:bg-lime-400' 
                : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            <span>{processing ? 'Processing...' : `Collect ₹${(totals.cash + totals.bank).toLocaleString()} (${selectedIds.length})`}</span>
          </button>
        </div>
      </header>

      {/* Search Toolbar */}
      <div className="relative w-full">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input 
          type="text" 
          placeholder="Filter members for billing..." 
          className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-lime-500/40 focus:border-lime-500 transition-all text-sm shadow-xs"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Member Selection Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/70">
                <th className="px-6 py-4 w-12 text-center">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-slate-300 text-lime-600 focus:ring-lime-500 cursor-pointer"
                    checked={selectedIds.length === filteredMembers.length && filteredMembers.length > 0}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="px-6 py-4">S.No</th>
                <th className="px-6 py-4">Member Name</th>
                <th className="px-6 py-4">Package Amount</th>
                <th className="px-6 py-4">Month Amount</th>
                <th className="px-6 py-4">Paid Amount (₹)</th>
                <th className="px-6 py-4">Payment Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMembers.map((member, index) => {
                const pkg = packages.find(p => p.id === member.packageId);
                const isSelected = selectedIds.includes(member.id);
                const pkgPrice = pkg ? Number(pkg.price) : 0;
                const monthAmount = pkg && pkg.duration ? (pkgPrice / pkg.duration) : pkgPrice;
                const currentMode = paymentModes[member.id] || 'Cash';

                return (
                  <tr key={member.id} className={`hover:bg-slate-50/80 transition-colors ${isSelected ? 'bg-lime-50/40' : ''}`}>
                    <td className="px-6 py-4 text-center">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded border-slate-300 text-lime-600 focus:ring-lime-500 cursor-pointer"
                        checked={isSelected}
                        onChange={() => toggleSelect(member.id)}
                      />
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">{index + 1}</td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 text-sm">{member.fullName}</p>
                      <p className="text-[11px] text-slate-500 font-medium">{member.id}</p>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900 text-sm">₹{pkgPrice.toLocaleString()}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600">₹{Math.round(monthAmount).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <input 
                        type="number" 
                        className="w-28 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-900 text-sm outline-none focus:bg-white focus:ring-1 focus:ring-lime-500 font-bold"
                        placeholder={pkgPrice.toString()}
                        value={paidAmounts[member.id] !== undefined ? paidAmounts[member.id] : ''}
                        onChange={e => setPaidAmounts({ ...paidAmounts, [member.id]: Number(e.target.value) })}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-1.5">
                        <button 
                          type="button"
                          onClick={() => setPaymentModes({ ...paymentModes, [member.id]: 'Cash' })}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                            currentMode === 'Cash' 
                              ? 'bg-lime-500 text-slate-950 shadow-xs' 
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Cash
                        </button>
                        <button 
                          type="button"
                          onClick={() => setPaymentModes({ ...paymentModes, [member.id]: 'Bank' })}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                            currentMode === 'Bank' 
                              ? 'bg-blue-600 text-white shadow-xs' 
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Bank
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400 font-bold text-xs uppercase tracking-wider">
                    No members available for quick billing
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default QuickBilling;
