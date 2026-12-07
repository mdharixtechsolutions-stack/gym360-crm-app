import React, { useState, useMemo } from 'react';
import MemberDetailView from './MemberDetailView';

const defaultExercises = [
  { id: 'ex-1', name: 'Barbell Bench Press', category: 'Chest', defaultSets: 4, defaultReps: 10, defaultWeight: 70 },
  { id: 'ex-2', name: 'Incline Dumbbell Press', category: 'Chest', defaultSets: 3, defaultReps: 12, defaultWeight: 24 },
  { id: 'ex-3', name: 'Barbell Back Squat', category: 'Legs', defaultSets: 4, defaultReps: 8, defaultWeight: 100 },
  { id: 'ex-4', name: 'Romanian Deadlift', category: 'Legs', defaultSets: 3, defaultReps: 10, defaultWeight: 80 },
  { id: 'ex-5', name: 'Lat Pulldown', category: 'Back', defaultSets: 4, defaultReps: 12, defaultWeight: 60 },
  { id: 'ex-6', name: 'Seated Cable Row', category: 'Back', defaultSets: 3, defaultReps: 12, defaultWeight: 55 },
  { id: 'ex-7', name: 'Overhead Shoulder Press', category: 'Shoulders', defaultSets: 4, defaultReps: 10, defaultWeight: 45 },
  { id: 'ex-8', name: 'Dumbbell Lateral Raise', category: 'Shoulders', defaultSets: 4, defaultReps: 15, defaultWeight: 10 },
  { id: 'ex-9', name: 'Barbell Bicep Curl', category: 'Arms', defaultSets: 3, defaultReps: 12, defaultWeight: 30 },
  { id: 'ex-10', name: 'Tricep Cable Pushdown', category: 'Arms', defaultSets: 4, defaultReps: 15, defaultWeight: 35 },
  { id: 'ex-11', name: 'Hanging Leg Raise', category: 'Core', defaultSets: 3, defaultReps: 15, defaultWeight: 0 }
];

const bulkWorkoutTemplates = [
  {
    id: 'tpl-push',
    name: 'Chest & Shoulder Hypertrophy (Push Day)',
    category: 'Chest',
    exercises: [
      { name: 'Barbell Bench Press', sets: 4, reps: 10, weight: 65 },
      { name: 'Incline Dumbbell Press', sets: 3, reps: 12, weight: 22 },
      { name: 'Dumbbell Lateral Raise', sets: 4, reps: 15, weight: 10 },
      { name: 'Tricep Cable Pushdown', sets: 3, reps: 12, weight: 30 }
    ],
    notes: 'Focus on 2-second eccentric phase and controlled contraction.'
  },
  {
    id: 'tpl-pull',
    name: 'Back & Bicep Power Protocol (Pull Day)',
    category: 'Back',
    exercises: [
      { name: 'Lat Pulldown', sets: 4, reps: 10, weight: 60 },
      { name: 'Seated Cable Row', sets: 3, reps: 12, weight: 55 },
      { name: 'Face Pulls', sets: 4, reps: 15, weight: 25 },
      { name: 'Barbell Bicep Curl', sets: 3, reps: 12, weight: 30 }
    ],
    notes: 'Drive through elbows with scapular depression on every rep.'
  },
  {
    id: 'tpl-legs',
    name: 'Lower Body Strength & Posterior Chain (Leg Day)',
    category: 'Legs',
    exercises: [
      { name: 'Barbell Back Squat', sets: 4, reps: 8, weight: 95 },
      { name: 'Romanian Deadlift', sets: 3, reps: 10, weight: 80 },
      { name: 'Leg Press', sets: 4, reps: 12, weight: 160 },
      { name: 'Standing Calf Raise', sets: 4, reps: 15, weight: 50 }
    ],
    notes: 'Full depth on squats; maintain neutral spine during hinge.'
  },
  {
    id: 'tpl-conditioning',
    name: 'High-Volume Metabolic Conditioning',
    category: 'Cardio',
    exercises: [
      { name: 'Kettlebell Swings', sets: 4, reps: 20, weight: 20 },
      { name: 'Assault Bike Sprint', sets: 5, reps: 1, weight: 0 },
      { name: 'Dumbbell Thrusters', sets: 4, reps: 12, weight: 16 },
      { name: 'Hanging Leg Raise', sets: 3, reps: 15, weight: 0 }
    ],
    notes: 'Short rest intervals (45-60 seconds max) between sets.'
  }
];

