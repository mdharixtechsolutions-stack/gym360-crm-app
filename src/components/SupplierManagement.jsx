import React, { useState } from 'react';

const SupplierManagement = ({ suppliers = [], onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    gstin: '',
    category: 'Protein & Creatine',
    pendingAmount: 0
  });

  const handleOpenAdd = () => {
    setEditingSupplier(null);
    setFormData({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      gstin: '',
      category: 'Supplements',
      pendingAmount: 0
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s) => {
    setEditingSupplier(s);
    setFormData({
      name: s.name || '',
      contactPerson: s.contactPerson || '',
      phone: s.phone || '',
      email: s.email || '',
      address: s.address || '',
      gstin: s.gstin || '',
      category: s.category || 'Supplements',
      pendingAmount: s.pendingAmount || 0
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      pendingAmount: Number(formData.pendingAmount) || 0
    };

    if (editingSupplier) {
      onUpdate({ ...editingSupplier, ...payload });
    } else {
      onAdd({
        ...payload,
        id: `SUP-${Math.floor(10 + Math.random() * 90)}`
      });
    }
    setIsModalOpen(false);
  };

  const totalPayables = suppliers.reduce((sum, s) => sum + (Number(s.pendingAmount) || 0), 0);

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xl">🚛</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Suppliers & Vendors</h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Vendor accounts, GSTIN tax identifiers, purchase contacts, and pending accounts payable.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-xl font-black text-sm hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 flex items-center space-x-2 active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          <span>Add Supplier</span>
        </button>
      </header>

      {/* Summary KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Active Vendor Partners</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{suppliers.length} Vendors</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Supplier Outstanding</p>
          <p className="text-2xl font-black text-red-600 mt-1">₹{totalPayables.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {suppliers.map((sup) => (
          <div key={sup.id} className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs hover:shadow-md hover:border-lime-500/50 transition-all group">
            <div className="flex justify-between items-start mb-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-lime-800 bg-lime-100 px-2.5 py-0.5 rounded-md border border-lime-200">
                {sup.category}
              </span>
              <div className="flex space-x-1">
                <button onClick={() => handleOpenEdit(sup)} className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                </button>
                <button onClick={() => onDelete(sup.id)} className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                </button>
              </div>
            </div>

            <h3 className="text-lg font-black text-slate-900 group-hover:text-lime-600 transition-colors">{sup.name}</h3>
            <p className="text-xs text-slate-700 font-bold mt-1">👤 Contact: {sup.contactPerson || 'Direct Manager'}</p>

            <div className="my-4 space-y-1.5 text-xs text-slate-600">
              <p>📞 Phone: <span className="font-semibold text-slate-900">{sup.phone || 'N/A'}</span></p>
              <p>✉️ Email: <span className="text-slate-700">{sup.email || 'N/A'}</span></p>
              <p>📍 Location: <span className="text-slate-700">{sup.address || 'N/A'}</span></p>
              {sup.gstin && (
                <p className="font-mono text-[11px] bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <span className="text-slate-400 font-sans uppercase text-[10px] block font-bold">GSTIN Identifier</span>
                  <span className="font-bold text-slate-800">{sup.gstin}</span>
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-400">{sup.id}</span>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Pending Payable</span>
                <span className="text-sm font-black font-mono text-red-600">₹{(Number(sup.pendingAmount) || 0).toLocaleString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">
                {editingSupplier ? 'Update Supplier' : 'Add Supplier'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Supplier / Company Name *</label>
                <input required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Contact Person</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" value={formData.contactPerson} onChange={e => setFormData({...formData, contactPerson: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Category</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Phone</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">GSTIN / Tax ID</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-mono uppercase" value={formData.gstin} onChange={e => setFormData({...formData, gstin: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Email</label>
                  <input type="email" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Pending Due (₹)</label>
                  <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold text-red-600" value={formData.pendingAmount} onChange={e => setFormData({...formData, pendingAmount: Number(e.target.value)})} />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Address</label>
                <input className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
              </div>
              <div className="pt-4 flex space-x-3 border-t border-slate-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-sm hover:bg-slate-200">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-sm hover:bg-lime-400 shadow-md shadow-lime-500/25">Save Supplier</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplierManagement;
