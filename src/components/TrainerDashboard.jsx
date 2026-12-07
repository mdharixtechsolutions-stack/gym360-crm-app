import React, { useState, useMemo } from 'react';

const TrainerDashboard = ({
  trainers = [],
  members = [],
  initialSchedules = [],
  initialLogs = [],
  onUpdateMember,
  onNavigate
}) => {
  // Active Trainer Filter (Default to the first trainer if available)
  const [selectedTrainerId, setSelectedTrainerId] = useState(trainers[0]?.id || 'TRN-101');
  const [activeTab, setActiveTab] = useState('clients'); // 'clients' | 'progress' | 'schedule'
  const [searchQuery, setSearchQuery] = useState('');

  // Schedules and Workout Progress state
  const [schedules, setSchedules] = useState(initialSchedules);
  const [workoutLogs, setWorkoutLogs] = useState(initialLogs);

  // Selected Client for Detailed Progress View
  const [selectedClientId, setSelectedClientId] = useState(members[0]?.id || 'MEM-101');

  // Modals
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assigningMember, setAssigningMember] = useState(null);
  const [targetTrainerId, setTargetTrainerId] = useState('');

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({
    trainerId: '',
    memberId: '',
    dayOfWeek: 'Monday',
    date: new Date().toISOString().split('T')[0],
    timeSlot: '07:00 AM - 08:00 AM',
    sessionType: '1-on-1 Personal Training',
    focusArea: 'Upper Body Hypertrophy',
    notes: ''
  });

  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [logForm, setLogForm] = useState({
    memberId: '',
    sessionTitle: '',
    bodyWeight: '',
    adherenceScore: 95,
    exercises: [
      { name: 'Barbell Back Squat', sets: 4, reps: '8', weight: '120 kg', rpe: 8 }
    ],
    trainerFeedback: '',
    clientNotes: ''
  });

  const [selectedDayFilter, setSelectedDayFilter] = useState('All'); // 'All' | 'Monday' | 'Tuesday' etc.
  const [scheduleViewMode, setScheduleViewMode] = useState('calendar'); // 'calendar' | 'table'
  const [draggedSlot, setDraggedSlot] = useState(null);
  const [dragOverCell, setDragOverCell] = useState(null);
  const [scheduleNotice, setScheduleNotice] = useState('');

  // Current active trainer profile
  const currentTrainer = useMemo(() => {
    return trainers.find((t) => t.id === selectedTrainerId) || trainers[0] || {
      id: 'TRN-101',
      name: 'Vikram Singh',
      role: 'Head Strength Coach',
      shift: '06:00 AM - 02:00 PM',
      specialization: ['Powerlifting', 'Hypertrophy']
    };
  }, [trainers, selectedTrainerId]);

  // Clients assigned to this trainer (or all if specified)
  const assignedClients = useMemo(() => {
    return members.filter((m) => {
      const isAssigned = selectedTrainerId === 'ALL' ? true : m.trainerId === selectedTrainerId;
      if (!isAssigned) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        m.fullName?.toLowerCase().includes(q) ||
        m.id?.toLowerCase().includes(q) ||
        m.goal?.toLowerCase().includes(q) ||
        m.membershipType?.toLowerCase().includes(q)
      );
    });
  }, [members, selectedTrainerId, searchQuery]);

  // Schedules filtered by selected trainer
  const filteredSchedules = useMemo(() => {
    return schedules.filter((s) => {
      const matchTrainer = selectedTrainerId === 'ALL' ? true : s.trainerId === selectedTrainerId;
      if (!matchTrainer) return false;
      if (selectedDayFilter === 'All') return true;
      return s.dayOfWeek === selectedDayFilter;
    });
  }, [schedules, selectedTrainerId, selectedDayFilter]);

  // Active client object for progress view
  const currentClient = useMemo(() => {
    return members.find((m) => m.id === selectedClientId) || assignedClients[0] || members[0];
  }, [members, selectedClientId, assignedClients]);

  // Workout logs for current client
  const clientLogs = useMemo(() => {
    return workoutLogs.filter((l) => l.memberId === currentClient?.id);
  }, [workoutLogs, currentClient]);

  // Metrics summary
  const totalAssignedClients = assignedClients.length;
  const scheduledSessionsCount = filteredSchedules.filter((s) => s.status === 'Scheduled').length;
  const completedSessionsCount = filteredSchedules.filter((s) => s.status === 'Completed').length;
  const averageAdherence = assignedClients.length > 0 ? 94 : 0;

  // Handler: Assign / Reassign Client
  const handleOpenAssignModal = (member) => {
    setAssigningMember(member);
    setTargetTrainerId(member.trainerId || selectedTrainerId);
    setIsAssignModalOpen(true);
  };

  const handleSaveAssignment = (e) => {
    e.preventDefault();
    if (!assigningMember) return;
    const trainerObj = trainers.find((t) => t.id === targetTrainerId);
    const updatedMember = {
      ...assigningMember,
      trainerId: targetTrainerId,
      trainerName: trainerObj ? trainerObj.name : 'General Floor'
    };
    onUpdateMember?.(updatedMember);
    setIsAssignModalOpen(false);
    setAssigningMember(null);
  };

  // Handler: Open Add / Edit Schedule
  const handleOpenAddSchedule = () => {
    setEditingSchedule(null);
    setScheduleForm({
      trainerId: currentTrainer?.id || 'TRN-101',
      memberId: assignedClients[0]?.id || members[0]?.id || '',
      dayOfWeek: 'Monday',
      date: new Date().toISOString().split('T')[0],
      timeSlot: '07:00 AM - 08:00 AM',
      sessionType: '1-on-1 Personal Training',
      focusArea: 'Strength & Hypertrophy',
      notes: ''
    });
    setIsScheduleModalOpen(true);
  };

  const handleOpenEditSchedule = (sched) => {
    setEditingSchedule(sched);
    setScheduleForm({
      trainerId: sched.trainerId,
      memberId: sched.memberId,
      dayOfWeek: sched.dayOfWeek || 'Monday',
      date: sched.date || new Date().toISOString().split('T')[0],
      timeSlot: sched.timeSlot,
      sessionType: sched.sessionType,
      focusArea: sched.focusArea,
      notes: sched.notes || ''
    });
    setIsScheduleModalOpen(true);
  };

  const handleSaveSchedule = (e) => {
    e.preventDefault();
    const trainerObj = trainers.find((t) => t.id === scheduleForm.trainerId) || currentTrainer;
    const memberObj = members.find((m) => m.id === scheduleForm.memberId);

    if (editingSchedule) {
      setSchedules((prev) =>
        prev.map((s) =>
          s.id === editingSchedule.id
            ? {
                ...s,
                ...scheduleForm,
                trainerName: trainerObj?.name || s.trainerName,
                memberName: memberObj?.fullName || s.memberName
              }
            : s
        )
      );
    } else {
      const newSlot = {
        id: `SCHED-${Math.floor(100 + Math.random() * 900)}`,
        ...scheduleForm,
        trainerName: trainerObj?.name || 'Assigned Coach',
        memberName: memberObj?.fullName || 'Client',
        status: 'Scheduled'
      };
      setSchedules((prev) => [newSlot, ...prev]);
    }
    setIsScheduleModalOpen(false);
  };

  const handleToggleScheduleStatus = (scheduleId, newStatus) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === scheduleId ? { ...s, status: newStatus } : s))
    );
  };

  const handleDeleteSchedule = (scheduleId) => {
    setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
  };

  // Drag and Drop Interactive Calendar Handlers
  const handleDragStart = (e, slot) => {
    setDraggedSlot(slot);
    e.dataTransfer.setData('text/plain', slot.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, cellKey) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCell !== cellKey) {
      setDragOverCell(cellKey);
    }
  };

  const handleDragLeave = () => {
    setDragOverCell(null);
  };

  const handleDrop = (e, targetDay, targetTimeSlot) => {
    e.preventDefault();
    setDragOverCell(null);
    if (!draggedSlot) return;

    setSchedules((prev) =>
      prev.map((s) =>
        s.id === draggedSlot.id
          ? {
              ...s,
              dayOfWeek: targetDay,
              timeSlot: targetTimeSlot
            }
          : s
      )
    );

    setScheduleNotice(`✓ Rescheduled ${draggedSlot.memberName} to ${targetDay} (${targetTimeSlot})`);
    setTimeout(() => setScheduleNotice(''), 4500);
    setDraggedSlot(null);
  };

  const handleAddSlotAtCell = (day, timeSlot) => {
    setEditingSchedule(null);
    setScheduleForm({
      trainerId: selectedTrainerId === 'ALL' ? (trainers[0]?.id || '') : selectedTrainerId,
      memberId: members[0]?.id || '',
      dayOfWeek: day,
      date: new Date().toISOString().split('T')[0],
      timeSlot: timeSlot,
      sessionType: 'One-on-One PT',
      focusArea: 'Strength & Hypertrophy',
      notes: ''
    });
    setIsScheduleModalOpen(true);
  };

  // Handler: Log Workout Session
  const handleOpenLogModal = (member) => {
    const target = member || currentClient;
    setLogForm({
      memberId: target?.id || '',
      sessionTitle: `${target?.goal || 'General'} Progression Session`,
      bodyWeight: target?.weight || 75,
      adherenceScore: 95,
      exercises: [
        { name: 'Barbell Back Squat', sets: 4, reps: '8', weight: '120 kg', rpe: 8 },
        { name: 'Romanian Deadlift', sets: 3, reps: '10', weight: '85 kg', rpe: 8 }
      ],
      trainerFeedback: 'Strong execution and controlled eccentric phase.',
      clientNotes: 'Felt well-recovered; energy was solid.'
    });
    setIsLogModalOpen(true);
  };

  const handleAddExerciseRow = () => {
    setLogForm((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        { name: 'Exercise Name', sets: 3, reps: '10', weight: '50 kg', rpe: 8 }
      ]
    }));
  };

  const handleRemoveExerciseRow = (index) => {
    setLogForm((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== index)
    }));
  };

  const handleExerciseChange = (index, field, value) => {
    setLogForm((prev) => {
      const nextExercises = [...prev.exercises];
      nextExercises[index] = { ...nextExercises[index], [field]: value };
      return { ...prev, exercises: nextExercises };
    });
  };

  const handleSaveWorkoutLog = (e) => {
    e.preventDefault();
    const mem = members.find((m) => m.id === logForm.memberId) || currentClient;
    const newLog = {
      id: `LOG-${Math.floor(200 + Math.random() * 800)}`,
      memberId: logForm.memberId,
      memberName: mem?.fullName || 'Client',
      trainerId: currentTrainer?.id,
      trainerName: currentTrainer?.name,
      date: new Date().toISOString().split('T')[0],
      sessionTitle: logForm.sessionTitle || 'Strength Session',
      bodyWeight: Number(logForm.bodyWeight) || mem?.weight || 70,
      adherenceScore: Number(logForm.adherenceScore) || 95,
      exercises: logForm.exercises,
      trainerFeedback: logForm.trainerFeedback,
      clientNotes: logForm.clientNotes
    };

    setWorkoutLogs((prev) => [newLog, ...prev]);
    setIsLogModalOpen(false);

    // If client weight was updated, update member state
    if (logForm.bodyWeight && mem) {
      onUpdateMember?.({
        ...mem,
        weight: Number(logForm.bodyWeight)
      });
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-300">
      {/* Header with Breadcrumb & Primary Actions */}
      <header className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>Staff Portal</span>
            <span aria-hidden="true">·</span>
            <span>Coaching Operations</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-slate-800">{currentTrainer.name}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Trainer Coaching Dashboard
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Manage assigned athlete rosters, track multi-lift progressive overload, and synchronize weekly training slots.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Trainer Switcher Dropdown */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Coach:</span>
            <select
              value={selectedTrainerId}
              onChange={(e) => setSelectedTrainerId(e.target.value)}
              className="bg-transparent text-sm font-black text-slate-900 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Coaches Roster</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.role})
                </option>
              ))}
            </select>
          </div>

          {/* Quick Action Buttons */}
          <button
            onClick={() => onNavigate?.('member-progress')}
            className="bg-slate-100 text-slate-800 border border-slate-200 px-3.5 py-2.5 rounded-xl font-bold text-xs hover:bg-slate-200 transition-all flex items-center gap-1.5 shadow-xs active:scale-95 cursor-pointer"
            title="Open Member Progress & Measurements Tracker"
          >
            <span>📏</span>
            <span>Member Progress</span>
          </button>

          <button
            onClick={() => onNavigate?.('ai-workout-generator')}
            className="bg-emerald-600 text-white px-3.5 py-2.5 rounded-xl font-bold text-xs hover:bg-emerald-500 transition-all flex items-center gap-1.5 shadow-xs active:scale-95"
            title="Generate AI Workout via Gemini"
          >
            <span>🧠</span>
            <span>AI Workout Gen</span>
          </button>

          <button
            onClick={() => handleOpenLogModal(currentClient)}
            className="bg-slate-900 text-white px-4 py-2.5 rounded-xl font-bold text-xs hover:bg-slate-800 transition-all flex items-center gap-2 shadow-xs active:scale-95"
          >
            <span>✍️</span>
            <span>Log Workout</span>
          </button>

          <button
            onClick={handleOpenAddSchedule}
            className="bg-lime-500 text-slate-950 px-4 py-2.5 rounded-xl font-black text-xs hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 flex items-center gap-2 active:scale-95"
          >
            <span>📅</span>
            <span>Book Training Slot</span>
          </button>
        </div>
      </header>

      {/* KPI Metric Cards with Distinct Auto360 Soft Colors */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 border border-blue-200 text-blue-700 p-5 rounded-3xl shadow-xs hover:shadow-md transition-all">
          <p className="text-xs font-black text-blue-700 uppercase tracking-wider">Assigned Clients</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-blue-900 font-mono tabular-nums">
              {totalAssignedClients}
            </span>
            <span className="text-xs text-blue-600 font-bold">Active Athletes</span>
          </div>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-5 rounded-3xl shadow-xs hover:shadow-md transition-all">
          <p className="text-xs font-black text-emerald-700 uppercase tracking-wider">Scheduled Slots</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-emerald-900 font-mono tabular-nums">
              {scheduledSessionsCount}
            </span>
            <span className="text-xs text-emerald-600 font-bold">Upcoming</span>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 text-amber-700 p-5 rounded-3xl shadow-xs hover:shadow-md transition-all">
          <p className="text-xs font-black text-amber-700 uppercase tracking-wider">Completed Sessions</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-amber-900 font-mono tabular-nums">
              {completedSessionsCount}
            </span>
            <span className="text-xs text-amber-700 font-bold">Verified Done</span>
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 text-purple-700 p-5 rounded-3xl shadow-xs hover:shadow-md transition-all">
          <p className="text-xs font-black text-purple-700 uppercase tracking-wider">Client Adherence</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-purple-900 font-mono tabular-nums">
              {averageAdherence}%
            </span>
            <span className="text-xs text-purple-600 font-bold">Weekly Target</span>
          </div>
        </div>
      </div>

      {/* Notice Toast */}
      {scheduleNotice && (
        <div className="p-4 bg-emerald-50 border-2 border-emerald-500 rounded-2xl text-emerald-950 font-bold text-xs flex items-center justify-between animate-in slide-in-from-top">
          <div className="flex items-center space-x-2">
            <span>📅</span>
            <span>{scheduleNotice}</span>
          </div>
          <button onClick={() => setScheduleNotice('')} className="text-emerald-700 hover:text-emerald-950">✕</button>
        </div>
      )}

      {/* Segmented Control Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-2.5 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setActiveTab('clients')}
            className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all ${
              activeTab === 'clients'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            👥 Assigned Clients ({assignedClients.length})
          </button>
          <button
            onClick={() => setActiveTab('progress')}
            className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all ${
              activeTab === 'progress'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📈 Workout Progress ({currentClient?.fullName?.split(' ')[0] || 'Client'})
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all ${
              activeTab === 'schedule'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🗓️ Training Schedule ({filteredSchedules.length})
          </button>
        </div>

        {activeTab === 'clients' && (
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Search clients by name, goal, ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-lime-500/30"
            />
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDayFilter(day)}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  selectedDayFilter === day
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TAB 1: ASSIGNED CLIENTS */}
      {activeTab === 'clients' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignedClients.map((client) => {
              const clientNextSession = schedules.find(
                (s) => s.memberId === client.id && s.status === 'Scheduled'
              );

              return (
                <div
                  key={client.id}
                  className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs hover:shadow-md hover:border-lime-500/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header with unboxed metadata */}
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-bold">{client.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{client.membershipType}</span>
                        </div>
                        <h3 className="text-lg font-black text-slate-900 mt-1">
                          {client.fullName}
                        </h3>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-lime-100 text-lime-950 font-black text-base flex items-center justify-center border border-lime-200">
                        {client.fullName?.charAt(0)}
                      </div>
                    </div>

                    {/* Goal & Fitness Target */}
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 mb-4 space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Primary Athletic Goal
                      </p>
                      <p className="text-sm font-bold text-slate-900">
                        {client.goal || 'General Health & Conditioning'}
                      </p>
                    </div>

                    {/* Stats Matrix */}
                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 text-center text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Weight</span>
                        <span className="font-black text-slate-800 font-mono tabular-nums">
                          {client.weight ? `${client.weight} kg` : 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Height</span>
                        <span className="font-black text-slate-800 font-mono tabular-nums">
                          {client.height ? `${client.height} cm` : 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Adherence</span>
                        <span className="font-black text-emerald-600 font-mono tabular-nums">96%</span>
                      </div>
                    </div>

                    {/* Upcoming Session Indicator */}
                    <div className="mt-3 text-xs text-slate-600">
                      {clientNextSession ? (
                        <p className="flex items-center gap-1.5 text-lime-800 font-medium">
                          <span>⏱️ Next:</span>
                          <span className="font-bold">{clientNextSession.dayOfWeek} ({clientNextSession.timeSlot})</span>
                        </p>
                      ) : (
                        <p className="text-slate-400 italic">No upcoming session booked this week</p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedClientId(client.id);
                        setActiveTab('progress');
                      }}
                      className="flex-1 py-2 px-3 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors text-center"
                    >
                      View Progress
                    </button>
                    <button
                      onClick={() => handleOpenLogModal(client)}
                      className="py-2 px-3 bg-lime-100 text-lime-950 rounded-xl text-xs font-black hover:bg-lime-200 transition-colors"
                      title="Log Workout"
                    >
                      Log
                    </button>
                    <button
                      onClick={() => handleOpenAssignModal(client)}
                      className="py-2 px-2.5 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors"
                      title="Reassign Trainer"
                    >
                      Coach ⚙️
                    </button>
                  </div>
                </div>
              );
            })}

            {assignedClients.length === 0 && (
              <div className="col-span-full bg-white p-12 rounded-3xl border border-slate-200/90 text-center">
                <p className="text-sm font-bold text-slate-700">No clients assigned to this coach yet.</p>
                <p className="text-xs text-slate-400 mt-1">Select an unassigned member from the main database to link with this trainer.</p>
                <button
                  onClick={() => handleOpenAssignModal(members[0])}
                  className="mt-4 px-4 py-2 bg-lime-500 text-slate-950 font-black text-xs rounded-xl hover:bg-lime-400"
                >
                  Assign Client
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: WORKOUT PROGRESS & LIFTS */}
      {activeTab === 'progress' && (
        <div className="space-y-6">
          {/* Client Selector Banner */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-900 text-lime-400 font-black text-xl flex items-center justify-center">
                {currentClient?.fullName?.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono">{currentClient?.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>Goal: {currentClient?.goal}</span>
                  <span aria-hidden="true">·</span>
                  <span>Coach: {currentClient?.trainerName || currentTrainer.name}</span>
                </div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  {currentClient?.fullName}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-900 outline-none"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    Switch Client: {m.fullName} ({m.goal?.slice(0, 20)}...)
                  </option>
                ))}
              </select>

              <button
                onClick={() => handleOpenLogModal(currentClient)}
                className="bg-lime-500 text-slate-950 px-4 py-2.5 rounded-xl font-black text-xs hover:bg-lime-400 transition-all flex items-center gap-1.5 shadow-sm"
              >
                <span>➕</span>
                <span>Log New Session</span>
              </button>
            </div>
          </div>

          {/* Strength Progression & Key Milestones */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Key Lift Progression & Strength Benchmarks
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tracked progressive overload across baseline vs current 1RM/Working Sets.
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">
                Overall Strength Index: +18.4%
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {[
                { name: 'Barbell Back Squat', baseline: 140, current: 160, target: 180, unit: 'kg' },
                { name: 'Competition Bench Press', baseline: 110, current: 125, target: 140, unit: 'kg' },
                { name: 'Conventional Deadlift', baseline: 185, current: 210, target: 240, unit: 'kg' }
              ].map((lift) => {
                const percentGained = Math.round(((lift.current - lift.baseline) / lift.baseline) * 100);
                const progressToTarget = Math.round(
                  ((lift.current - lift.baseline) / (lift.target - lift.baseline)) * 100
                );

                return (
                  <div key={lift.name} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-black text-slate-900">{lift.name}</span>
                      <span className="text-xs font-mono font-black text-emerald-600">
                        +{percentGained}%
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Baseline</span>
                        <span className="font-mono text-xs font-bold text-slate-600">
                          {lift.baseline} {lift.unit}
                        </span>
                      </div>
                      <div className="space-y-0.5 text-center">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Current Working</span>
                        <span className="font-mono text-base font-black text-slate-900">
                          {lift.current} {lift.unit}
                        </span>
                      </div>
                      <div className="space-y-0.5 text-right">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Cycle Target</span>
                        <span className="font-mono text-xs font-bold text-slate-700">
                          {lift.target} {lift.unit}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-lime-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(10, progressToTarget))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detailed Workout Session History */}
          <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Logged Workout Sessions & Performance Breakdown
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verified exercise logs, working volume, and coach feedback remarks.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {clientLogs.map((log) => (
                <div key={log.id} className="p-6 space-y-4 hover:bg-slate-50/60 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                        <span className="font-bold text-slate-800">{log.sessionTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span>Date: {log.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>Coach: {log.trainerName}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-bold text-slate-700">
                        Bodyweight: <strong className="font-mono text-slate-900">{log.bodyWeight} kg</strong>
                      </span>
                      <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                        Adherence: {log.adherenceScore}%
                      </span>
                    </div>
                  </div>

                  {/* Exercises Table */}
                  <div className="overflow-x-auto rounded-xl border border-slate-100">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100/70 text-slate-500 font-bold uppercase text-[10px]">
                        <tr>
                          <th className="px-4 py-2.5">Exercise Movement</th>
                          <th className="px-4 py-2.5">Sets</th>
                          <th className="px-4 py-2.5">Reps</th>
                          <th className="px-4 py-2.5">Load / Weight</th>
                          <th className="px-4 py-2.5">RPE Intensity</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {log.exercises.map((ex, i) => (
                          <tr key={i} className="hover:bg-slate-50">
                            <td className="px-4 py-2.5 font-bold text-slate-900">{ex.name}</td>
                            <td className="px-4 py-2.5 font-mono text-slate-700">{ex.sets}</td>
                            <td className="px-4 py-2.5 font-mono text-slate-700">{ex.reps}</td>
                            <td className="px-4 py-2.5 font-mono font-bold text-slate-900">{ex.weight}</td>
                            <td className="px-4 py-2.5 font-mono text-lime-800 font-bold">RPE {ex.rpe || 8}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Feedback Notes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Coach Evaluation</span>
                      <p className="text-slate-800 mt-0.5">{log.trainerFeedback || 'Execution was within target RPE.'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Athlete Subjective Notes</span>
                      <p className="text-slate-600 mt-0.5">{log.clientNotes || 'Normal session fatigue.'}</p>
                    </div>
                  </div>
                </div>
              ))}

              {clientLogs.length === 0 && (
                <div className="p-12 text-center">
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                    No workout sessions recorded for {currentClient?.fullName} yet.
                  </p>
                  <button
                    onClick={() => handleOpenLogModal(currentClient)}
                    className="mt-3 px-4 py-2 bg-lime-500 text-slate-950 font-black text-xs rounded-xl hover:bg-lime-400"
                  >
                    Log First Workout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TRAINING SCHEDULE */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
            {/* Header with View Toggle and Actions */}
            <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-lime-600 font-black text-xl">🗓️</span>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">
                    Client Training Schedule & Shift Grid
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Drag and drop appointment cards to dynamically reschedule client training slots across days & times.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* View Mode Switch */}
                <div className="flex bg-slate-200/70 p-1 rounded-xl text-xs font-black">
                  <button
                    onClick={() => setScheduleViewMode('calendar')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5 ${
                      scheduleViewMode === 'calendar'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>📅</span>
                    <span>Drag & Drop Calendar</span>
                  </button>
                  <button
                    onClick={() => setScheduleViewMode('table')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5 ${
                      scheduleViewMode === 'table'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>📋</span>
                    <span>Table Roster</span>
                  </button>
                </div>

                <button
                  onClick={handleOpenAddSchedule}
                  className="bg-lime-500 text-slate-950 px-4 py-2 rounded-xl font-black text-xs hover:bg-lime-400 transition-all flex items-center gap-1.5 shadow-md shadow-lime-500/25 active:scale-95 cursor-pointer"
                >
                  <span>➕</span>
                  <span>Add Training Slot</span>
                </button>
              </div>
            </div>

            {/* 1. INTERACTIVE DRAG-AND-DROP CALENDAR VIEW */}
            {scheduleViewMode === 'calendar' && (
              <div className="p-4 md:p-6 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold px-2">
                  <span className="flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse"></span>
                    <span>Drag any appointment card and drop it into a new day or time column</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">7 Days × 7 Shifts</span>
                </div>

                <div className="overflow-x-auto pb-4">
                  <div className="min-w-[1000px]">
                    {/* Days Header */}
                    <div className="grid grid-cols-8 gap-2 mb-2 text-center text-xs font-black uppercase tracking-wider text-slate-600">
                      <div className="p-2.5 bg-slate-100 rounded-xl text-slate-400 font-mono text-[10px] flex items-center justify-center">
                        TIME SLOT
                      </div>
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                        <div
                          key={day}
                          className={`p-2.5 rounded-xl border ${
                            selectedDayFilter === day || selectedDayFilter === 'All'
                              ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          <span>{day.slice(0, 3)}</span>
                          <span className="hidden sm:inline">{day.slice(3)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Time Slots Matrix */}
                    {[
                      '06:00 AM - 07:30 AM',
                      '08:00 AM - 09:30 AM',
                      '10:00 AM - 11:30 AM',
                      '02:00 PM - 03:30 PM',
                      '04:00 PM - 05:30 PM',
                      '06:00 PM - 07:30 PM',
                      '08:00 PM - 09:30 PM'
                    ].map((timeWindow) => (
                      <div key={timeWindow} className="grid grid-cols-8 gap-2 mb-2">
                        {/* Time Label Column */}
                        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-center items-center text-center">
                          <span className="text-[11px] font-black font-mono text-slate-800 leading-tight">
                            {timeWindow.split(' - ')[0]}
                          </span>
                          <span className="text-[9px] font-mono text-slate-400">
                            to {timeWindow.split(' - ')[1]}
                          </span>
                        </div>

                        {/* 7 Days Drop Cells */}
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                          const cellKey = `${day}__${timeWindow}`;
                          const isDragOver = dragOverCell === cellKey;

                          // Find matching slots
                          const matchingSlots = schedules.filter((s) => {
                            const matchTrainer = selectedTrainerId === 'ALL' ? true : s.trainerId === selectedTrainerId;
                            if (!matchTrainer) return false;
                            const matchDay = s.dayOfWeek?.toLowerCase() === day.toLowerCase();
                            // match time slot or prefix
                            const matchTime = s.timeSlot === timeWindow || s.timeSlot?.slice(0, 5) === timeWindow.slice(0, 5);
                            return matchDay && matchTime;
                          });

                          return (
                            <div
                              key={day}
                              onDragOver={(e) => handleDragOver(e, cellKey)}
                              onDragLeave={handleDragLeave}
                              onDrop={(e) => handleDrop(e, day, timeWindow)}
                              className={`min-h-[110px] p-2 rounded-2xl border transition-all flex flex-col justify-between group ${
                                isDragOver
                                  ? 'bg-lime-50/90 border-2 border-lime-500 scale-[1.02] shadow-md shadow-lime-500/20'
                                  : matchingSlots.length > 0
                                  ? 'bg-slate-50/60 border-slate-200/80 hover:border-slate-300'
                                  : 'bg-white border-dashed border-slate-200/70 hover:bg-slate-50/50'
                              }`}
                            >
                              {/* Cards List in this Cell */}
                              <div className="space-y-1.5 flex-1">
                                {matchingSlots.map((slot) => {
                                  const isCompleted = slot.status === 'Completed';
                                  return (
                                    <div
                                      key={slot.id}
                                      draggable={true}
                                      onDragStart={(e) => handleDragStart(e, slot)}
                                      className={`p-2.5 rounded-xl border text-xs shadow-xs select-none transition-all cursor-grab active:cursor-grabbing hover:scale-[1.02] ${
                                        isCompleted
                                          ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
                                          : 'bg-white border-lime-300 hover:border-lime-500 shadow-sm shadow-lime-500/10'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between mb-1">
                                        <span className="font-black text-slate-900 truncate max-w-[90px]" title={slot.memberName}>
                                          {slot.memberName}
                                        </span>
                                        <span className="text-[9px] font-mono font-bold text-slate-400">
                                          {slot.memberId?.replace('MEM-', '')}
                                        </span>
                                      </div>

                                      <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-bold text-lime-900 bg-lime-100 px-1.5 py-0.5 rounded truncate max-w-[80px]">
                                          {slot.focusArea}
                                        </span>
                                        <div className="flex items-center space-x-1">
                                          {!isCompleted ? (
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleToggleScheduleStatus(slot.id, 'Completed');
                                              }}
                                              className="text-[9px] font-bold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-1 rounded cursor-pointer"
                                              title="Mark Completed"
                                            >
                                              ✓
                                            </button>
                                          ) : (
                                            <span className="text-[9px] font-bold text-emerald-600">✓ Done</span>
                                          )}
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleDeleteSchedule(slot.id);
                                            }}
                                            className="text-[10px] text-slate-300 hover:text-red-500 font-bold px-1"
                                            title="Remove Slot"
                                          >
                                            ✕
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}

                                {matchingSlots.length === 0 && !isDragOver && (
                                  <div className="h-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                      type="button"
                                      onClick={() => handleAddSlotAtCell(day, timeWindow)}
                                      className="text-[10px] font-bold text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-lg transition-all"
                                    >
                                      + Book Slot
                                    </button>
                                  </div>
                                )}

                                {isDragOver && (
                                  <div className="h-full flex items-center justify-center text-[11px] font-black text-lime-700 animate-pulse">
                                    Drop to Reschedule 🎯
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. TABLE ROSTER VIEW FALLBACK */}
            {scheduleViewMode === 'table' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[750px]">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/70">
                      <th className="px-6 py-4">Day & Date</th>
                      <th className="px-6 py-4">Time Window</th>
                      <th className="px-6 py-4">Client</th>
                      <th className="px-6 py-4">Session Focus</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSchedules.map((slot) => {
                      const isCompleted = slot.status === 'Completed';

                      return (
                        <tr key={slot.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-900 text-sm">
                            <p>{slot.dayOfWeek}</p>
                            <span className="text-[11px] text-slate-400 font-mono font-normal">
                              {slot.date}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-mono font-bold text-slate-800 text-xs">
                            {slot.timeSlot}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-bold text-slate-900 text-sm">{slot.memberName}</p>
                            <span className="text-[11px] text-slate-400 font-mono">{slot.memberId}</span>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-700 font-semibold max-w-[200px]">
                            {slot.focusArea}
                            {slot.notes && (
                              <p className="text-[11px] text-slate-400 font-normal italic truncate">
                                {slot.notes}
                              </p>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[11px] text-slate-600 font-medium">
                              {slot.sessionType}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                                isCompleted
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-lime-50 text-lime-900 border-lime-300'
                              }`}
                            >
                              {slot.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                            {!isCompleted && (
                              <button
                                onClick={() => handleToggleScheduleStatus(slot.id, 'Completed')}
                                className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold hover:bg-emerald-200 transition-colors cursor-pointer"
                                title="Mark Session Completed"
                              >
                                ✓ Done
                              </button>
                            )}
                            <button
                              onClick={() => handleOpenEditSchedule(slot)}
                              className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 cursor-pointer"
                              title="Edit Slot"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                            </button>
                            <button
                              onClick={() => handleDeleteSchedule(slot.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                              title="Cancel Slot"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredSchedules.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-16 text-center text-slate-400 font-bold text-xs uppercase tracking-wider">
                          No training slots found for the selected day/coach.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 1: REASSIGN / ASSIGN CLIENT */}
      {isAssignModalOpen && assigningMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Assign Coach</h3>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveAssignment} className="p-6 space-y-4">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Athlete</span>
                <p className="text-base font-black text-slate-900">{assigningMember.fullName}</p>
                <p className="text-xs text-slate-500">{assigningMember.membershipType} · Goal: {assigningMember.goal}</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Select Assigned Coach</label>
                <select
                  value={targetTrainerId}
                  onChange={(e) => setTargetTrainerId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none font-bold"
                >
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-xs hover:bg-lime-400 shadow-md shadow-lime-500/25"
                >
                  Save Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD / EDIT TRAINING SCHEDULE */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">
                {editingSchedule ? 'Update Training Slot' : 'Book Training Slot'}
              </h3>
              <button
                onClick={() => setIsScheduleModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveSchedule} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Assigned Coach</label>
                  <select
                    value={scheduleForm.trainerId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, trainerId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none font-bold"
                  >
                    {trainers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Athlete / Client</label>
                  <select
                    value={scheduleForm.memberId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, memberId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none font-bold"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Day of Week</label>
                  <select
                    value={scheduleForm.dayOfWeek}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, dayOfWeek: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none"
                  >
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Date</label>
                  <input
                    type="date"
                    value={scheduleForm.date}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Time Slot</label>
                  <input
                    required
                    placeholder="e.g. 06:30 AM - 07:30 AM"
                    value={scheduleForm.timeSlot}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, timeSlot: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Session Type</label>
                  <select
                    value={scheduleForm.sessionType}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, sessionType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none"
                  >
                    <option value="1-on-1 Personal Training">1-on-1 Personal Training</option>
                    <option value="Strength & Conditioning">Strength & Conditioning</option>
                    <option value="Competition Prep (Physique)">Competition Prep (Physique)</option>
                    <option value="Mobility & Hypertrophy">Mobility & Hypertrophy</option>
                    <option value="Functional Circuit">Functional Circuit</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Session Focus Movement / Area *</label>
                <input
                  required
                  placeholder="e.g. Heavy Squat & Posterior Chain"
                  value={scheduleForm.focusArea}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, focusArea: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Trainer Notes / Prep Reminders</label>
                <textarea
                  rows={2}
                  placeholder="Warm-up protocols, target RPE, accessory targets..."
                  value={scheduleForm.notes}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, notes: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none resize-none"
                />
              </div>

              <div className="pt-4 flex gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-xs hover:bg-lime-400 shadow-md shadow-lime-500/25"
                >
                  {editingSchedule ? 'Save Changes' : 'Confirm Slot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: LOG WORKOUT SESSION */}
      {isLogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 my-8">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">
                Log Athlete Workout Session
              </h3>
              <button
                onClick={() => setIsLogModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveWorkoutLog} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-600 uppercase">Athlete</label>
                  <select
                    value={logForm.memberId}
                    onChange={(e) => setLogForm({ ...logForm, memberId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none font-bold"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} ({m.membershipType})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={logForm.bodyWeight}
                    onChange={(e) => setLogForm({ ...logForm, bodyWeight: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none font-mono font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Session Title</label>
                <input
                  required
                  value={logForm.sessionTitle}
                  onChange={(e) => setLogForm({ ...logForm, sessionTitle: e.target.value })}
                  placeholder="e.g. Heavy Upper Body Volume"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none font-bold"
                />
              </div>

              {/* Dynamic Exercise Rows */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-600 uppercase">
                    Exercises & Sets ({logForm.exercises.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddExerciseRow}
                    className="text-xs text-lime-700 font-bold hover:underline"
                  >
                    + Add Exercise
                  </button>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {logForm.exercises.map((ex, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-100 grid grid-cols-12 gap-2 items-center text-xs"
                    >
                      <div className="col-span-5">
                        <input
                          placeholder="Movement Name"
                          value={ex.name}
                          onChange={(e) => handleExerciseChange(idx, 'name', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold outline-none"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          placeholder="Sets"
                          value={ex.sets}
                          onChange={(e) => handleExerciseChange(idx, 'sets', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 font-mono text-center outline-none"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          placeholder="Reps"
                          value={ex.reps}
                          onChange={(e) => handleExerciseChange(idx, 'reps', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 font-mono text-center outline-none"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          placeholder="Load (kg)"
                          value={ex.weight}
                          onChange={(e) => handleExerciseChange(idx, 'weight', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 font-mono text-center font-bold outline-none"
                        />
                      </div>
                      <div className="col-span-1 text-center">
                        {logForm.exercises.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveExerciseRow(idx)}
                            className="text-slate-400 hover:text-red-600 font-bold"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Coach Feedback Notes</label>
                  <textarea
                    rows={2}
                    value={logForm.trainerFeedback}
                    onChange={(e) => setLogForm({ ...logForm, trainerFeedback: e.target.value })}
                    placeholder="Bar path was vertical; good explosive drive..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none resize-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Athlete Feedback</label>
                  <textarea
                    rows={2}
                    value={logForm.clientNotes}
                    onChange={(e) => setLogForm({ ...logForm, clientNotes: e.target.value })}
                    placeholder="Soreness low; recovery feeling good..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none resize-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLogModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-xs hover:bg-lime-400 shadow-md shadow-lime-500/25"
                >
                  Log Workout Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerDashboard;