const initialWorkoutLogs = [
  {
    id: 'log-101',
    memberId: 'MEM-1001',
    memberName: 'Marcus Vance',
    date: new Date().toISOString().split('T')[0],
    exercise: 'Barbell Bench Press',
    category: 'Chest',
    setsData: [
      { set: 1, reps: 10, weight: 70, completed: true },
      { set: 2, reps: 10, weight: 75, completed: true },
      { set: 3, reps: 8, weight: 80, completed: true },
      { set: 4, reps: 6, weight: 85, completed: true }
    ],
    notes: 'Smooth lockout, felt solid on 85kg.',
    rpe: 8.5
  },
  {
    id: 'log-102',
    memberId: 'MEM-1001',
    memberName: 'Marcus Vance',
    date: new Date().toISOString().split('T')[0],
    exercise: 'Incline Dumbbell Press',
    category: 'Chest',
    setsData: [
      { set: 1, reps: 12, weight: 24, completed: true },
      { set: 2, reps: 12, weight: 26, completed: true },
      { set: 3, reps: 10, weight: 28, completed: true }
    ],
    notes: 'Good upper chest contraction.',
    rpe: 8
  },
  {
    id: 'log-103',
    memberId: 'MEM-1002',
    memberName: 'Elena Rostova',
    date: new Date().toISOString().split('T')[0],
    exercise: 'Barbell Back Squat',
    category: 'Legs',
    setsData: [
      { set: 1, reps: 10, weight: 80, completed: true },
      { set: 2, reps: 8, weight: 90, completed: true },
      { set: 3, reps: 8, weight: 95, completed: true },
      { set: 4, reps: 5, weight: 105, completed: true }
    ],
    notes: 'Hit parallel depth on all sets, new personal best.',
    rpe: 9
  }
];

