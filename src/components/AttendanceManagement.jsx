import React, { useState } from 'react';

const AttendanceManagement = ({ records = [], members = [], onAdd, onUpdate, onDelete, onNavigate }) => {
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleCheckIn = (e) => {
    e.preventDefault();
    const member = members.find(m => m.id === selectedMemberId);
    if (!member) return;

    onAdd({
      id: `ATT-${Math.floor(100 + Math.random() * 900)}`,
      memberId: member.id,
      memberName: member.fullName,
      checkIn: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toISOString().split('T')[0]
    });
    setSelectedMemberId('');
  };

  const filteredRecords = records.filter(r => 
    (r.memberName && r.memberName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (r.memberId && r.memberId.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Attendance & Check-in</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Live digital reception, timestamped check-ins, and active facility logs.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => onNavigate?.('member-billing-checkin')}
            className="px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center gap-1.5 shadow-xs"
          >
            <span>📲</span>
            <span>Digital QR Access Pass</span>
          </button>
        </div>
      </header>

      {/* Quick Check-in Bar */}
      <form onSubmit={handleCheckIn} className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row gap-4 items-center">
        <div className="flex-1 w-full space-y-1">
          <label className="text-xs font-bold text-slate-600 uppercase">Select Active Member for Check-in</label>
          <select 
            required
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:bg-white"
            value={selectedMemberId}
            onChange={e => setSelectedMemberId(e.target.value)}
          >
            <option value="">Search & Select Member...</option>
            {members.map(m => (
              <option key={m.id} value={m.id}>
                {m.fullName} ({m.id}) • {m.membershipType}
              </option>
            ))}
          </select>
        </div>
        <button 
          type="submit"
          disabled={!selectedMemberId}
          className={`w-full md:w-auto px-6 py-3 rounded-xl font-black text-sm transition-all shadow-md mt-auto ${
            selectedMemberId 
              ? 'bg-lime-500 text-slate-950 shadow-lime-500/25 hover:bg-lime-400 cursor-pointer' 
              : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
          }`}
        >
          Check-in Now
        </button>
      </form>

      {/* Filter and Table */}
      <div className="relative w-full">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input 
          type="text" 
          placeholder="Filter attendance records..." 
          className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-lime-500/40 text-sm shadow-xs"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/70">
                <th className="px-6 py-4">Record ID</th>
                <th className="px-6 py-4">Member Name</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Check-in Time</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-mono text-xs font-bold text-slate-700">{rec.id}</td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900 text-sm">{rec.memberName}</p>
                    <p className="text-[11px] text-slate-500">{rec.memberId}</p>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600">{rec.date}</td>
                  <td className="px-6 py-4 text-xs font-bold text-slate-900">{rec.checkIn}</td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                      Present
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => onDelete(rec.id)} className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                    </button>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-400 font-bold text-xs uppercase tracking-wider">
                    No attendance records for today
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

export default AttendanceManagement;
