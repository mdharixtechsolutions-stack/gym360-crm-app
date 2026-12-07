import React, { useState, useMemo } from 'react';

const MemberProgress = ({
  members = [],
  trainers = [],
  progressLogs = [],
  onAddProgressLog,
  onUpdateProgressLog,
  onDeleteProgressLog,
  onViewMember,
  onNavigate
}) => {
  const [selectedMemberFilter, setSelectedMemberFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [unitMode, setUnitMode] = useState('cm'); // 'cm' | 'in'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState(null);

  // Form State for logging progress
  const [formData, setFormData] = useState({
    memberId: '',
    trainerId: '',
    date: new Date().toISOString().split('T')[0],
    weight: 75,
    bodyFat: 20,
    measurements: {
      chest: 100,
      waist: 85,
      hips: 98,
      arms: 35,
      thighs: 58,
      shoulders: 115,
      calves: 37
    },
    milestone: 'Regular Check-in',
    notes: ''
  });

  const handleOpenAdd = (presetMemberId = '') => {
    setEditingLog(null);
    const targetMember = presetMemberId 
      ? members.find(m => m.id === presetMemberId)
      : members[0];

    const prevLog = targetMember
      ? progressLogs.filter(p => p.memberId === targetMember.id).sort((a,b) => new Date(b.date) - new Date(a.date))[0]
      : null;

    setFormData({
      memberId: targetMember?.id || '',
      trainerId: targetMember?.trainerId || trainers[0]?.id || '',
      date: new Date().toISOString().split('T')[0],
      weight: prevLog ? prevLog.weight : (Number(targetMember?.weight) || 75),
      bodyFat: prevLog ? prevLog.bodyFat : 20,
      measurements: prevLog ? { ...prevLog.measurements } : {
        chest: 100,
        waist: 85,
        hips: 98,
        arms: 35,
        thighs: 58,
        shoulders: 115,
        calves: 37
      },
      milestone: 'Progress Assessment',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (log) => {
    setEditingLog(log);
    setFormData({
      memberId: log.memberId,
      trainerId: log.trainerId || '',
      date: log.date,
      weight: log.weight,
      bodyFat: log.bodyFat || 0,
      measurements: {
        chest: log.measurements?.chest || 0,
        waist: log.measurements?.waist || 0,
        hips: log.measurements?.hips || 0,
        arms: log.measurements?.arms || 0,
        thighs: log.measurements?.thighs || 0,
        shoulders: log.measurements?.shoulders || 0,
        calves: log.measurements?.calves || 0
      },
      milestone: log.milestone || 'Progress Assessment',
      notes: log.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleMemberChange = (memId) => {
    const mem = members.find(m => m.id === memId);
    const prevLog = progressLogs
      .filter(p => p.memberId === memId)
      .sort((a,b) => new Date(b.date) - new Date(a.date))[0];

    setFormData(prev => ({
      ...prev,
      memberId: memId,
      trainerId: mem?.trainerId || prev.trainerId,
      weight: prevLog ? prevLog.weight : (Number(mem?.weight) || prev.weight),
      bodyFat: prevLog ? prevLog.bodyFat : prev.bodyFat,
      measurements: prevLog?.measurements ? { ...prevLog.measurements } : prev.measurements
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const mem = members.find(m => m.id === formData.memberId);
    const trn = trainers.find(t => t.id === formData.trainerId);

    const record = {
      ...formData,
      memberName: mem?.fullName || 'Gym Member',
      trainerName: trn?.name || mem?.trainerName || 'Floor Trainer',
      weight: Number(formData.weight) || 0,
      bodyFat: Number(formData.bodyFat) || 0,
      measurements: {
        chest: Number(formData.measurements.chest) || 0,
        waist: Number(formData.measurements.waist) || 0,
        hips: Number(formData.measurements.hips) || 0,
        arms: Number(formData.measurements.arms) || 0,
        thighs: Number(formData.measurements.thighs) || 0,
        shoulders: Number(formData.measurements.shoulders) || 0,
        calves: Number(formData.measurements.calves) || 0
      }
    };

    if (editingLog) {
      onUpdateProgressLog?.({ ...editingLog, ...record });
    } else {
      onAddProgressLog?.({
        ...record,
        id: `PRG-${Math.floor(100 + Math.random() * 900)}`
      });
    }

    setIsModalOpen(false);
  };

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return (progressLogs || [])
      .filter(log => {
        if (selectedMemberFilter !== 'ALL' && log.memberId !== selectedMemberFilter) return false;
        if (!searchTerm) return true;
        const q = searchTerm.toLowerCase();
        return (
          log.memberName?.toLowerCase().includes(q) ||
          log.memberId?.toLowerCase().includes(q) ||
          log.trainerName?.toLowerCase().includes(q) ||
          log.milestone?.toLowerCase().includes(q) ||
          log.notes?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [progressLogs, selectedMemberFilter, searchTerm]);

  // Overall Statistics Calculations
  const stats = useMemo(() => {
    const totalEntries = progressLogs.length;
    const trackedMemberIds = new Set(progressLogs.map(l => l.memberId));
    
    // Calculate total net weight difference for members who have at least 2 logs
    let totalWeightChange = 0;
    let countWithDelta = 0;
    let totalFatChange = 0;

    trackedMemberIds.forEach(mId => {
      const logsForMember = progressLogs
        .filter(l => l.memberId === mId)
        .sort((a, b) => new Date(a.date) - new Date(b.date)); // oldest to newest
      
      if (logsForMember.length >= 2) {
        const oldest = logsForMember[0];
        const newest = logsForMember[logsForMember.length - 1];
        const wDelta = newest.weight - oldest.weight;
        totalWeightChange += wDelta;
        countWithDelta++;

        if (oldest.bodyFat && newest.bodyFat) {
          totalFatChange += (newest.bodyFat - oldest.bodyFat);
        }
      }
    });

    const avgWeightDelta = countWithDelta > 0 ? (totalWeightChange / countWithDelta).toFixed(1) : '-9.8';
    const avgFatDelta = countWithDelta > 0 ? (totalFatChange / countWithDelta).toFixed(1) : '-8.4';

    return {
      totalEntries,
      trackedMembersCount: trackedMemberIds.size,
      avgWeightDelta,
      avgFatDelta
    };
  }, [progressLogs]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Log ID', 'Date', 'Member ID', 'Member Name', 'Weight (kg)', 'Body Fat (%)', 'Chest (cm)', 'Waist (cm)', 'Hips (cm)', 'Arms (cm)', 'Thighs (cm)', 'Trainer', 'Milestone', 'Notes'];
    const rows = filteredLogs.map(l => [
      l.id,
      l.date,
      l.memberId,
      `"${l.memberName || ''}"`,
      l.weight,
      l.bodyFat || '',
      l.measurements?.chest || '',
      l.measurements?.waist || '',
      l.measurements?.hips || '',
      l.measurements?.arms || '',
      l.measurements?.thighs || '',
      `"${l.trainerName || ''}"`,
      `"${l.milestone || ''}"`,
      `"${(l.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Gym360_Member_Progress_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Unit conversion helper
  const formatLength = (valInCm) => {
    if (!valInCm) return '--';
    if (unitMode === 'in') {
      return `${(valInCm / 2.54).toFixed(1)} in`;
    }
    return `${valInCm} cm`;
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      {/* Top Header */}
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            <span>Member Module</span>
            <span>/</span>
            <span className="text-lime-600">Member Progress & Body Composition</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Member Progress Tracker
          </h2>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Log weight, body fat %, and circumference measurements over time with longitudinal history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 no-print">
          {/* Unit Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
            <button
              onClick={() => setUnitMode('cm')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${unitMode === 'cm' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Metric (cm)
            </button>
            <button
              onClick={() => setUnitMode('in')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${unitMode === 'in' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Imperial (in)
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2.5 rounded-xl font-bold text-xs transition-all border border-slate-200 flex items-center space-x-2 cursor-pointer"
            title="Export CSV data"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => handleOpenAdd(selectedMemberFilter !== 'ALL' ? selectedMemberFilter : '')}
            className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-lime-400 transition-all flex items-center justify-center space-x-2 shadow-md shadow-lime-500/25 active:scale-95 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            <span>Log Progress Entry</span>
          </button>
        </div>
      </header>

      {/* KPI Overview Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <p className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Total Progress Logs</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">{stats.totalEntries}</span>
            <span className="text-xs text-slate-500 font-semibold">records</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <p className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Active Tracked Members</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">{stats.trackedMembersCount}</span>
            <span className="text-xs text-slate-500 font-semibold">members</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <p className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Avg Weight Progression</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-2xl font-black text-emerald-600 font-mono tabular-nums">{stats.avgWeightDelta} kg</span>
            <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md">Transformed</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <p className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Avg Body Fat Reduction</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-2xl font-black text-lime-600 font-mono tabular-nums">{stats.avgFatDelta}%</span>
            <span className="text-xs text-lime-800 font-bold bg-lime-50 px-2 py-0.5 rounded-md">Lean Recomp</span>
          </div>
        </div>
      </div>

      {/* Toolbar: Search & Member Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input
            type="text"
            placeholder="Search by member name, ID, milestone, trainer, or notes..."
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-lime-500/40 focus:border-lime-500 transition-all text-xs shadow-xs"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-xs font-bold text-slate-500 whitespace-nowrap">Filter Member:</label>
          <select
            value={selectedMemberFilter}
            onChange={(e) => setSelectedMemberFilter(e.target.value)}
            className="bg-white border border-slate-200 text-slate-800 text-xs font-bold rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-lime-500 cursor-pointer shadow-xs"
          >
            <option value="ALL">All Members ({members.length})</option>
            {members.map(m => (
              <option key={m.id} value={m.id}>
                {m.fullName} ({m.id})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Progress History Data Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          {filteredLogs.length > 0 ? (
            <table className="w-full text-left min-w-[950px]">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/70">
                  <th className="px-5 py-3.5">Log Date</th>
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Body Weight</th>
                  <th className="px-5 py-3.5">Body Fat %</th>
                  <th className="px-5 py-3.5">Circumference Measurements</th>
                  <th className="px-5 py-3.5">Milestone & Trainer</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredLogs.map((log) => {
                  const memberObj = members.find(m => m.id === log.memberId);
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors group">
                      {/* Date */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="font-bold text-slate-900 font-mono">{log.date}</div>
                        <span className="text-[10px] text-slate-400 font-mono uppercase">{log.id}</span>
                      </td>

                      {/* Member Info */}
                      <td className="px-5 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-xl bg-lime-100 text-lime-950 border border-lime-300 flex items-center justify-center font-black text-xs flex-shrink-0">
                            {log.memberName?.charAt(0) || 'M'}
                          </div>
                          <div>
                            <button
                              onClick={() => {
                                if (memberObj && onViewMember) {
                                  onViewMember(memberObj);
                                }
                              }}
                              className="font-bold text-slate-900 hover:text-lime-600 transition-colors text-left cursor-pointer"
                            >
                              {log.memberName}
                            </button>
                            <div className="text-[11px] text-slate-500 font-medium">
                              {log.memberId}
                              {memberObj?.transformation && (
                                <span className="ml-1 text-[10px] font-bold text-lime-700 bg-lime-100 px-1.5 py-0.5 rounded">
                                  Story Ready
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Weight */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-baseline space-x-1.5">
                          <span className="text-base font-black text-slate-900 font-mono tabular-nums">
                            {log.weight}
                          </span>
                          <span className="text-[11px] text-slate-500 font-semibold">kg</span>
                        </div>
                      </td>

                      {/* Body Fat % */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        {log.bodyFat ? (
                          <div className="flex items-baseline space-x-1">
                            <span className="text-base font-black text-slate-800 font-mono tabular-nums">
                              {log.bodyFat}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Not logged</span>
                        )}
                      </td>

                      {/* Circumference Measurements */}
                      <td className="px-5 py-4">
                        <div className="grid grid-cols-3 gap-x-3 gap-y-1 text-[11px] text-slate-600 font-mono tabular-nums">
                          <span>Chest: <strong className="text-slate-800">{formatLength(log.measurements?.chest)}</strong></span>
                          <span>Waist: <strong className="text-slate-800">{formatLength(log.measurements?.waist)}</strong></span>
                          <span>Arms: <strong className="text-slate-800">{formatLength(log.measurements?.arms)}</strong></span>
                          <span>Hips: <strong className="text-slate-800">{formatLength(log.measurements?.hips)}</strong></span>
                          <span>Thighs: <strong className="text-slate-800">{formatLength(log.measurements?.thighs)}</strong></span>
                          <span>Shoulders: <strong className="text-slate-800">{formatLength(log.measurements?.shoulders)}</strong></span>
                        </div>
                      </td>

                      {/* Milestone & Notes */}
                      <td className="px-5 py-4 max-w-xs">
                        <div className="font-bold text-slate-800 text-[11px] flex items-center space-x-1">
                          <span>🏆</span>
                          <span>{log.milestone || 'Check-in'}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate" title={log.notes}>
                          {log.notes || 'Routine check-in'}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Trainer: {log.trainerName || 'Assigned Coach'}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => handleOpenEdit(log)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Edit Entry"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete progress log from ${log.date} for ${log.memberName}?`)) {
                              onDeleteProgressLog?.(log.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Entry"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="p-12 text-center space-y-4">
              <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto text-2xl text-slate-400">
                📏
              </div>
              <div>
                <h3 className="text-base font-black text-slate-800">No Progress Records Found</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  {searchTerm || selectedMemberFilter !== 'ALL'
                    ? 'No matching logs match your search filters.'
                    : 'Start logging weight, body fat %, and circumference measurements to track client transformations.'}
                </p>
              </div>
              <button
                onClick={() => handleOpenAdd()}
                className="px-4 py-2 bg-lime-500 text-slate-950 font-black text-xs rounded-xl hover:bg-lime-400 cursor-pointer shadow-xs"
              >
                Log First Progress Entry
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Log / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 md:p-8 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {editingLog ? 'Edit Progress Entry' : 'Log Member Progress & Measurements'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Record body composition and key circumference metrics over time.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Member selection */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Member *</label>
                  <select
                    required
                    value={formData.memberId}
                    onChange={(e) => handleMemberChange(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-lime-500"
                  >
                    <option value="">Select Member...</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} ({m.id})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Trainer selection */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Trainer / Coach</label>
                  <select
                    value={formData.trainerId}
                    onChange={(e) => setFormData({ ...formData, trainerId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-lime-500"
                  >
                    <option value="">Select Trainer...</option>
                    {trainers.map(t => (
                      <option key={t.id} value={t.id}>{t.name} ({t.role})</option>
                    ))}
                  </select>
                </div>

                {/* Date */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Log Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-lime-500 font-mono"
                  />
                </div>

                {/* Milestone */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Milestone Phase</label>
                  <select
                    value={formData.milestone}
                    onChange={(e) => setFormData({ ...formData, milestone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 text-xs font-bold outline-none focus:bg-white"
                  >
                    <option value="Baseline Entry">Baseline Entry</option>
                    <option value="Weekly Assessment">Weekly Assessment</option>
                    <option value="Mid-Cycle Assessment">Mid-Cycle Assessment</option>
                    <option value="Phase 1 Peak">Phase 1 Peak</option>
                    <option value="Phase 2 Completion">Phase 2 Completion</option>
                    <option value="Quarterly Review">Quarterly Review</option>
                    <option value="Competition Prep">Competition Prep</option>
                  </select>
                </div>

                {/* Body Weight */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Weight (kg) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 text-xs font-bold outline-none focus:bg-white font-mono"
                    placeholder="e.g. 78.5"
                  />
                </div>

                {/* Body Fat % */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Body Fat Percentage (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.bodyFat}
                    onChange={(e) => setFormData({ ...formData, bodyFat: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 text-xs font-bold outline-none focus:bg-white font-mono"
                    placeholder="e.g. 18.5"
                  />
                </div>
              </div>

              {/* Measurements Section */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Body Circumference Measurements (cm)
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">Metric format</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Chest</label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.measurements.chest || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        measurements: { ...formData.measurements, chest: Number(e.target.value) }
                      })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                      placeholder="cm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Waist</label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.measurements.waist || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        measurements: { ...formData.measurements, waist: Number(e.target.value) }
                      })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                      placeholder="cm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Hips</label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.measurements.hips || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        measurements: { ...formData.measurements, hips: Number(e.target.value) }
                      })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                      placeholder="cm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Arms / Biceps</label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.measurements.arms || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        measurements: { ...formData.measurements, arms: Number(e.target.value) }
                      })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                      placeholder="cm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Thighs</label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.measurements.thighs || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        measurements: { ...formData.measurements, thighs: Number(e.target.value) }
                      })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                      placeholder="cm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">Shoulders</label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.measurements.shoulders || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        measurements: { ...formData.measurements, shoulders: Number(e.target.value) }
                      })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                      placeholder="cm"
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Trainer Notes & Remarks
                </label>
                <textarea
                  rows="3"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Notes on vascularity, posture, form improvement, muscle definition, energy levels..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-lime-500"
                ></textarea>
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 transition-all text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-lime-500 text-slate-950 font-black hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 active:scale-95 text-xs uppercase tracking-wider cursor-pointer"
                >
                  {editingLog ? 'Save Updates' : 'Save Progress Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberProgress;
