import React, { useState } from 'react';

const ProductBilling = ({ sales = [], members = [], inventory = [], onAdd, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [formData, setFormData] = useState({
    memberId: '',
    memberName: 'Walk-in Customer',
    productId: '',
    productName: '',
    quantity: 1,
    unitPrice: 0,
    paymentMode: 'UPI'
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
    const defaultProduct = inventory[0];
    setFormData({
      memberId: '',
      memberName: 'Walk-in Customer',
      productId: defaultProduct?.id || '',
      productName: defaultProduct?.name || '',
      quantity: 1,
      unitPrice: defaultProduct?.price || 0,
      paymentMode: 'UPI'
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = Number(formData.quantity) || 1;
    const price = Number(formData.unitPrice) || 0;
    const total = qty * price;
    const taxable = Math.round((total / 1.18) * 100) / 100;
    const cgst = Math.round(((total - taxable) / 2) * 100) / 100;
    const sgst = Math.round(((total - taxable) / 2) * 100) / 100;

    const newSale = {
      ...formData,
      id: `POS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      quantity: qty,
      unitPrice: price,
      totalAmount: total,
      taxableAmount: taxable,
      cgst,
      sgst,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      hsnCode: formData.productName.toLowerCase().includes('supp') || formData.productName.toLowerCase().includes('protein') || formData.productName.toLowerCase().includes('creatine') ? '2106' : '9506'
    };

    onAdd(newSale);
    setIsModalOpen(false);

    // Automatically open realistic Tax Invoice modal
    setSelectedInvoice(newSale);
    setShowInvoiceModal(true);
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleDownloadPDF = (inv) => {
    if (!inv) return;
    const content = `
TAX INVOICE - ${gymProfile.gymName}
GSTIN: ${gymProfile.gstNumber}
Invoice No: ${inv.id}
Date: ${inv.date} ${inv.time || ''}
Billed To: ${inv.memberName} (${inv.memberId || 'Walk-in'})
Payment Mode: ${inv.paymentMode || 'UPI'}
--------------------------------------------------
Item: ${inv.productName}
HSN/SAC: ${inv.hsnCode || '2106'}
Qty: ${inv.quantity} x Rs.${Number(inv.unitPrice).toFixed(2)}
Taxable Value: Rs.${Number(inv.taxableAmount || (inv.totalAmount / 1.18)).toFixed(2)}
CGST (9%): Rs.${Number(inv.cgst || ((inv.totalAmount - (inv.totalAmount / 1.18)) / 2)).toFixed(2)}
SGST (9%): Rs.${Number(inv.sgst || ((inv.totalAmount - (inv.totalAmount / 1.18)) / 2)).toFixed(2)}
--------------------------------------------------
GRAND TOTAL: Rs.${Number(inv.totalAmount).toFixed(2)}
Payment Status: PAID
Thank you for your business!
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Tax-Invoice-${inv.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalProductRevenue = sales.reduce((sum, s) => sum + (Number(s.totalAmount) || 0), 0);

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xl">🧾</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Point of Sale (POS) & Retail Billing</h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">Retail POS for supplements, merchandise, gym gear, and automated GST Tax Invoices.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-xl font-black text-sm hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 flex items-center space-x-2 active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          <span>Generate Sale Bill</span>
        </button>
      </header>

      {/* POS Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Product Revenue</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">₹{totalProductRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Sales Receipts</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{sales.length} Invoices Generated</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[750px]">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/70">
                <th className="px-6 py-4">Invoice / Receipt ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Product Name</th>
                <th className="px-6 py-4">Qty</th>
                <th className="px-6 py-4">Unit Price</th>
                <th className="px-6 py-4">Total Amount</th>
                <th className="px-6 py-4">Tax Invoice</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-mono text-xs font-bold text-slate-700">{s.id}</td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-bold text-slate-900">{s.memberName}</p>
                    {s.memberId && <p className="text-[10px] text-slate-400 font-mono">{s.memberId}</p>}
                  </td>
                  <td className="px-6 py-4 text-xs font-semibold text-slate-800">{s.productName}</td>
                  <td className="px-6 py-4 text-xs font-bold text-slate-800">{s.quantity}</td>
                  <td className="px-6 py-4 text-xs text-slate-600">₹{Number(s.unitPrice).toLocaleString()}</td>
                  <td className="px-6 py-4 font-black text-slate-900 text-sm">₹{Number(s.totalAmount).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        setSelectedInvoice(s);
                        setShowInvoiceModal(true);
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-lime-500 hover:text-slate-950 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center space-x-1"
                    >
                      <span>📄 View Invoice</span>
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => onDelete(s.id)} className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50" title="Delete Sale">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                    </button>
                  </td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-slate-400 font-bold text-xs uppercase tracking-wider">
                    No product retail transactions logged
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Sale Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Generate Sale Bill</h3>
                <p className="text-xs text-slate-500 font-medium">Issue GST retail sale invoice to member or walk-in customer</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Customer / Member</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none"
                  value={formData.memberId}
                  onChange={e => {
                    const m = members.find(mem => mem.id === e.target.value);
                    setFormData({ ...formData, memberId: e.target.value, memberName: m ? m.fullName : 'Walk-in Customer' });
                  }}
                >
                  <option value="">Walk-in Customer</option>
                  {members.map(m => <option key={m.id} value={m.id}>{m.fullName} ({m.id})</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Select Product *</label>
                <select 
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none"
                  value={formData.productId}
                  onChange={e => {
                    const prod = inventory.find(p => p.id === e.target.value);
                    setFormData({ 
                      ...formData, 
                      productId: e.target.value, 
                      productName: prod ? prod.name : '',
                      unitPrice: prod ? prod.price : 0
                    });
                  }}
                >
                  <option value="">Select Inventory Item...</option>
                  {inventory.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock} • ₹{p.price})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Quantity</label>
                  <input type="number" min="1" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold" value={formData.quantity} onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Unit Price (₹)</label>
                  <input type="number" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold" value={formData.unitPrice} onChange={e => setFormData({...formData, unitPrice: Number(e.target.value)})} />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Payment Mode</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold"
                  value={formData.paymentMode}
                  onChange={e => setFormData({ ...formData, paymentMode: e.target.value })}
                >
                  <option value="UPI">UPI (Instant QR / PhonePe / GPay)</option>
                  <option value="Credit / Debit Card">Credit / Debit Card (POS Swiped)</option>
                  <option value="Cash">Cash at Counter</option>
                  <option value="Net Banking">Net Banking</option>
                </select>
              </div>
              <div className="pt-4 flex space-x-3 border-t border-slate-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-sm hover:bg-slate-200">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-sm hover:bg-lime-400 shadow-md shadow-lime-500/25">Submit & Generate Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Realistic Formatted Tax Invoice Modal */}
      {showInvoiceModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white border border-slate-300 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl my-auto animate-in zoom-in-95 duration-200">
            {/* Modal Actions Bar (Header) */}
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center print:hidden">
              <div className="flex items-center space-x-2">
                <span className="text-lime-400 font-black">📄</span>
                <span className="text-xs font-black uppercase tracking-wider">Official Tax Invoice Preview</span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePrintInvoice}
                  className="bg-lime-500 text-slate-950 px-3.5 py-1.5 rounded-xl text-xs font-black uppercase hover:bg-lime-400 transition-all flex items-center space-x-1.5 cursor-pointer shadow-xs"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
                  <span>Print Invoice</span>
                </button>
                <button
                  onClick={() => handleDownloadPDF(selectedInvoice)}
                  className="bg-slate-800 text-slate-200 px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-slate-700 transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  <span>Download PDF</span>
                </button>
                <button
                  onClick={() => setShowInvoiceModal(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all ml-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
              </div>
            </div>

            {/* Printable Tax Invoice Paper Body */}
            <div className="p-6 md:p-8 bg-white space-y-6 text-slate-900 font-sans print:p-0">
              {/* Gym Header & GST Details */}
              <div className="border-b-2 border-slate-900 pb-5 flex flex-col sm:flex-row justify-between items-start gap-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-black bg-slate-950 text-white px-2.5 py-0.5 rounded-lg">GYM360</span>
                    <h2 className="text-xl font-black tracking-tight">{gymProfile.gymName}</h2>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-1">{gymProfile.tagline}</p>
                  <p className="text-xs text-slate-600 mt-1 max-w-sm">{gymProfile.address}</p>
                  <p className="text-xs text-slate-600">Ph: {gymProfile.contactPhone} • Email: {gymProfile.contactEmail}</p>
                </div>

                <div className="text-left sm:text-right">
                  <span className="inline-block bg-lime-100 text-lime-900 border border-lime-300 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full mb-1">
                    Original For Recipient
                  </span>
                  <h3 className="text-lg font-black text-slate-900 uppercase">GST Tax Invoice</h3>
                  <p className="text-xs font-bold text-slate-700 font-mono mt-0.5">GSTIN: {gymProfile.gstNumber}</p>
                  <p className="text-xs text-slate-500">State: Tamil Nadu (Code: 33)</p>
                </div>
              </div>

              {/* Invoice Meta and Customer Information */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Bill To (Customer)</span>
                  <p className="font-black text-slate-900 text-sm">{selectedInvoice.memberName}</p>
                  <p className="text-slate-600">Customer ID: {selectedInvoice.memberId || 'Walk-in Customer'}</p>
                  <p className="text-slate-600">Place of Supply: State (33)</p>
                </div>
                <div className="space-y-1 text-right">
                  <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Invoice Metadata</span>
                  <p className="font-mono font-black text-slate-900 text-sm">Invoice #: {selectedInvoice.id}</p>
                  <p className="text-slate-600">Date: {selectedInvoice.date}</p>
                  <p className="text-slate-600">Payment: <span className="font-bold text-slate-900">{selectedInvoice.paymentMode || 'UPI'}</span></p>
                </div>
              </div>

              {/* Itemized Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/80 text-slate-600 text-[10px] font-black uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">Description of Goods</th>
                      <th className="py-2.5 px-3">HSN/SAC</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Rate</th>
                      <th className="py-2.5 px-3 text-right">Taxable</th>
                      <th className="py-2.5 px-3 text-right">CGST (9%)</th>
                      <th className="py-2.5 px-3 text-right">SGST (9%)</th>
                      <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-3 px-3 font-bold text-slate-500">1</td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-900 block">{selectedInvoice.productName}</span>
                        <span className="text-[10px] text-slate-400">Authentic Gym360 Retail Inventory</span>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600">{selectedInvoice.hsnCode || '2106'}</td>
                      <td className="py-3 px-3 text-center font-bold">{selectedInvoice.quantity}</td>
                      <td className="py-3 px-3 text-right font-mono">₹{Number(selectedInvoice.unitPrice).toFixed(2)}</td>
                      <td className="py-3 px-3 text-right font-mono">
                        ₹{(Number(selectedInvoice.taxableAmount) || Number((selectedInvoice.totalAmount / 1.18).toFixed(2))).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-600">
                        ₹{(Number(selectedInvoice.cgst) || Number(((selectedInvoice.totalAmount - (selectedInvoice.totalAmount / 1.18)) / 2).toFixed(2))).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-600">
                        ₹{(Number(selectedInvoice.sgst) || Number(((selectedInvoice.totalAmount - (selectedInvoice.totalAmount / 1.18)) / 2).toFixed(2))).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-black font-mono text-slate-900">
                        ₹{Number(selectedInvoice.totalAmount).toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Totals Breakdown & Grand Total */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start pt-2">
                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-600 uppercase text-[10px] block">Payment Stamp:</span>
                    <div className="inline-flex items-center space-x-2 mt-1 px-3 py-1 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-lg">
                      <span className="font-black">✓ PAID IN FULL</span>
                      <span className="text-[10px] font-mono">({selectedInvoice.paymentMode || 'UPI'})</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Terms: Goods once sold can be exchanged within 7 days in unopened condition with original invoice.
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between text-slate-600">
                    <span>Taxable Subtotal:</span>
                    <span>₹{(Number(selectedInvoice.taxableAmount) || (selectedInvoice.totalAmount / 1.18)).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Central GST (CGST @ 9%):</span>
                    <span>₹{(Number(selectedInvoice.cgst) || ((selectedInvoice.totalAmount - (selectedInvoice.totalAmount / 1.18)) / 2)).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>State GST (SGST @ 9%):</span>
                    <span>₹{(Number(selectedInvoice.sgst) || ((selectedInvoice.totalAmount - (selectedInvoice.totalAmount / 1.18)) / 2)).toFixed(2)}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-sm text-slate-900">
                    <span>Grand Total:</span>
                    <span className="text-base text-emerald-700">₹{Number(selectedInvoice.totalAmount).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Signatory Footnote */}
              <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-end text-xs text-slate-500 gap-4">
                <div>
                  <p className="text-[10px] text-slate-400 font-mono">System-generated computerized GST invoice. Signature not required.</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Powered by Gym360 Enterprise ERP Platform</p>
                </div>
                <div className="text-right">
                  <p className="font-black text-slate-900">For {gymProfile.gymName}</p>
                  <div className="h-10"></div>
                  <p className="border-t border-slate-300 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    Authorized Signatory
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

export default ProductBilling;

