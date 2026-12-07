import React, { useState } from 'react';

const TrainerManagement = ({ trainers = [], onAdd, onUpdate, onDelete, onNavigate }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    role: 'Trainer',
    specialization: [],
    salary: 25000,
    phone: '',
    email: '',
    commission: 0
  });

  const handleOpenAdd = () => {
    setEditingTrainer(null);
    setFormData({ 
      name: '', 
      role: 'Trainer', 
      specialization: ['Strength Training'], 
      salary: 25000,
      phone: '',
      email: '',
      commission: 0
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (t) => {
    setEditingTrainer(t);
    setFormData(t);
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingTrainer) {
      onUpdate({ ...editingTrainer, ...formData });
    } else {
      onAdd({
        ...formData,
        id: `TRN-${Math.floor(100 + Math.random() * 900)}`,
        rating: 5.0,
        avatarUrl: `https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80`
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Staff & Trainers</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Manage personal coaches, role permissions, salaries, and client ratings.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onNavigate?.('trainer-dashboard')}
            className="bg-slate-900 text-white px-4 py-2.5 rounded-xl font-bold text-xs hover:bg-slate-800 transition-all flex items-center space-x-2 shadow-xs"
          >
            <span>🏋️‍♂️</span>
            <span>Open Coach Dashboard</span>
          </button>
          <button 
            onClick={handleOpenAdd}
            className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-xl font-black text-sm hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 flex items-center space-x-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            <span>Recruit Staff</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trainers.map((trainer) => (
          <div key={trainer.id} className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs hover:shadow-md hover:border-lime-500/50 transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="w-14 h-14 rounded-2xl bg-lime-100 text-lime-950 font-black text-xl flex items-center justify-center border border-lime-200">
                {trainer.name?.charAt(0) || 'T'}
              </div>
              <div className="flex space-x-1">
                <button onClick={() => handleOpenEdit(trainer)} className="p-2 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                </button>
                <button onClick={() => onDelete(trainer.id)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                </button>
              </div>
            </div>

            <h3 className="text-lg font-black text-slate-900 group-hover:text-lime-600 transition-colors">{trainer.name}</h3>
            <span className="text-xs font-bold text-lime-800 bg-lime-50 px-2.5 py-0.5 rounded-md border border-lime-200 inline-block mb-3">
              {trainer.role}
            </span>

            <div className="space-y-1.5 mb-4 text-xs text-slate-600">
              <p className="flex items-center space-x-2">
                <span className="text-slate-400">📞</span>
                <span>{trainer.phone || 'No phone recorded'}</span>
              </p>
              <p className="flex items-center space-x-2">
                <span className="text-slate-400">✉️</span>
                <span>{trainer.email || 'No email recorded'}</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {(trainer.specialization || []).map((s, i) => (
                <span key={i} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                  {s}
                </span>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-black">Monthly Salary</p>
                <p className="text-base font-black text-slate-900">₹{Number(trainer.salary).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-400 uppercase font-black">Rating</p>
                <div className="flex items-center text-amber-500 font-black text-sm">
                  ★ {(trainer.rating || 5.0).toFixed(1)}
                </div>
              </div>
            </div>

            <button
              onClick={() => onNavigate?.('trainer-dashboard')}
              className="mt-4 w-full py-2 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-900 hover:text-white transition-all text-center flex items-center justify-center space-x-1.5"
            >
              <span>🏋️</span>
              <span>Manage Clients & Progress</span>
            </button>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">
                {editingTrainer ? 'Update Staff Member' : 'Recruit Staff Member'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Full Name *</label>
                  <input required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Phone</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Email</label>
                  <input type="email" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Role</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                    <option>Trainer</option>
                    <option>Manager</option>
                    <option>Receptionist</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Base Salary (₹)</label>
                  <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold" value={formData.salary} onChange={e => setFormData({...formData, salary: Number(e.target.value)})} />
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Specializations (comma separated)</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none" placeholder="HIIT, Strength, Yoga..." value={Array.isArray(formData.specialization) ? formData.specialization.join(', ') : ''} onChange={e => setFormData({...formData, specialization: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})} />
                </div>
              </div>
              <div className="pt-4 flex space-x-3 border-t border-slate-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-sm hover:bg-slate-200">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-sm hover:bg-lime-400 shadow-md shadow-lime-500/25">Save Staff</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerManagement;
