import React, { useState, useMemo } from 'react';
import { generateAIWorkout } from '../services/geminiService';

const AIWorkoutGenerator = ({
  members = [],
  initialLogs = [],
  onUpdateMember,
  onNavigate
}) => {
  // Selected Member
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id || 'MEM-101');
  
  // Customization Form State
  const [targetFocus, setTargetFocus] = useState('Maximal Hypertrophy & Strength');
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [workoutDuration, setWorkoutDuration] = useState('60 mins');
  const [intensityLevel, setIntensityLevel] = useState('High (RPE 8-9)');
  const [specialNotes, setSpecialNotes] = useState('Progressive Overload on Compound Lifts & Weak-Point Assistance');

  // Generator Loading and Results
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [generatedProgram, setGeneratedProgram] = useState(null);
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [savedSuccessMessage, setSavedSuccessMessage] = useState('');

  // Active Member Profile
  const currentMember = useMemo(() => {
    return members.find((m) => m.id === selectedMemberId) || members[0];
  }, [members, selectedMemberId]);

  // Past Performance Logs for current member
  const memberPastLogs = useMemo(() => {
    return initialLogs.filter((l) => l.memberId === currentMember?.id);
  }, [initialLogs, currentMember]);

  // Extract past benchmarks and adherence
  const pastBenchmarks = useMemo(() => {
    if (memberPastLogs.length > 0) {
      const latest = memberPastLogs[0];
      return {
        adherenceScore: latest.adherenceScore || 96,
        milestones: latest.strengthMilestones || [
          { lift: 'Barbell Back Squat', baseline: '140 kg', current: '160 kg', target: '180 kg', change: '+14.3%' },
          { lift: 'Competition Bench Press', baseline: '110 kg', current: '125 kg', target: '140 kg', change: '+13.6%' },
          { lift: 'Conventional Deadlift', baseline: '185 kg', current: '210 kg', target: '240 kg', change: '+13.5%' }
        ],
        recentExercises: latest.exercises || []
      };
    }
    return {
      adherenceScore: 92,
      milestones: [
        { lift: 'Squat', baseline: '100 kg', current: '120 kg', target: '140 kg', change: '+20%' },
        { lift: 'Bench Press', baseline: '70 kg', current: '85 kg', target: '100 kg', change: '+21%' }
      ],
      recentExercises: []
    };
  }, [memberPastLogs]);

  // Handle Generate AI Routine
  const handleGenerate = async (e) => {
    e?.preventDefault();
    setIsGenerating(true);
    setSavedSuccessMessage('');
    setGenerationStep('Analyzing athlete anthropometrics & current goal...');

    setTimeout(() => {
      setGenerationStep('Evaluating past performance logs & compound lift loads...');
    }, 600);

    setTimeout(() => {
      setGenerationStep('Synthesizing progressive overload matrix via Gemini AI...');
    }, 1200);

    try {
      const result = await generateAIWorkout({
        member: currentMember,
        fitnessGoals: {
          primaryGoal: currentMember.goal || 'Hypertrophy',
          targetFocus,
          daysPerWeek: Number(daysPerWeek)
        },
        pastPerformance: {
          recentWorkouts: memberPastLogs,
          strengthMilestones: pastBenchmarks.milestones,
          adherenceScore: pastBenchmarks.adherenceScore,
          notes: specialNotes
        },
        preferences: {
          workoutDuration,
          intensityLevel,
          specialNotes
        }
      });

      setGeneratedProgram(result);
      setActiveDayIndex(0);
    } catch (err) {
      console.error('Failed to generate AI workout:', err);
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  // Save to Member Profile
  const handleSaveToProfile = () => {
    if (!generatedProgram || !currentMember) return;
    
    // Format daily plans into member's workoutPlan structure
    const formattedWorkoutPlan = generatedProgram.workoutDays.map((d) => ({
      day: d.dayName,
      focus: d.dayFocus,
      exercises: d.exercises.map((ex) => ({
        name: ex.name,
        sets: `${ex.targetSets} Sets × ${ex.targetReps} (${ex.prescribedLoad})`,
        visualQuery: ex.name.toLowerCase()
      }))
    }));

    const updatedMember = {
      ...currentMember,
      workoutPlan: formattedWorkoutPlan,
      goal: `${targetFocus} (AI Optimized)`
    };

    onUpdateMember?.(updatedMember);
    setSavedSuccessMessage(`Workout program successfully attached to ${currentMember.fullName}'s profile!`);
    setTimeout(() => setSavedSuccessMessage(''), 5000);
  };

  // Print Routine
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-300">
      {/* Header */}
      <header className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>Gym360 Intelligence</span>
            <span aria-hidden="true">·</span>
            <span>Gemini 3.8 Flash Engine</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-slate-800">Biomechanical Prescription</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>⚡</span>
            <span>AI Workout Routine Generator</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Synthesizes personalized, periodized workout protocols based on member goals, anthropometrics, and verified past lifting history.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate?.('trainer-dashboard')}
            className="px-4 py-2.5 bg-slate-100 text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors flex items-center gap-1.5"
          >
            <span>🏋️‍♂️</span>
            <span>Trainer Dashboard</span>
          </button>
          <button
            onClick={() => onNavigate?.('workout-log')}
            className="px-4 py-2.5 bg-slate-100 text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors flex items-center gap-1.5"
          >
            <span>📋</span>
            <span>Past Workout Logs</span>
          </button>
        </div>
      </header>

      {/* Success Notification */}
      {savedSuccessMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900 text-sm font-bold flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <span>✅</span>
            <span>{savedSuccessMessage}</span>
          </div>
          <button
            onClick={() => setSavedSuccessMessage('')}
            className="text-xs text-emerald-700 hover:text-emerald-900"
          >
            ✕
          </button>
        </div>
      )}

      {/* Generator Configuration Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Member & Past Performance Snapshot (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Member Selection Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              1. Select Athlete
            </h3>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 uppercase">Target Member</label>
              <select
                value={selectedMemberId}
                onChange={(e) => {
                  setSelectedMemberId(e.target.value);
                  setGeneratedProgram(null);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-black text-slate-900 outline-none cursor-pointer"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.id}) - {m.goal || 'General'}
                  </option>
                ))}
              </select>
            </div>

            {/* Member Snapshot */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-black text-slate-900">{currentMember.fullName}</p>
                  <p className="text-xs text-slate-500">{currentMember.membershipType}</p>
                </div>
                <span className="text-[10px] font-mono font-bold text-lime-800 bg-lime-100 px-2 py-0.5 rounded">
                  {currentMember.id}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs border-t border-slate-200/60 pt-2.5">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Bodyweight</span>
                  <span className="font-mono font-black text-slate-800">{currentMember.weight || 75} kg</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Height</span>
                  <span className="font-mono font-black text-slate-800">{currentMember.height || 178} cm</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Age / Sex</span>
                  <span className="font-mono font-black text-slate-800">
                    {currentMember.age || 28} · {currentMember.gender?.charAt(0) || 'M'}
                  </span>
                </div>
              </div>

              <div className="pt-2 text-xs">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Registered Goal</span>
                <span className="font-bold text-slate-900">{currentMember.goal || 'Strength & Hypertrophy'}</span>
              </div>
            </div>

            {/* Past Performance Data Snapshot */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black uppercase text-slate-700">
                  Past Performance Records
                </span>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Adherence: {pastBenchmarks.adherenceScore}%
                </span>
              </div>

              <div className="space-y-2">
                {pastBenchmarks.milestones.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{m.lift}</p>
                      <p className="text-[10px] text-slate-400">Baseline: {m.baseline} &rarr; Target: {m.target}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-slate-900">{m.current}</span>
                      <span className="text-[10px] font-mono text-emerald-600 font-bold block">{m.change}</span>
                    </div>
                  </div>
                ))}
              </div>

              {memberPastLogs.length > 0 && (
                <div className="p-3 bg-lime-50/60 rounded-xl border border-lime-100 text-xs text-lime-950 space-y-1">
                  <span className="font-bold text-[10px] uppercase text-lime-800 block">Coach Evaluation from Last Session</span>
                  <p className="italic text-[11px] leading-relaxed">
                    "{memberPastLogs[0].trainerFeedback || 'Strong hip extension and control.'}"
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Generation Controls & Prescription Directive (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-5">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              2. Target Protocol & Overload Parameters
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Target Adaptation Focus</label>
                <select
                  value={targetFocus}
                  onChange={(e) => setTargetFocus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="Maximal Hypertrophy & Progressive Overload">Maximal Hypertrophy & Progressive Overload</option>
                  <option value="Powerlifting Strength & Peaking (Squat/Bench/Deadlift)">Powerlifting Strength & Peaking</option>
                  <option value="Lean Muscle Definition & Metabolic Conditioning">Lean Muscle Definition & Metabolic Conditioning</option>
                  <option value="Glute Hypertrophy & Posterior Chain Development">Glute Hypertrophy & Posterior Chain Development</option>
                  <option value="Deload, Mobility & Active Recovery">Deload, Mobility & Active Recovery</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Weekly Frequency</label>
                <select
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 outline-none"
                >
                  <option value={3}>3 Days / Week (Push · Pull · Legs)</option>
                  <option value={4}>4 Days / Week (Upper · Lower Split)</option>
                  <option value={5}>5 Days / Week (Targeted Hypertrophy Split)</option>
                  <option value={2}>2 Days / Week (Full Body Express)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Session Duration</label>
                <select
                  value={workoutDuration}
                  onChange={(e) => setWorkoutDuration(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="45 mins">45 mins (High Density)</option>
                  <option value="60 mins">60 mins (Standard Optimal Volume)</option>
                  <option value="75 mins">75 mins (Power & Heavy Accessories)</option>
                  <option value="90 mins">90 mins (Elite Competition Prep)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Target Intensity Range</label>
                <select
                  value={intensityLevel}
                  onChange={(e) => setIntensityLevel(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="High (RPE 8-9)">High Intensity (RPE 8-9 · 1-2 Reps in Reserve)</option>
                  <option value="Moderate (RPE 7-8)">Moderate Hypertrophy (RPE 7-8 · 2-3 Reps in Reserve)</option>
                  <option value="Maximal Peaking (RPE 9-10)">Maximal Peaking (RPE 9-10 · Near Failure)</option>
                  <option value="Deload (RPE 5-6)">Deload & Recovery (RPE 5-6)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 uppercase">
                Coach Directives & Special Focus Notes
              </label>
              <textarea
                rows={2}
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder="e.g. Include close-grip bench to improve lockout; incorporate Bulgarian split squats for quad imbalance..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 outline-none resize-none"
              />
            </div>

            {/* Action Bar */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-500">
                <span>Model: <strong className="text-slate-800">gemini-3.8-flash</strong></span>
                <span className="mx-2">·</span>
                <span>Context: <strong className="text-slate-800">Biomechanical Performance Synthesis</strong></span>
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full sm:w-auto px-6 py-3 bg-lime-500 text-slate-950 font-black text-sm rounded-xl hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
                    <span>Synthesizing Protocol...</span>
                  </>
                ) : (
                  <>
                    <span>⚡</span>
                    <span>Generate AI Workout Protocol</span>
                  </>
                )}
              </button>
            </div>

            {/* Progress indicator during generation */}
            {isGenerating && (
              <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-2 animate-in fade-in">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-lime-400 font-bold">{generationStep}</span>
                  <span className="text-slate-400 font-mono">Gemini API Active</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-lime-400 h-full rounded-full animate-pulse w-3/4" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* GENERATED ROUTINE RESULTS VIEW */}
      {generatedProgram && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden space-y-6 p-6 md:p-8 animate-in slide-in-from-bottom duration-400">
          {/* Header of Generated Program */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                <span>Personalized AI Routine</span>
                <span aria-hidden="true">·</span>
                <span className="text-lime-700 font-bold">{generatedProgram.targetAdaptation}</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {generatedProgram.programTitle}
              </h2>
              <p className="text-slate-600 text-xs md:text-sm mt-1 max-w-3xl leading-relaxed">
                {generatedProgram.programSummary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={handleSaveToProfile}
                className="px-4 py-2.5 bg-lime-500 text-slate-950 rounded-xl text-xs font-black hover:bg-lime-400 transition-all shadow-md shadow-lime-500/20 flex items-center gap-1.5 active:scale-95"
              >
                <span>💾</span>
                <span>Apply to Member Profile</span>
              </button>
              <button
                onClick={handlePrint}
                className="px-3.5 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors flex items-center gap-1.5"
              >
                <span>🖨️</span>
                <span>Print / Export</span>
              </button>
            </div>
          </div>

          {/* Past Performance Impact Analysis Box */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Strengths Incorporated
              </span>
              <ul className="space-y-1 text-slate-700">
                {generatedProgram.pastPerformanceAnalysis?.strengthsIdentified?.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Targeted Weak-Point Corrections
              </span>
              <ul className="space-y-1 text-slate-700">
                {generatedProgram.pastPerformanceAnalysis?.weakPointsToAddress?.map((w, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-lime-700 font-bold">⚡</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Athlete Readiness Evaluation
              </span>
              <p className="text-slate-800 leading-relaxed font-medium">
                {generatedProgram.pastPerformanceAnalysis?.readinessAssessment}
              </p>
            </div>
          </div>

          {/* Day Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto p-1 bg-slate-100 rounded-2xl w-fit">
            {generatedProgram.workoutDays.map((day, idx) => (
              <button
                key={idx}
                onClick={() => setActiveDayIndex(idx)}
                className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all whitespace-nowrap ${
                  activeDayIndex === idx
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {day.dayName.split(':')[0] || `Day ${idx + 1}`}
              </button>
            ))}
          </div>

          {/* Active Day Detail */}
          {generatedProgram.workoutDays[activeDayIndex] && (() => {
            const currentDay = generatedProgram.workoutDays[activeDayIndex];

            return (
              <div className="space-y-6">
                {/* Day Header Info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <div>
                    <h3 className="text-lg font-black text-slate-900">{currentDay.dayName}</h3>
                    <p className="text-xs text-slate-500">{currentDay.dayFocus}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono text-slate-600">⏱️ {currentDay.estimatedDuration}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-slate-800">🔥 {currentDay.targetIntensity}</span>
                  </div>
                </div>

                {/* Warmup Sequence */}
                {currentDay.warmup?.length > 0 && (
                  <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200/60 space-y-1.5 text-xs">
                    <span className="font-bold uppercase tracking-wider text-amber-900 text-[10px] block">
                      Specific Activation & Warm-Up Sequence
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-amber-900">
                      {currentDay.warmup.map((w, idx) => (
                        <div key={idx} className="flex items-center gap-1.5">
                          <span className="font-bold">{idx + 1}.</span>
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Exercises Table */}
                <div className="overflow-x-auto rounded-2xl border border-slate-200/90 shadow-xs">
                  <table className="w-full text-left text-xs min-w-[700px]">
                    <thead className="bg-slate-100/70 text-slate-500 font-black uppercase text-[10px] tracking-wider border-b border-slate-200/60">
                      <tr>
                        <th className="px-5 py-3.5">Exercise Movement</th>
                        <th className="px-4 py-3.5">Target Muscle</th>
                        <th className="px-3 py-3.5 text-center">Sets × Reps</th>
                        <th className="px-4 py-3.5">Prescribed Working Load</th>
                        <th className="px-3 py-3.5 text-center">Intensity</th>
                        <th className="px-3 py-3.5 text-center">Rest</th>
                        <th className="px-5 py-3.5">Cues & Overload Progression</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {currentDay.exercises.map((ex, exIdx) => (
                        <tr key={exIdx} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-5 py-4 font-black text-slate-900 text-sm">
                            {ex.name}
                          </td>
                          <td className="px-4 py-4 text-slate-600 font-medium">
                            <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-bold text-slate-700">
                              {ex.muscleGroup}
                            </span>
                          </td>
                          <td className="px-3 py-4 font-mono font-bold text-slate-900 text-center whitespace-nowrap">
                            {ex.targetSets} × {ex.targetReps}
                          </td>
                          <td className="px-4 py-4">
                            <span className="font-mono font-black text-lime-900 bg-lime-100 px-2.5 py-1 rounded-lg text-xs block w-fit border border-lime-200">
                              {ex.prescribedLoad}
                            </span>
                          </td>
                          <td className="px-3 py-4 text-center font-mono font-bold text-slate-700 whitespace-nowrap">
                            RPE {ex.targetRPE}
                          </td>
                          <td className="px-3 py-4 text-center font-mono text-slate-600 whitespace-nowrap">
                            {ex.restSeconds}s
                          </td>
                          <td className="px-5 py-4 text-slate-700 space-y-0.5 max-w-[280px]">
                            <p className="font-medium text-[11px] text-slate-900">
                              {ex.coachingCues}
                            </p>
                            <p className="text-[10px] text-lime-800 font-bold italic">
                              Overload: {ex.progressiveOverloadStrategy}
                            </p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Cooldown */}
                {currentDay.cooldown?.length > 0 && (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 space-y-1">
                    <span className="font-bold uppercase tracking-wider text-slate-400 text-[10px] block">
                      Targeted Cooldown & Parasympathetic Reset
                    </span>
                    <p>{currentDay.cooldown.join(' · ')}</p>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Nutritional & Macro Recovery Guidance */}
          {generatedProgram.macroNutritionalGuidance && (
            <div className="p-5 bg-slate-900 text-white rounded-3xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black uppercase text-lime-400 tracking-wider">
                  Nutritional & Biomarker Recovery Support
                </span>
                <span className="text-xs text-slate-400 font-mono">Sports Dietitian Blueprint</span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-1 text-center">
                <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Calorie Target</span>
                  <span className="font-mono text-lg font-black text-white">
                    {generatedProgram.macroNutritionalGuidance.targetCalories} kcal
                  </span>
                </div>
                <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Protein Requirement</span>
                  <span className="font-mono text-lg font-black text-lime-400">
                    {generatedProgram.macroNutritionalGuidance.targetProteinGrams} g / day
                  </span>
                </div>
                <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Hydration Goal</span>
                  <span className="font-mono text-lg font-black text-white">
                    {generatedProgram.macroNutritionalGuidance.hydrationLiters}
                  </span>
                </div>
                <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Recovery Focus</span>
                  <span className="text-xs font-bold text-slate-200 mt-1 block">
                    Sleep & 48h Protein Pacing
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 italic pt-1 leading-relaxed">
                Rule: {generatedProgram.macroNutritionalGuidance.keyRecoveryRule}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AIWorkoutGenerator;