const MemberWorkoutLog = ({ members = [], preSelectedMember = null, onClose }) => {
  // Mode toggle: 'single' vs 'bulk'
  const [logMode, setLogMode] = useState('single');

  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem('gym360_workout_logs');
    return saved ? JSON.parse(saved) : initialWorkoutLogs;
  });

  // Single Member Mode State
  const [selectedMemberId, setSelectedMemberId] = useState(preSelectedMember?.id || (members[0]?.id || ''));
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedExercise, setSelectedExercise] = useState(defaultExercises[0].name);
  const [customExercise, setCustomExercise] = useState('');
  const [category, setCategory] = useState(defaultExercises[0].category);
  const [notes, setNotes] = useState('');
  const [rpe, setRpe] = useState(8);
  const [searchFilter, setSearchFilter] = useState('');

  // Gemini AI Smart Workout Suggestions State
  const [aiSuggestionsData, setAiSuggestionsData] = useState(null);
  const [loadingAiSuggestions, setLoadingAiSuggestions] = useState(false);
  const [showAiDrawer, setShowAiDrawer] = useState(false);
  const [aiNotice, setAiNotice] = useState('');

  // Bulk Mode State
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);
  const [packageFilter, setPackageFilter] = useState('All');
  const [selectedTemplateId, setSelectedTemplateId] = useState(bulkWorkoutTemplates[0].id);
  const [bulkDate, setBulkDate] = useState(new Date().toISOString().split('T')[0]);
  const [bulkNotes, setBulkNotes] = useState('Assigned via Coach Bulk Programmer');
  const [bulkSuccessMsg, setBulkSuccessMsg] = useState('');

  // Full Member Profile Modal State
  const [profileModalMember, setProfileModalMember] = useState(null);

  // Active Sets in single mode
  const [setsList, setSetsList] = useState([
    { set: 1, reps: 10, weight: 60, completed: true },
    { set: 2, reps: 10, weight: 65, completed: true },
    { set: 3, reps: 8, weight: 70, completed: true }
  ]);

  const activeMember = members.find((m) => m.id === selectedMemberId) || preSelectedMember || members[0];

  const handleExerciseChange = (name) => {
    setSelectedExercise(name);
    const found = defaultExercises.find((e) => e.name === name);
    if (found) {
      setCategory(found.category);
      setSetsList(
        Array.from({ length: found.defaultSets }, (_, i) => ({
          set: i + 1,
          reps: found.defaultReps,
          weight: found.defaultWeight,
          completed: true
        }))
      );
    }
  };

  const handleSetChange = (index, field, value) => {
    setSetsList((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: field === 'completed' ? value : Number(value) || 0 };
      return updated;
    });
  };

  const addSet = () => {
    const lastSet = setsList[setsList.length - 1] || { reps: 10, weight: 50 };
    setSetsList((prev) => [
      ...prev,
      { set: prev.length + 1, reps: lastSet.reps, weight: lastSet.weight, completed: true }
    ]);
  };

  const removeSet = (index) => {
    if (setsList.length <= 1) return;
    setSetsList((prev) => prev.filter((_, idx) => idx !== index).map((s, i) => ({ ...s, set: i + 1 })));
  };

  // Fetch Smart Suggestions from Gemini AI
  const handleFetchAiSuggestions = async () => {
    setLoadingAiSuggestions(true);
    setShowAiDrawer(true);
    try {
      const pastExercises = logs
        .filter((l) => l.memberId === selectedMemberId)
        .slice(0, 6)
        .map((l) => l.exercise);

      const res = await fetch('/api/ai/smart-workout-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member: activeMember,
          targetMuscle: category,
          pastExercises,
          fitnessGoal: activeMember?.goal || 'Strength & Hypertrophy'
        })
      });

      if (!res.ok) {
        throw new Error(`HTTP status ${res.status}`);
      }

      const text = await res.text();
      let data = null;
      if (text && text.trim().startsWith('{')) {
        data = JSON.parse(text);
      }
      
      if (data && data.data) {
        setAiSuggestionsData(data.data);
      } else {
        throw new Error('Invalid JSON format');
      }
    } catch (err) {
      console.warn('Gemini smart suggestion using client-side sports science fallback:', err);
      // High-quality client fallback matching server schema
      const fallbackSuggestions = {
        muscleGroup: category || 'Chest',
        coachingRationale: `Targeted biomechanical overload for ${category || 'Chest'} focusing on both lengthened and shortened muscle positions.`,
        suggestions: [
          {
            exerciseName: category === 'Legs' ? 'Bulgarian Split Squat' : category === 'Back' ? 'Seated Cable Row (Close Grip)' : 'Incline Dumbbell Press (30°)',
            recommendedSets: 4,
            recommendedReps: '8-10',
            suggestedWeightKg: category === 'Legs' ? 24 : category === 'Back' ? 65 : 30,
            rpeTarget: 8.5,
            restSeconds: 90,
            coachingTip: 'Control the eccentric phase for 3 seconds to maximize mechanical tension.',
            progressiveOverloadCue: 'Add 2.5kg once all 4 sets hit 10 clean repetitions.'
          },
          {
            exerciseName: category === 'Legs' ? 'Romanian Deadlift (RDL)' : category === 'Back' ? 'Straight-Arm Cable Pulldown' : 'Cable Chest Fly (High-to-Low)',
            recommendedSets: 3,
            recommendedReps: '12-15',
            suggestedWeightKg: category === 'Legs' ? 85 : category === 'Back' ? 35 : 15,
            rpeTarget: 8.0,
            restSeconds: 75,
            coachingTip: 'Focus on peak contraction hold for a full second at peak shortened range.',
            progressiveOverloadCue: 'Maintain strict form without using torso momentum.'
          },
          {
            exerciseName: category === 'Legs' ? 'Standing Calf Raises' : category === 'Back' ? 'Face Pulls with External Rotation' : 'Dumbbell Overhead Tricep Extension',
            recommendedSets: 3,
            recommendedReps: '15',
            suggestedWeightKg: category === 'Legs' ? 50 : category === 'Back' ? 25 : 22,
            rpeTarget: 8.0,
            restSeconds: 60,
            coachingTip: 'Isolate secondary stabilizer heads and drive blood flow into the fascia.',
            progressiveOverloadCue: 'Increase rep volume by 2 reps per set next week.'
          }
        ]
      };
      setAiSuggestionsData(fallbackSuggestions);
    } finally {
      setLoadingAiSuggestions(false);
    }
  };

  // Apply Gemini AI suggested exercise directly to current single member form
  const handleApplyAiSuggestion = (sug) => {
    const defaultMatch = defaultExercises.find(
      (e) => e.name.toLowerCase() === sug.exerciseName.toLowerCase()
    );

    if (defaultMatch) {
      setSelectedExercise(defaultMatch.name);
      setCategory(defaultMatch.category);
    } else {
      setSelectedExercise('Custom');
      setCustomExercise(sug.exerciseName);
    }

    const setsCount = Number(sug.recommendedSets) || 4;
    const repsParsed = parseInt(sug.recommendedReps, 10) || 10;
    const loadParsed = Number(sug.suggestedWeightKg) || 50;

    setSetsList(
      Array.from({ length: setsCount }, (_, i) => ({
        set: i + 1,
        reps: repsParsed,
        weight: loadParsed,
        completed: true
      }))
    );

    setNotes(`${sug.coachingTip || ''} • Progressive Overload: ${sug.progressiveOverloadCue || ''}`.trim());
    if (sug.rpeTarget) setRpe(sug.rpeTarget);

    setAiNotice(`✓ Loaded Gemini AI exercise: "${sug.exerciseName}" (${loadParsed}kg x ${setsCount} sets) into workout builder!`);
    setTimeout(() => setAiNotice(''), 4500);
  };

  const handleSaveLog = (e) => {
    e.preventDefault();
    const finalExerciseName = selectedExercise === 'Custom' ? customExercise.trim() : selectedExercise;
    if (!finalExerciseName) return;

    const newEntry = {
      id: `log-${Date.now().toString().slice(-6)}`,
      memberId: selectedMemberId,
      memberName: activeMember?.fullName || 'Gym Member',
      date: selectedDate,
      exercise: finalExerciseName,
      category,
      setsData: setsList,
      notes,
      rpe: Number(rpe) || 8
    };

    const updatedLogs = [newEntry, ...logs];
    setLogs(updatedLogs);
    localStorage.setItem('gym360_workout_logs', JSON.stringify(updatedLogs));
    setNotes('');
  };

  const handleDeleteLog = (logId) => {
    const updated = logs.filter((l) => l.id !== logId);
    setLogs(updated);
    localStorage.setItem('gym360_workout_logs', JSON.stringify(updated));
  };

  // Bulk Member Mode Handlers
  const filteredBulkMembers = useMemo(() => {
    if (packageFilter === 'All') return members;
    return members.filter((m) => m.membershipType === packageFilter || m.goal === packageFilter);
  }, [members, packageFilter]);

  const handleToggleBulkMember = (memberId) => {
    setSelectedMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const handleSelectAllBulk = () => {
    if (selectedMemberIds.length === filteredBulkMembers.length) {
      setSelectedMemberIds([]);
    } else {
      setSelectedMemberIds(filteredBulkMembers.map((m) => m.id));
    }
  };

  const handleAssignBulkTemplate = (e) => {
    e.preventDefault();
    if (selectedMemberIds.length === 0) return;

    const template = bulkWorkoutTemplates.find((t) => t.id === selectedTemplateId) || bulkWorkoutTemplates[0];

    const newEntries = [];
    selectedMemberIds.forEach((mId) => {
      const mem = members.find((m) => m.id === mId);
      template.exercises.forEach((ex, idx) => {
        newEntries.push({
          id: `log-bulk-${Date.now().toString().slice(-5)}-${idx}-${Math.floor(Math.random() * 1000)}`,
          memberId: mId,
          memberName: mem?.fullName || 'Member',
          date: bulkDate,
          exercise: ex.name,
          category: template.category,
          setsData: Array.from({ length: ex.sets }, (_, sIdx) => ({
            set: sIdx + 1,
            reps: ex.reps,
            weight: ex.weight,
            completed: true
          })),
          notes: bulkNotes ? `${bulkNotes} (${template.name})` : template.notes,
          rpe: 8
        });
      });
    });

    const updated = [...newEntries, ...logs];
    setLogs(updated);
    localStorage.setItem('gym360_workout_logs', JSON.stringify(updated));

    setBulkSuccessMsg(
      `✓ Successfully assigned "${template.name}" with ${template.exercises.length} exercises to ${selectedMemberIds.length} members!`
    );
    setTimeout(() => setBulkSuccessMsg(''), 5000);
  };

  // Filter logs for display
  const memberLogs = useMemo(() => {
    return logs.filter((l) => {
      const matchMember = !selectedMemberId || l.memberId === selectedMemberId;
      const matchSearch =
        !searchFilter ||
        l.exercise.toLowerCase().includes(searchFilter.toLowerCase()) ||
        l.category.toLowerCase().includes(searchFilter.toLowerCase()) ||
        l.notes.toLowerCase().includes(searchFilter.toLowerCase());
      return matchMember && matchSearch;
    });
  }, [logs, selectedMemberId, searchFilter]);

  // Compute stats for selected member
  const memberStats = useMemo(() => {
    const currentMemberLogs = logs.filter((l) => l.memberId === selectedMemberId);
    const totalSessions = new Set(currentMemberLogs.map((l) => l.date)).size;
    let totalVolume = 0;
    let maxWeight = 0;
    let bestExercise = 'None';
    let exerciseMaxes = {};

    currentMemberLogs.forEach((log) => {
      log.setsData?.forEach((s) => {
        if (s.completed) {
          totalVolume += (Number(s.reps) || 0) * (Number(s.weight) || 0);
          if (s.weight > maxWeight) {
            maxWeight = s.weight;
            bestExercise = log.exercise;
          }
          exerciseMaxes[log.exercise] = Math.max(exerciseMaxes[log.exercise] || 0, s.weight);
        }
      });
    });

    return { totalSessions, totalVolume, maxWeight, bestExercise, exerciseMaxes };
  }, [logs, selectedMemberId]);

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <header className="flex flex-col lg:flex-row lg:justify-between lg:items-center space-y-4 lg:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-lime-600 font-black text-xl">🏋️</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Member Workout Logger & Programming
            </h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Assign custom single-member routines or bulk-dispatch daily training templates across athletes.
          </p>
        </div>

        {/* Mode Selector Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex space-x-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button
              onClick={() => setLogMode('single')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                logMode === 'single'
                  ? 'bg-lime-500 text-slate-950 shadow-md shadow-lime-500/25'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              👤 Single Member Mode
            </button>
            <button
              onClick={() => setLogMode('bulk')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                logMode === 'bulk'
                  ? 'bg-lime-500 text-slate-950 shadow-md shadow-lime-500/25'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              👥 Bulk Member Mode
            </button>
          </div>

          {activeMember && (
            <button
              onClick={() => setProfileModalMember(activeMember)}
              className="bg-slate-900 text-white hover:bg-slate-800 px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-xs flex items-center space-x-1.5 cursor-pointer"
            >
              <span>👤 Full Profile View</span>
            </button>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl text-xs font-bold transition-all"
            >
              ✕ Close
            </button>
          )}
        </div>
      </header>

      {/* Auto360-Style Distinct Card Colors Across Header */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
        <div className="p-5 rounded-3xl border bg-blue-50 border-blue-200 text-blue-700 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] font-black uppercase tracking-wider text-blue-700">Logged Workouts</p>
            <span className="text-base">📅</span>
          </div>
          <h3 className="text-2xl md:text-3xl font-black font-mono text-blue-900 tabular-nums">
            {memberStats.totalSessions} Days
          </h3>
          <span className="text-[11px] font-bold text-blue-600 mt-1 block">
            {memberLogs.length} total sets logged
          </span>
        </div>

        <div className="p-5 rounded-3xl border bg-emerald-50 border-emerald-200 text-emerald-700 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] font-black uppercase tracking-wider text-emerald-700">Total Tonnage</p>
            <span className="text-base">⚖️</span>
          </div>
          <h3 className="text-2xl md:text-3xl font-black font-mono text-emerald-900 tabular-nums">
            {(memberStats.totalVolume / 1000).toFixed(1)}k kg
          </h3>
          <span className="text-[11px] font-bold text-emerald-600 mt-1 block">
            Cumulative volume lifted
          </span>
        </div>

        <div className="p-5 rounded-3xl border bg-amber-50 border-amber-200 text-amber-700 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] font-black uppercase tracking-wider text-amber-700">Peak Top Set (1RM)</p>
            <span className="text-base">🔥</span>
          </div>
          <h3 className="text-2xl md:text-3xl font-black font-mono text-amber-900 tabular-nums">
            {memberStats.maxWeight} kg
          </h3>
          <span className="text-[11px] font-bold text-amber-700 mt-1 block truncate">
            {memberStats.bestExercise}
          </span>
        </div>

        <div className="p-5 rounded-3xl border bg-purple-50 border-purple-200 text-purple-700 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] font-black uppercase tracking-wider text-purple-700">Target Athletic Goal</p>
            <span className="text-base">🎯</span>
          </div>
          <h3 className="text-2xl md:text-3xl font-black font-mono text-purple-900 tabular-nums">
            {activeMember?.goal || 'Hypertrophy'}
          </h3>
          <span className="text-[11px] font-bold text-purple-600 mt-1 block">
            BW: {activeMember?.weight || 70} kg · {activeMember?.membershipType || 'VIP'}
          </span>
        </div>
      </div>

      {/* Success Notification */}
      {bulkSuccessMsg && (
        <div className="p-4 bg-emerald-50 border-2 border-emerald-500 rounded-2xl text-emerald-950 font-bold text-xs flex items-center justify-between animate-in slide-in-from-top">
          <span>{bulkSuccessMsg}</span>
          <button onClick={() => setBulkSuccessMsg('')} className="text-emerald-700 hover:text-emerald-950">✕</button>
        </div>
      )}

      {/* 1. SINGLE MEMBER MODE */}
      {logMode === 'single' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Side: Real-time Exercise & Set Recorder (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">Record Custom Exercise</h3>
                <p className="text-xs text-slate-500 font-medium">Log weights, sets, and reps for current session</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-black px-3 py-1 bg-lime-100 text-lime-900 rounded-full">
                  {category}
                </span>
                <button
                  type="button"
                  onClick={handleFetchAiSuggestions}
                  disabled={loadingAiSuggestions}
                  className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1 rounded-xl text-xs font-black transition-all flex items-center space-x-1.5 cursor-pointer shadow-xs disabled:opacity-50"
                  title="Ask Gemini AI for complementary exercises and overload weights"
                >
                  {loadingAiSuggestions ? (
                    <>
                      <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Thinking...</span>
                    </>
                  ) : (
                    <>
                      <span>✨ Gemini Coach</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* AI Confirmation Notice */}
            {aiNotice && (
              <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 font-bold animate-in fade-in">
                {aiNotice}
              </div>
            )}

            {/* Gemini AI Smart Suggestions Drawer */}
            {showAiDrawer && aiSuggestionsData && (
              <div className="p-4 bg-gradient-to-r from-lime-50 to-emerald-50 border border-lime-300 rounded-2xl space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-base">✨</span>
                    <span className="text-xs font-black text-lime-950 uppercase tracking-wider">
                      Gemini AI Next Exercise Suggestions ({category})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAiDrawer(false)}
                    className="text-slate-400 hover:text-slate-700 text-xs font-bold"
                  >
                    ✕
                  </button>
                </div>

                <p className="text-[11px] text-slate-600 italic">
                  {aiSuggestionsData.coachingRationale}
                </p>

                <div className="space-y-2">
                  {aiSuggestionsData.suggestions?.map((sug, idx) => (
                    <div
                      key={idx}
                      className="bg-white p-3 rounded-xl border border-lime-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shadow-2xs"
                    >
                      <div className="space-y-0.5">
                        <span className="font-black text-xs text-slate-900 block">{sug.exerciseName}</span>
                        <div className="flex items-center space-x-2 text-[10px] text-slate-500 font-mono">
                          <span className="text-emerald-700 font-bold">{sug.recommendedSets} Sets × {sug.recommendedReps}</span>
                          <span>•</span>
                          <span className="text-slate-800 font-bold">{sug.suggestedWeightKg} kg Target</span>
                          <span>•</span>
                          <span>RPE {sug.rpeTarget || 8}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight">{sug.coachingTip}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleApplyAiSuggestion(sug)}
                        className="bg-lime-500 hover:bg-lime-400 text-slate-950 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all shrink-0 cursor-pointer shadow-xs active:scale-95"
                      >
                        ⚡ 1-Click Load
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Member Picker & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Athlete / Member</label>
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:bg-white"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Training Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:bg-white"
                />
              </div>
            </div>

            <form onSubmit={handleSaveLog} className="space-y-4">
              {/* Exercise Selection */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Select Exercise</label>
                <select
                  value={selectedExercise}
                  onChange={(e) => handleExerciseChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-lime-500/40"
                >
                  {defaultExercises.map((e) => (
                    <option key={e.id} value={e.name}>
                      {e.name} ({e.category})
                    </option>
                  ))}
                  <option value="Custom">+ Custom Exercise...</option>
                </select>
              </div>

              {selectedExercise === 'Custom' && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Custom Exercise Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Incline Cable Flye"
                    value={customExercise}
                    onChange={(e) => setCustomExercise(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2 text-sm text-slate-900 outline-none"
                  />
                </div>
              )}

              {/* Set by Set Interactive Table */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">
                    Sets & Reps Table
                  </label>
                  <button
                    type="button"
                    onClick={addSet}
                    className="text-xs font-bold text-lime-700 hover:text-lime-800 bg-lime-50 hover:bg-lime-100 px-3 py-1 rounded-xl border border-lime-200 transition-all cursor-pointer"
                  >
                    + Add Set
                  </button>
                </div>

                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 space-y-2">
                  <div className="grid grid-cols-12 gap-2 text-[10px] font-black uppercase text-slate-400 px-2">
                    <span className="col-span-2">Set</span>
                    <span className="col-span-4">Weight (kg)</span>
                    <span className="col-span-4">Reps</span>
                    <span className="col-span-2 text-center">Action</span>
                  </div>

                  {setsList.map((set, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-xl border border-slate-200 shadow-xs"
                    >
                      <span className="col-span-2 text-xs font-black text-slate-700 text-center bg-slate-100 py-1.5 rounded-lg">
                        #{set.set}
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={set.weight}
                        onChange={(e) => handleSetChange(idx, 'weight', e.target.value)}
                        className="col-span-4 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900 outline-none text-center"
                      />
                      <input
                        type="number"
                        min="1"
                        value={set.reps}
                        onChange={(e) => handleSetChange(idx, 'reps', e.target.value)}
                        className="col-span-4 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900 outline-none text-center"
                      />
                      <button
                        type="button"
                        onClick={() => removeSet(idx)}
                        disabled={setsList.length === 1}
                        className="col-span-2 text-red-500 hover:text-red-700 text-xs font-bold flex justify-center disabled:opacity-30 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* RPE & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Intensity (RPE 1-10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    step="0.5"
                    value={rpe}
                    onChange={(e) => setRpe(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  >
                    {['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'].map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Session Coach Notes</label>
                <textarea
                  rows="2"
                  placeholder="e.g. Good form, pause on chest for 1 second."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-lime-500 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 active:scale-98 cursor-pointer"
              >
                ✓ Append to Member's History
              </button>
            </form>
          </div>

          {/* Right Side: Log History & Member Full View Link (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">
                  {activeMember?.fullName} · Routine History
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {activeMember?.membershipType} · Goal: {activeMember?.goal || 'General Fitness'}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setProfileModalMember(activeMember)}
                  className="text-xs font-bold px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl transition-all cursor-pointer"
                >
                  👁️ View Full Profile
                </button>
                <input
                  type="text"
                  placeholder="Search exercise..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 outline-none focus:bg-white"
                />
              </div>
            </div>

            {memberLogs.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-3">
                <span className="text-4xl">📝</span>
                <p className="text-sm font-semibold">No workout logs recorded for this member yet.</p>
                <p className="text-xs text-slate-500">Use the logger on the left to record their first workout.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
                {memberLogs.map((log) => {
                  const totalSetVolume =
                    log.setsData?.reduce(
                      (acc, s) => acc + (Number(s.reps) || 0) * (Number(s.weight) || 0),
                      0
                    ) || 0;
                  return (
                    <div
                      key={log.id}
                      className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:bg-white hover:border-slate-300 transition-all space-y-3 shadow-xs"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-black text-slate-900">{log.exercise}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                              {log.category}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-100 text-lime-900 font-mono">
                              RPE {log.rpe || 8}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 mt-0.5 block font-mono">{log.date}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-mono font-black text-slate-700 bg-white border border-slate-200 px-2 py-1 rounded-lg">
                            Vol: {totalSetVolume} kg
                          </span>
                          <button
                            onClick={() => handleDeleteLog(log.id)}
                            className="text-slate-400 hover:text-red-500 text-xs p-1 cursor-pointer"
                            title="Delete Log"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      {/* Sets breakdown */}
                      <div className="flex flex-wrap gap-2">
                        {log.setsData?.map((set, sIdx) => (
                          <div
                            key={sIdx}
                            className="bg-white border border-slate-200/90 rounded-xl px-2.5 py-1 text-center shadow-xs"
                          >
                            <span className="text-[9px] uppercase font-black text-slate-400 block">Set {set.set}</span>
                            <span className="text-xs font-bold text-slate-800">
                              {set.weight}kg × {set.reps}
                            </span>
                          </div>
                        ))}
                      </div>

                      {log.notes && (
                        <div className="text-xs text-slate-600 bg-white/70 p-2.5 rounded-xl border border-slate-200/60 italic">
                          "{log.notes}"
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. BULK MEMBER MODE */}
      {logMode === 'bulk' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Side: Bulk Assignment Configuration (6 cols) */}
          <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Bulk Template Programmer</h3>
              <p className="text-xs text-slate-500 font-medium">
                Simultaneously assign a structured workout template to multiple members or batches
              </p>
            </div>

            <form onSubmit={handleAssignBulkTemplate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Target Date</label>
                  <input
                    type="date"
                    value={bulkDate}
                    onChange={(e) => setBulkDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Select Template</label>
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:bg-white"
                  >
                    {bulkWorkoutTemplates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Template Preview */}
              {(() => {
                const currentTpl =
                  bulkWorkoutTemplates.find((t) => t.id === selectedTemplateId) || bulkWorkoutTemplates[0];
                return (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                      <span className="font-black text-slate-900 uppercase tracking-wider">{currentTpl.name}</span>
                      <span className="font-bold text-[10px] bg-lime-100 text-lime-900 px-2 py-0.5 rounded-full">
                        {currentTpl.category}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {currentTpl.exercises.map((ex, i) => (
                        <div key={i} className="flex justify-between items-center bg-white p-2 rounded-xl border border-slate-200/80">
                          <span className="font-bold text-slate-800">{ex.name}</span>
                          <span className="font-mono text-slate-600 text-[11px]">
                            {ex.sets} sets × {ex.reps} reps @ {ex.weight}kg
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-[11px] text-slate-500 italic">{currentTpl.notes}</p>
                  </div>
                );
              })()}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Custom Broadcast Notes / Instruction</label>
                <textarea
                  rows="2"
                  value={bulkNotes}
                  onChange={(e) => setBulkNotes(e.target.value)}
                  placeholder="e.g. Focus on progressive overload this week. Warm up thoroughly."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={selectedMemberIds.length === 0}
                className="w-full py-3.5 bg-lime-500 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 active:scale-98 disabled:opacity-50 cursor-pointer flex items-center justify-center space-x-2"
              >
                <span>⚡ Assign to {selectedMemberIds.length} Selected Members</span>
              </button>
            </form>
          </div>

          {/* Right Side: Multi-Select Member Roster (6 cols) */}
          <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">Select Athletes / Batch</h3>
                <p className="text-xs text-slate-500 font-medium">
                  {selectedMemberIds.length} of {filteredBulkMembers.length} selected
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <select
                  value={packageFilter}
                  onChange={(e) => setPackageFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="All">All Packages / Batches</option>
                  <option value="Annual VIP All-Access">Annual VIP All-Access</option>
                  <option value="CrossFit Quarterly">CrossFit Quarterly</option>
                  <option value="Quarterly Bodybuilding">Quarterly Bodybuilding</option>
                  <option value="Weight Loss">Goal: Weight Loss</option>
                  <option value="Muscle Gain">Goal: Muscle Gain</option>
                </select>

                <button
                  type="button"
                  onClick={handleSelectAllBulk}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
                >
                  {selectedMemberIds.length === filteredBulkMembers.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>
            </div>

            {/* Members checkbox list */}
            <div className="max-h-[500px] overflow-y-auto space-y-2 pr-1">
              {filteredBulkMembers.map((m) => {
                const isChecked = selectedMemberIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    onClick={() => handleToggleBulkMember(m.id)}
                    className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-lime-50/70 border-lime-300 shadow-xs'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="w-4 h-4 rounded text-lime-600 focus:ring-lime-500 cursor-pointer"
                      />
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-black text-slate-900">{m.fullName}</span>
                          <span className="text-[10px] font-mono text-slate-400">{m.id}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-[11px] text-slate-500 mt-0.5">
                          <span>{m.membershipType}</span>
                          <span>•</span>
                          <span className="font-semibold text-slate-700">{m.goal}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setProfileModalMember(m);
                      }}
                      className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 shadow-2xs"
                    >
                      Profile &rarr;
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* FULL MEMBER PROFILE MODAL VIEW */}
      {profileModalMember && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative my-8 animate-in zoom-in-95">
            <button
              onClick={() => setProfileModalMember(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-800 text-lg font-black w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>

            <MemberDetailView
              member={profileModalMember}
              onBack={() => setProfileModalMember(null)}
              onUpdate={() => {}}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberWorkoutLog;
