import React, { useState } from 'react';

const MemberManagement = ({ members = [], packages = [], onAdd, onUpdate, onDelete, onView, onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    gender: 'Male',
    membershipType: 'Monthly',
    paymentStatus: 'Paid',
    weight: 70,
    height: 170,
    age: 25,
    healthConditions: [],
    goal: 'General Fitness',
    joiningFee: 0,
    packageId: '',
    transformation: {
      before: {
        imageUrl: '',
        date: new Date().toISOString().split('T')[0],
        weight: 70,
        bodyFat: 22,
        notes: ''
      },
      after: {
        imageUrl: '',
        date: new Date().toISOString().split('T')[0],
        weight: 70,
        bodyFat: 18,
        notes: ''
      },
      durationDays: 90
    }
  });

  const handlePhotoUpload = (type, file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setFormData(prev => ({
        ...prev,
        transformation: {
          ...prev.transformation,
          [type]: {
            ...prev.transformation?.[type],
            imageUrl: dataUrl
          }
        }
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleOpenAdd = () => {
    setEditingMember(null);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      gender: 'Male',
      membershipType: 'Monthly',
      paymentStatus: 'Paid',
      weight: 70,
      height: 170,
      age: 25,
      healthConditions: [],
      goal: 'General Fitness',
      joiningFee: 0,
      packageId: packages[0]?.id || '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      dob: '1998-01-01',
      transformation: {
        before: {
          imageUrl: '',
          date: new Date().toISOString().split('T')[0],
          weight: 70,
          bodyFat: 22,
          notes: 'Joining baseline physical assessment.'
        },
        after: {
          imageUrl: '',
          date: new Date().toISOString().split('T')[0],
          weight: 70,
          bodyFat: 18,
          notes: 'Current progress assessment.'
        },
        durationDays: 90
      }
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (m) => {
    setEditingMember(m);
    setFormData({
      ...m,
      healthConditions: m.healthConditions || [],
      goal: m.goal || 'General Fitness',
      transformation: m.transformation || {
        before: {
          imageUrl: '',
          date: m.startDate || '2026-01-10',
          weight: m.weight || 70,
          bodyFat: 22,
          notes: 'Joining baseline.'
        },
        after: {
          imageUrl: '',
          date: new Date().toISOString().split('T')[0],
          weight: m.weight || 70,
          bodyFat: 18,
          notes: 'Current progress.'
        },
        durationDays: 90
      }
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalData = {
      ...formData,
      healthConditions: formData.healthConditions || [],
      goal: formData.goal || 'General Fitness',
      transformation: {
        ...formData.transformation,
        before: {
          ...formData.transformation?.before,
          weight: Number(formData.transformation?.before?.weight) || Number(formData.weight) || 70,
          bodyFat: Number(formData.transformation?.before?.bodyFat) || 22
        },
        after: {
          ...formData.transformation?.after,
          weight: Number(formData.transformation?.after?.weight) || Number(formData.weight) || 70,
          bodyFat: Number(formData.transformation?.after?.bodyFat) || 18
        }
      }
    };

    if (editingMember) {
      onUpdate({ ...editingMember, ...finalData });
    } else {
      onAdd({
        ...finalData,
        id: `MEM-${Math.floor(1000 + Math.random() * 9000)}`,
        photoUrl: finalData.transformation?.after?.imageUrl || finalData.transformation?.before?.imageUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`
      });
    }
    setIsModalOpen(false);
  };

  const filteredMembers = members.filter(m => {
    const pkg = packages.find(p => p.id === m.packageId);
    const searchLower = searchTerm.toLowerCase();
    return (
      (m.fullName && m.fullName.toLowerCase().includes(searchLower)) ||
      (m.id && m.id.toLowerCase().includes(searchLower)) ||
      (m.phone && m.phone.toLowerCase().includes(searchLower)) ||
      (m.membershipType && m.membershipType.toLowerCase().includes(searchLower)) ||
      (pkg && pkg.name.toLowerCase().includes(searchLower))
    );
  });

  const fitnessGoals = ['Weight Loss', 'Weight Gain', 'Muscle Gain', 'Endurance', 'General Fitness', 'Powerlifting'];

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Member Directory</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Full member database, profiles, biometric stats, and dues tracking.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => onNavigate?.('reports')}
            className="bg-slate-100 text-slate-700 hover:bg-slate-200 px-5 py-2.5 rounded-xl font-bold text-sm transition-all no-print border border-slate-200"
          >
            Export CSV / PDF
          </button>
          <button 
            onClick={handleOpenAdd}
            className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-xl font-black text-sm hover:bg-lime-400 transition-all flex items-center justify-center space-x-2 shadow-md shadow-lime-500/25 active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            <span>Enroll Member</span>
          </button>
        </div>
      </header>

      {/* Search Filter Toolbar */}
      <div className="relative w-full">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input 
          type="text" 
          placeholder="Search by Member ID, Member Name, Mobile No, or Package..." 
          className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-lime-500/40 focus:border-lime-500 transition-all text-sm shadow-xs"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Members Grid Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          {filteredMembers.length > 0 ? (
            <table className="w-full text-left min-w-[850px]">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/70">
                  <th className="px-6 py-4">Member Info</th>
                  <th className="px-6 py-4">Goal & Biometrics</th>
                  <th className="px-6 py-4">Package & Validity</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMembers.map((member) => {
                  const pkg = packages.find(p => p.id === member.packageId);
                  return (
                    <tr key={member.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3.5">
                          <div className="w-11 h-11 rounded-2xl bg-lime-100 text-lime-900 border border-lime-200 flex items-center justify-center font-black text-sm flex-shrink-0">
                            {member.fullName?.charAt(0) || 'M'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm group-hover:text-lime-600 transition-colors">{member.fullName}</p>
                            <p className="text-[11px] text-slate-500 font-semibold">{member.id} • {member.phone || 'No phone'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[11px] font-bold text-lime-800 bg-lime-100/70 px-2.5 py-1 rounded-lg border border-lime-200 inline-block">
                          {member.goal || 'General Fitness'}
                        </span>
                        <p className="text-[10px] text-slate-500 mt-1">{member.weight || '--'}kg • {member.height || '--'}cm</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs font-bold text-slate-800">{pkg ? pkg.name : member.membershipType}</p>
                        <p className="text-[10px] text-slate-500">Expires: {member.endDate || 'N/A'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                          member.paymentStatus === 'Paid' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {member.paymentStatus || 'Paid'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end items-center space-x-1.5">
                          {/* Transformation Story */}
                          <button 
                            onClick={() => onView(member)} 
                            className="p-2 text-lime-800 hover:text-slate-950 bg-lime-100 hover:bg-lime-200 rounded-xl transition-all flex items-center space-x-1" 
                            title="View Transformation Story & Before/After"
                          >
                            <span>🔥</span>
                            <span className="text-[11px] font-black hidden sm:inline">Story</span>
                          </button>
                          {/* Full View */}
                          <button 
                            onClick={() => onView(member)} 
                            className="p-2 text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all" 
                            title="Full View (Passport & Plans)"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                          </button>
                          {/* Edit */}
                          <button 
                            onClick={() => handleOpenEdit(member)} 
                            className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all" 
                            title="Edit Profile"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                          </button>
                          {/* Due Collection */}
                          <button 
                            onClick={() => onNavigate?.('quick-billing')} 
                            className="p-2 text-lime-800 hover:text-slate-950 bg-lime-100 hover:bg-lime-300 rounded-xl transition-all" 
                            title="Due Collection"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                          </button>
                          {/* Delete */}
                          <button 
                            onClick={() => onDelete(member.id)} 
                            className="p-2 text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-all" 
                            title="Delete Member"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="py-16 text-center text-slate-500 space-y-3">
              <p className="font-bold text-base text-slate-700">No Members Match Search</p>
              <p className="text-xs">Adjust your search parameters or enroll a new gym member.</p>
              <button 
                onClick={handleOpenAdd} 
                className="text-xs font-black text-lime-600 hover:text-lime-700 uppercase tracking-wider"
              >
                + Enroll Member
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Onboarding / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">
                  {editingMember ? 'Update Member Profile' : 'Enroll New Member'}
                </h3>
                <p className="text-slate-500 text-xs font-semibold">Biometric details, transformation photos, and membership enrollment</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Full Name *</label>
                  <input 
                    required 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:ring-2 focus:ring-lime-500/30 focus:border-lime-500 outline-none text-sm" 
                    value={formData.fullName} 
                    onChange={e => setFormData({...formData, fullName: e.target.value})} 
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Phone / Mobile No *</label>
                  <input 
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:ring-2 focus:ring-lime-500/30 focus:border-lime-500 outline-none text-sm" 
                    value={formData.phone} 
                    onChange={e => setFormData({...formData, phone: e.target.value})} 
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Email Address</label>
                  <input 
                    type="email"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:ring-2 focus:ring-lime-500/30 focus:border-lime-500 outline-none text-sm" 
                    value={formData.email} 
                    onChange={e => setFormData({...formData, email: e.target.value})} 
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Gender</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white outline-none text-sm" 
                    value={formData.gender} 
                    onChange={e => setFormData({...formData, gender: e.target.value})}
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Non-Binary</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Age</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white outline-none text-sm" 
                    value={formData.age} 
                    onChange={e => setFormData({...formData, age: Number(e.target.value)})} 
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Weight (kg)</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white outline-none text-sm" 
                    value={formData.weight} 
                    onChange={e => setFormData({...formData, weight: Number(e.target.value)})} 
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Height (cm)</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white outline-none text-sm" 
                    value={formData.height} 
                    onChange={e => setFormData({...formData, height: Number(e.target.value)})} 
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Fitness Goal</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {fitnessGoals.map((g) => (
                      <button 
                        key={g} 
                        type="button"
                        onClick={() => setFormData({...formData, goal: g})} 
                        className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                          formData.goal === g 
                            ? 'bg-lime-500 border-lime-500 text-slate-950 font-black' 
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Membership Package</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white outline-none text-sm" 
                    value={formData.packageId} 
                    onChange={e => {
                      const pkg = packages.find(p => p.id === e.target.value);
                      if (pkg) {
                        setFormData({
                          ...formData, 
                          packageId: pkg.id, 
                          membershipType: pkg.name,
                          endDate: new Date(Date.now() + pkg.duration * 30 * 86400000).toISOString().split('T')[0]
                        });
                      } else {
                        setFormData({...formData, packageId: '', membershipType: 'Monthly'});
                      }
                    }}
                  >
                    <option value="">Select Package...</option>
                    {packages.map(p => <option key={p.id} value={p.id}>{p.name} (₹{p.price})</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Joining Fee (₹)</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white outline-none text-sm" 
                    value={formData.joiningFee} 
                    onChange={e => setFormData({...formData, joiningFee: Number(e.target.value)})} 
                  />
                </div>
              </div>

              {/* Photo Upload Section: Before & After Cards */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center space-x-1.5">
                    <span>📸</span>
                    <span>Transformation Visuals (Before & After Photos)</span>
                  </h4>
                  <span className="text-[10px] text-slate-400 font-semibold">PNG / JPG Drag & Drop</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Card 1: Before Image */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase text-slate-700 tracking-wider">
                        1. Before Image (Joining Photo)
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold">Baseline</span>
                    </div>

                    {/* Drag-and-drop / file selector preview box */}
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          handlePhotoUpload('before', e.dataTransfer.files[0]);
                        }
                      }}
                      className="border-2 border-dashed border-slate-200 hover:border-lime-500 rounded-xl p-3 text-center bg-white cursor-pointer relative group transition-all"
                    >
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg, image/webp"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handlePhotoUpload('before', e.target.files[0]);
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                      />
                      {formData.transformation?.before?.imageUrl ? (
                        <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-slate-900">
                          <img
                            src={formData.transformation.before.imageUrl}
                            alt="Before preview"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[11px] font-bold">
                            Click or drag to replace
                          </div>
                        </div>
                      ) : (
                        <div className="py-4 space-y-1">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 mx-auto flex items-center justify-center">
                            📷
                          </div>
                          <p className="text-xs font-bold text-slate-700">Drop joining photo here</p>
                          <p className="text-[10px] text-slate-400">or click to browse</p>
                        </div>
                      )}
                    </div>

                    {/* Metadata: Date of Joining, Initial Weight, Body Fat %, Notes */}
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <label className="text-[9px] font-black uppercase text-slate-400 block mb-0.5">Date</label>
                        <input
                          type="date"
                          value={formData.transformation?.before?.date || formData.startDate}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            transformation: {
                              ...prev.transformation,
                              before: { ...prev.transformation?.before, date: e.target.value }
                            }
                          }))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[11px] font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-black uppercase text-slate-400 block mb-0.5">Weight (kg)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={formData.transformation?.before?.weight || formData.weight}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            transformation: {
                              ...prev.transformation,
                              before: { ...prev.transformation?.before, weight: Number(e.target.value) }
                            }
                          }))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[11px] font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-black uppercase text-slate-400 block mb-0.5">Body Fat %</label>
                        <input
                          type="number"
                          step="0.1"
                          value={formData.transformation?.before?.bodyFat || 24}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            transformation: {
                              ...prev.transformation,
                              before: { ...prev.transformation?.before, bodyFat: Number(e.target.value) }
                            }
                          }))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[11px] font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] font-black uppercase text-slate-400 block mb-0.5">Joining Notes</label>
                      <input
                        type="text"
                        placeholder="e.g. Baseline fitness status, sedentary lifestyle..."
                        value={formData.transformation?.before?.notes || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          transformation: {
                            ...prev.transformation,
                            before: { ...prev.transformation?.before, notes: e.target.value }
                          }
                        }))}
                        className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[11px]"
                      />
                    </div>
                  </div>

                  {/* Card 2: After Image / Current Progress */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase text-slate-700 tracking-wider">
                        2. After Image / Current Progress
                      </span>
                      <span className="text-[10px] text-lime-700 bg-lime-100 px-1.5 py-0.5 rounded font-bold">Milestone</span>
                    </div>

                    {/* Drag-and-drop / file selector preview box */}
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          handlePhotoUpload('after', e.dataTransfer.files[0]);
                        }
                      }}
                      className="border-2 border-dashed border-slate-200 hover:border-lime-500 rounded-xl p-3 text-center bg-white cursor-pointer relative group transition-all"
                    >
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg, image/webp"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handlePhotoUpload('after', e.target.files[0]);
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                      />
                      {formData.transformation?.after?.imageUrl ? (
                        <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-slate-900">
                          <img
                            src={formData.transformation.after.imageUrl}
                            alt="After preview"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[11px] font-bold">
                            Click or drag to replace
                          </div>
                        </div>
                      ) : (
                        <div className="py-4 space-y-1">
                          <div className="w-8 h-8 rounded-lg bg-lime-100 text-lime-800 mx-auto flex items-center justify-center">
                            ✨
                          </div>
                          <p className="text-xs font-bold text-slate-700">Drop latest progress photo</p>
                          <p className="text-[10px] text-slate-400">or click to browse</p>
                        </div>
                      )}
                    </div>

                    {/* Metadata: Date of Log, Current Weight, Body Fat %, Remarks */}
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <label className="text-[9px] font-black uppercase text-slate-400 block mb-0.5">Log Date</label>
                        <input
                          type="date"
                          value={formData.transformation?.after?.date || new Date().toISOString().split('T')[0]}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            transformation: {
                              ...prev.transformation,
                              after: { ...prev.transformation?.after, date: e.target.value }
                            }
                          }))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[11px] font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-black uppercase text-slate-400 block mb-0.5">Weight (kg)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={formData.transformation?.after?.weight || formData.weight}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            transformation: {
                              ...prev.transformation,
                              after: { ...prev.transformation?.after, weight: Number(e.target.value) }
                            }
                          }))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[11px] font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-black uppercase text-slate-400 block mb-0.5">Body Fat %</label>
                        <input
                          type="number"
                          step="0.1"
                          value={formData.transformation?.after?.bodyFat || 18}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            transformation: {
                              ...prev.transformation,
                              after: { ...prev.transformation?.after, bodyFat: Number(e.target.value) }
                            }
                          }))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[11px] font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] font-black uppercase text-slate-400 block mb-0.5">Progress Remarks</label>
                      <input
                        type="text"
                        placeholder="e.g. 10kg fat loss, athletic muscle definition..."
                        value={formData.transformation?.after?.notes || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          transformation: {
                            ...prev.transformation,
                            after: { ...prev.transformation?.after, notes: e.target.value }
                          }
                        }))}
                        className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[11px]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex space-x-3 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 transition-all text-sm"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-2.5 rounded-xl bg-lime-500 text-slate-950 font-black hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 active:scale-95 text-sm"
                >
                  {editingMember ? 'Save Changes' : 'Enroll Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberManagement;
