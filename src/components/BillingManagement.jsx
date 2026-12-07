import React, { useState } from 'react';

const BillingManagement = ({ invoices = [], members = [], onAdd, onUpdate, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [formData, setFormData] = useState({
    memberId: '',
    memberName: '',
    packageDetails: 'Annual Elite Pro',
    amount: 0,
    paidAmount: 0,
    dueAmount: 0,
    paymentMode: 'UPI',
    status: 'Paid',
    items: ['Gym Membership Fee']
  });

  // Gym Profile config from localStorage fallback
  const gymProfile = (() => {
    try {
      const saved = localStorage.getItem('gym360_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })() || {
    gymName: 'Gym360 Fitness & Performance',
    tagline: 'Elite Athletic Conditioning & Wellness Center',
    gstNumber: '33AAAAA0000A1Z5',
    address: 'Plot 42, Metro Boulevard, Tech Corridor, Chennai, TN 600096',
    contactPhone: '+91 98765 43210',
    contactEmail: 'billing@gym360.fitness'
  };

  const handleOpenAdd = () => {
    const firstMem = members[0];
    setFormData({
      memberId: firstMem?.id || '',
      memberName: firstMem?.fullName || '',
      packageDetails: firstMem?.membershipType || 'Annual Elite Pro',
      amount: firstMem?.joiningFee || 5500,
      paidAmount: firstMem?.joiningFee || 5500,
      dueAmount: 0,
      paymentMode: 'UPI',
      status: 'Paid',
      items: [firstMem?.membershipType || 'Gym Membership Fee']
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const total = Number(formData.amount) || 0;
    const paid = Number(formData.paidAmount) || 0;
    const due = Math.max(0, total - paid);

    const newInvoice = {
      ...formData,
      id: `INV-2026-${Math.floor(100 + Math.random() * 900)}`,
      receiptNo: `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      amount: total,
      paidAmount: paid,
      dueAmount: due,
      status: due === 0 ? 'Paid' : paid > 0 ? 'Partially Paid' : 'Pending',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    onAdd(newInvoice);
    setIsModalOpen(false);

    // Instantly pop up official Payment Receipt Voucher
    setSelectedReceipt(newInvoice);
    setShowReceiptModal(true);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleDownloadReceipt = (rcp) => {
    if (!rcp) return;
    const content = `
OFFICIAL PAYMENT RECEIPT VOUCHER
${gymProfile.gymName}
GSTIN: ${gymProfile.gstNumber}
--------------------------------------------------
Receipt No: ${rcp.receiptNo || 'REC-' + rcp.id}
Invoice Ref: ${rcp.id}
Date: ${rcp.date} ${rcp.time || ''}

Member ID: ${rcp.memberId}
Member Name: ${rcp.memberName}
Package Plan: ${rcp.packageDetails || (rcp.items && rcp.items[0]) || 'Gym Membership'}

Total Package Fee: Rs.${Number(rcp.amount).toFixed(2)}
Amount Received: Rs.${Number(rcp.paidAmount).toFixed(2)}
Balance Due: Rs.${Number(rcp.dueAmount).toFixed(2)}
Payment Mode: ${rcp.paymentMode || 'UPI'}
Status: ${rcp.dueAmount === 0 ? 'PAID IN FULL' : 'PARTIALLY PAID'}
--------------------------------------------------
Thank you for your payment!
${gymProfile.gymName} Management
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Receipt-${rcp.receiptNo || rcp.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredInvoices = invoices.filter(
    (i) =>
      (i.memberName && i.memberName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (i.id && i.id.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (i.paymentMode && i.paymentMode.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalCollected = invoices.reduce((s, i) => s + (Number(i.paidAmount) || (i.status === 'Paid' ? Number(i.amount) : 0)), 0);
  const totalPending = invoices.reduce((s, i) => s + (Number(i.dueAmount) || (i.status === 'Pending' ? Number(i.amount) : 0)), 0);

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xl">💳</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Billing & Member Invoices</h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Generate invoices, collect membership fees via UPI/Bank Card/Cash, and manage dues.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-xl font-black text-sm hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 flex items-center space-x-2 active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          <span>Create Invoice</span>
        </button>
      </header>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Collected</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">₹{totalCollected.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Pending Receivables</p>
          <p className="text-2xl font-black text-red-600 mt-1">₹{totalPending.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Invoices</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{invoices.length} Records</p>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative w-full">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="text"
          placeholder="Search invoices by ID, Member name, or payment mode..."
          className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-lime-500/40 text-sm shadow-xs"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[750px]">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/70">
                <th className="px-6 py-4">Invoice ID</th>
                <th className="px-6 py-4">Member</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Mode</th>
                <th className="px-6 py-4">Total Bill</th>
                <th className="px-6 py-4">Paid</th>
                <th className="px-6 py-4">Due</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.map((inv) => {
                const total = Number(inv.amount) || 0;
                const paid = Number(inv.paidAmount) !== undefined ? Number(inv.paidAmount) : inv.status === 'Paid' ? total : 0;
                const due = Number(inv.dueAmount) !== undefined ? Number(inv.dueAmount) : Math.max(0, total - paid);

                return (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-700">{inv.id}</td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 text-sm">{inv.memberName}</p>
                      <p className="text-[11px] text-slate-500">{inv.memberId}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600">{inv.date}</td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-100 text-slate-700 uppercase">
                        {inv.paymentMode || 'UPI'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-black text-slate-900 text-sm font-mono">₹{total.toLocaleString()}</td>
                    <td className="px-6 py-4 font-bold text-emerald-700 text-sm font-mono">₹{paid.toLocaleString()}</td>
                    <td className="px-6 py-4 font-bold text-red-600 text-sm font-mono">₹{due.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                          due === 0
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : paid > 0
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        {due === 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right flex items-center justify-end space-x-2">
                      <button
                        onClick={() => {
                          setSelectedReceipt(inv);
                          setShowReceiptModal(true);
                        }}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-lime-500 hover:text-slate-950 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center space-x-1"
                        title="View Official Receipt Voucher"
                      >
                        <span>🧾</span>
                        <span>Receipt</span>
                      </button>
                      <button
                        onClick={() => onDelete(inv.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Delete Invoice"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-slate-400 font-bold text-xs uppercase tracking-wider">
                    No billing invoices recorded
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Create Member Invoice</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Select Member</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none"
                  value={formData.memberId}
                  onChange={(e) => {
                    const m = members.find((mem) => mem.id === e.target.value);
                    setFormData({
                      ...formData,
                      memberId: e.target.value,
                      memberName: m ? m.fullName : '',
                      amount: m?.joiningFee || 5500,
                      paidAmount: m?.paidAmount !== undefined ? m.paidAmount : m?.joiningFee || 5500
                    });
                  }}
                >
                  <option value="">Select Member...</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.id}) - {m.membershipType}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Total Amount (₹)</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Amount Paid (₹)</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold text-emerald-700"
                    value={formData.paidAmount}
                    onChange={(e) => setFormData({ ...formData, paidAmount: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Payment Mode</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none"
                    value={formData.paymentMode}
                    onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                  >
                    <option value="UPI">UPI</option>
                    <option value="Bank Card">Bank Card</option>
                    <option value="Cash">Cash</option>
                    <option value="Net Banking">Net Banking</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Status</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-sm hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-sm hover:bg-lime-400 shadow-md shadow-lime-500/25"
                >
                  Generate Invoice & Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Payment Receipt Voucher Modal */}
      {showReceiptModal && selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white border border-slate-300 w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl my-auto animate-in zoom-in-95 duration-200">
            {/* Modal Actions Bar (Header) */}
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center print:hidden">
              <div className="flex items-center space-x-2">
                <span className="text-lime-400 font-black">🧾</span>
                <span className="text-xs font-black uppercase tracking-wider">Official Payment Receipt Voucher</span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePrintReceipt}
                  className="bg-lime-500 text-slate-950 px-3.5 py-1.5 rounded-xl text-xs font-black uppercase hover:bg-lime-400 transition-all flex items-center space-x-1.5 cursor-pointer shadow-xs"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
                  <span>Print Receipt</span>
                </button>
                <button
                  onClick={() => handleDownloadReceipt(selectedReceipt)}
                  className="bg-slate-800 text-slate-200 px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-slate-700 transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  <span>Download Voucher</span>
                </button>
                <button
                  onClick={() => setShowReceiptModal(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all ml-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
              </div>
            </div>

            {/* Receipt Body */}
            <div className="p-6 md:p-8 bg-white space-y-6 text-slate-900 font-sans print:p-0">
              {/* Gym Header */}
              <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xl font-black bg-slate-950 text-white px-2 py-0.5 rounded-md">GYM360</span>
                    <h2 className="text-lg font-black tracking-tight">{gymProfile.gymName}</h2>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-1">{gymProfile.address}</p>
                  <p className="text-[11px] text-slate-500">GSTIN: {gymProfile.gstNumber} • Ph: {gymProfile.contactPhone}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                    Official Fee Voucher
                  </span>
                  <h3 className="text-base font-black text-slate-900 uppercase mt-1">Payment Receipt</h3>
                  <p className="text-xs font-mono font-bold text-slate-700 mt-0.5">
                    {selectedReceipt.receiptNo || 'REC-' + selectedReceipt.id}
                  </p>
                </div>
              </div>

              {/* Member & Receipt Metadata */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Member Details</span>
                  <p className="font-black text-slate-900 text-sm">{selectedReceipt.memberName}</p>
                  <p className="font-mono text-slate-600 font-bold">Member ID: {selectedReceipt.memberId}</p>
                  <p className="text-slate-600">Plan: <span className="font-bold text-slate-800">{selectedReceipt.packageDetails || (selectedReceipt.items && selectedReceipt.items[0]) || 'Gym Membership'}</span></p>
                </div>
                <div className="space-y-1 text-right">
                  <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Transaction Info</span>
                  <p className="font-mono text-slate-700">Ref Invoice: <span className="font-bold text-slate-900">{selectedReceipt.id}</span></p>
                  <p className="text-slate-600">Date: {selectedReceipt.date} {selectedReceipt.time || ''}</p>
                  <p className="text-slate-600">Mode: <span className="font-bold text-slate-900">{selectedReceipt.paymentMode || 'UPI'}</span></p>
                </div>
              </div>

              {/* Financial Breakdown Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/80 text-slate-600 text-[10px] font-black uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4">Fee Description / Package</th>
                      <th className="py-2.5 px-4 text-right">Total Billed</th>
                      <th className="py-2.5 px-4 text-right">Paid Amount</th>
                      <th className="py-2.5 px-4 text-right">Balance Due</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {selectedReceipt.packageDetails || (selectedReceipt.items && selectedReceipt.items[0]) || 'Gym Membership Fee'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-800">
                        ₹{Number(selectedReceipt.amount).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-black text-emerald-700">
                        ₹{Number(selectedReceipt.paidAmount || (selectedReceipt.status === 'Paid' ? selectedReceipt.amount : 0)).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-red-600">
                        ₹{Number(selectedReceipt.dueAmount || 0).toLocaleString()}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Amount In Words & Verified Stamp */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Payment Status:</span>
                  <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-black">
                    <span>✓</span>
                    <span>{Number(selectedReceipt.dueAmount) === 0 ? 'CLEARED / FULL PAYMENT RECEIVED' : 'PARTIAL PAYMENT RECEIVED'}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Mode of Collection: {selectedReceipt.paymentMode || 'UPI / Online'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Received Amount</span>
                  <span className="text-2xl font-black text-emerald-700 font-mono">
                    ₹{Number(selectedReceipt.paidAmount || (selectedReceipt.status === 'Paid' ? selectedReceipt.amount : 0)).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Signatory Footer */}
              <div className="pt-4 border-t border-slate-200 flex justify-between items-end text-xs text-slate-400">
                <div>
                  <p className="font-mono text-[10px]">Computer-generated receipt voucher.</p>
                  <p className="text-[10px] mt-0.5">Retain this receipt for tax, corporate claim, or membership transfer.</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-700">{gymProfile.gymName}</p>
                  <div className="h-8"></div>
                  <p className="border-t border-slate-300 pt-0.5 text-[10px] font-bold uppercase text-slate-500">
                    Accounts Cashier
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingManagement;
