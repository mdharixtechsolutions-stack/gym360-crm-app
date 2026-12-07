import React, { useState } from 'react';

const PurchaseManagement = ({ purchases = [], suppliers = [], onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    supplierId: '',
    supplierName: '',
    itemName: '',
    quantity: 1,
    unitPrice: 0,
    paidAmount: 0,
    status: 'Received'
  });

  const handleOpenAdd = () => {
    const firstSup = suppliers[0];
    setFormData({
      supplierId: firstSup?.id || '',
      supplierName: firstSup?.name || '',
      itemName: 'Gold Standard Whey 2kg + Creatine 250g',
      quantity: 50,
      unitPrice: 2500,
      paidAmount: 100000,
      status: 'Received'
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = Number(formData.quantity) || 1;
    const price = Number(formData.unitPrice) || 0;
    const total = qty * price;
    const paid = Number(formData.paidAmount) || 0;
    const balance = Math.max(0, total - paid);

    onAdd({
      ...formData,
      id: `PO-${Math.floor(900 + Math.random() * 100)}`,
      quantity: qty,
      unitPrice: price,
      totalAmount: total,
      paidAmount: paid,
      balanceAmount: balance,
      status: balance === 0 ? 'Fully Settled' : paid > 0 ? 'Partial Settlement' : 'Pending Payment',
      date: new Date().toISOString().split('T')[0]
    });
    setIsModalOpen(false);
  };

  const totalSpent = purchases.reduce((acc, p) => acc + (Number(p.totalAmount) || 0), 0);
  const totalPaid = purchases.reduce((acc, p) => acc + (Number(p.paidAmount) || 0), 0);
  const totalPayable = purchases.reduce((acc, p) => acc + (Number(p.balanceAmount) || (Number(p.totalAmount) - (Number(p.paidAmount) || 0))), 0);

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xl">📥</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Purchase Orders & Inward Stocks</h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Vendor purchase logs, bulk replenishment, payables tracking, and stock delivery vouchers.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-xl font-black text-sm hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 flex items-center space-x-2 active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          <span>New Purchase Order</span>
        </button>
      </header>

      {/* Summary KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Procurement Value</p>
          <p className="text-2xl font-black text-slate-900 mt-1">₹{totalSpent.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Settled to Vendors</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">₹{totalPaid.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Supplier Balance Due</p>
          <p className="text-2xl font-black text-red-600 mt-1">₹{totalPayable.toLocaleString()}</p>
        </div>
      </div>

      {/* Purchases Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[750px]">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/70">
                <th className="px-6 py-4">PO Code</th>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4">Items / Description</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Total Bill</th>
                <th className="px-6 py-4">Paid</th>
                <th className="px-6 py-4">Balance</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchases.map((p) => {
                const total = Number(p.totalAmount) || 0;
                const paid = Number(p.paidAmount) || 0;
                const bal = Number(p.balanceAmount) !== undefined ? Number(p.balanceAmount) : Math.max(0, total - paid);

                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-700">{p.id}</td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 text-sm">{p.supplierName}</p>
                      <p className="text-[11px] text-slate-500">{p.supplierId}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-700 font-semibold max-w-[220px] truncate">{p.itemName || p.items}</td>
                    <td className="px-6 py-4 text-xs text-slate-600">{p.date}</td>
                    <td className="px-6 py-4 font-black text-slate-900 text-sm font-mono">₹{total.toLocaleString()}</td>
                    <td className="px-6 py-4 font-bold text-emerald-700 text-sm font-mono">₹{paid.toLocaleString()}</td>
                    <td className="px-6 py-4 font-bold text-red-600 text-sm font-mono">₹{bal.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                          bal === 0
                            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                            : paid > 0
                            ? 'text-amber-700 bg-amber-50 border-amber-200'
                            : 'text-red-700 bg-red-50 border-red-200'
                        }`}
                      >
                        {p.status || (bal === 0 ? 'Settled' : 'Pending')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => onDelete(p.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Delete PO"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {purchases.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-slate-400 font-bold text-xs uppercase tracking-wider">
                    No purchase orders logged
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
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Create Purchase Order</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Select Supplier</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none"
                  value={formData.supplierId}
                  onChange={(e) => {
                    const sup = suppliers.find((s) => s.id === e.target.value);
                    setFormData({ ...formData, supplierId: e.target.value, supplierName: sup ? sup.name : '' });
                  }}
                >
                  <option value="">Select Vendor...</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Item / Description *</label>
                <input
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none"
                  value={formData.itemName}
                  onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Quantity</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Unit Cost (₹)</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold"
                    value={formData.unitPrice}
                    onChange={(e) => setFormData({ ...formData, unitPrice: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Paid Now (₹)</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold text-emerald-700"
                    value={formData.paidAmount}
                    onChange={(e) => setFormData({ ...formData, paidAmount: Number(e.target.value) })}
                  />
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
                  Record PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseManagement;
