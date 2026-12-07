import React, { useState } from 'react';

const PackageManagement = ({ packages = [], onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    duration: 1,
    planType: 'Monthly',
    category: 'General',
    features: []
  });

  const handleOpenAdd = () => {
    setEditingPackage(null);
    setFormData({
      name: '',
      price: 2500,
      duration: 1,
      planType: 'Monthly',
      category: 'General',
      features: ['All Gym Floor Access', 'Locker Room']
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (pkg) => {
    setEditingPackage(pkg);
    setFormData(pkg);
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingPackage) {
      onUpdate({ ...editingPackage, ...formData });
    } else {
      onAdd({
        ...formData,
        id: `PKG-${Math.floor(100 + Math.random() * 900)}`
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Membership Packages</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Configure pricing plans, durations, workout access tiers, and bundled perks.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-xl font-black text-sm hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 flex items-center space-x-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          <span>Create Package</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {packages.map((pkg) => (
          <div key={pkg.id} className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs hover:shadow-md hover:border-lime-500/50 transition-all flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-black uppercase tracking-wider text-lime-800 bg-lime-100 px-3 py-1 rounded-full border border-lime-200">
                  {pkg.planType || 'Monthly'}
                </span>
                <div className="flex space-x-1">
                  <button onClick={() => handleOpenEdit(pkg)} className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                  </button>
                  <button onClick={() => onDelete(pkg.id)} className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                  </button>
                </div>
              </div>

              <h3 className="text-xl font-black text-slate-900 group-hover:text-lime-600 transition-colors">{pkg.name}</h3>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">{pkg.category} Tier • {pkg.duration} Month(s)</p>

              <div className="my-6">
                <span className="text-3xl font-black text-slate-900">₹{Number(pkg.price).toLocaleString()}</span>
                <span className="text-xs text-slate-400 font-medium"> / duration</span>
              </div>

              <div className="space-y-2 mb-6">
                <p className="text-[10px] uppercase font-black tracking-wider text-slate-400">Included Perks</p>
                {(pkg.features || []).map((f, i) => (
                  <div key={i} className="flex items-center text-xs text-slate-700 font-medium">
                    <span className="text-lime-600 mr-2 font-black">✓</span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
              <span>Code: <b>{pkg.id}</b></span>
              <span className="text-lime-700 font-bold">Active in Catalog</span>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">
                {editingPackage ? 'Update Package' : 'Create Membership Package'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Package Name *</label>
                  <input required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Price (₹) *</label>
                  <input type="number" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Duration (Months)</label>
                  <input type="number" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" value={formData.duration} onChange={e => setFormData({...formData, duration: Number(e.target.value)})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Plan Type</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" value={formData.planType} onChange={e => setFormData({...formData, planType: e.target.value})}>
                    <option>Monthly</option>
                    <option>Quarterly</option>
                    <option>Half-Yearly</option>
                    <option>Yearly</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Category</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    <option>General</option>
                    <option>Weight Training</option>
                    <option>Cardio</option>
                    <option>Yoga</option>
                    <option>Zumba</option>
                  </select>
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Features (comma separated)</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" placeholder="Locker, Sauna, Free Assessment..." value={Array.isArray(formData.features) ? formData.features.join(', ') : ''} onChange={e => setFormData({...formData, features: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})} />
                </div>
              </div>
              <div className="pt-4 flex space-x-3 border-t border-slate-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-sm hover:bg-slate-200">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-sm hover:bg-lime-400 shadow-md shadow-lime-500/25">Save Package</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PackageManagement;
