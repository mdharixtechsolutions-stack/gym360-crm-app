import React, { useState, useMemo } from 'react';
import { getWorkoutRecommendations } from '../services/geminiService';

const GOAL_OPTIONS = [
  {
    id: 'Muscle Hypertrophy',
    label: 'Muscle Hypertrophy',
    icon: '🏋️‍♂️',
    targetReps: '8 - 12 Reps',
    intensity: 'RPE 7.5 - 8.5',
    description: 'Maximal myofibrillar & sarcoplasmic muscle growth with progressive mechanical tension.'
  },
  {
    id: 'Maximal Strength & Powerlifting',
    label: 'Maximal Strength',
    icon: '💥',
    targetReps: '3 - 6 Reps',
    intensity: 'RPE 8.5 - 9.5',
    description: 'High neural drive, peak motor unit recruitment, and maximal 1RM compound progression.'
  },
  {
    id: 'Fat Loss & Conditioning',
    label: 'Fat Loss & Conditioning',
    icon: '🔥',
    targetReps: '10 - 15 Reps',
    intensity: 'RPE 7.0 - 8.0',
    description: 'Elevated metabolic density, glycogen depletion, and lean tissue preservation.'
  },
  {
    id: 'Athletic Performance & Power',
    label: 'Athletic Performance',
    icon: '⚡',
    targetReps: '5 - 8 Reps',
    intensity: 'RPE 8.0',
    description: 'Multi-planar rate of force development (RFD), explosive power, and injury resistance.'
  },
  {
    id: 'Functional Mobility & Longevity',
    label: 'Functional Mobility',
    icon: '🧘',
    targetReps: '12 - 15 Reps',
    intensity: 'RPE 6.5 - 7.5',
    description: 'Joint capsule health, end-range strength, postural alignment, and core endurance.'
  },
  {
    id: 'Body Recomposition',
    label: 'Body Recomposition',
    icon: '⚖️',
    targetReps: '6 - 12 Reps',
    intensity: 'RPE 8.0 - 8.5',
    description: 'Simultaneous adipose reduction and lean muscle accretion through balanced periodization.'
  }
];

const FITNESS_LEVELS = [
  {
    id: 'Beginner',
    label: 'Beginner (0 - 6 Months)',
    badge: 'Foundational',
    color: 'border-emerald-300 bg-emerald-50 text-emerald-950',
    description: 'Focus on motor pattern mastering, neurological adaptation, moderate volume, and zero extreme failure.'
  },
  {
    id: 'Intermediate',
    label: 'Intermediate (6 Mo - 2 Yrs)',
    badge: 'Progressive Overload',
    color: 'border-blue-300 bg-blue-50 text-blue-950',
    description: 'Double progression schemes, compound foundations followed by targeted isolation accessories.'
  },
  {
    id: 'Advanced',
    label: 'Advanced (2 - 5 Years)',
    badge: 'High Work Capacity',
    color: 'border-purple-300 bg-purple-50 text-purple-950',
    description: 'Undulating periodization, higher volume thresholds, specialized intensity techniques, and RPE management.'
  },
  {
    id: 'Elite Athlete',
    label: 'Elite Athlete (5+ Years)',
    badge: 'Specialized Peak',
    color: 'border-amber-300 bg-amber-50 text-amber-950',
    description: 'Maximal neural drive, wave loading, complex tempos, and individual weak-point specialization.'
  }
];

const WorkoutRecommendationEngine = ({
  members = [],
  onUpdateMember,
  onNavigate
}) => {
  // Member Selector
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id || 'MEM-101');
  const [customAthleteMode, setCustomAthleteMode] = useState(false);
  const [customAthlete, setCustomAthlete] = useState({
    fullName: 'Alex Vance',
    age: 26,
    gender: 'Male',
    weight: 78,
    height: 178,
    goal: 'Muscle Hypertrophy'
  });

  // Recommendation Parameters
  const [selectedGoal, setSelectedGoal] = useState('Muscle Hypertrophy');
  const [selectedFitnessLevel, setSelectedFitnessLevel] = useState('Intermediate');
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [splitType, setSplitType] = useState('Upper / Lower');
  const [equipment, setEquipment] = useState('Full Commercial Gym');
  const [sessionDuration, setSessionDuration] = useState('60 mins');
  const [focusArea, setFocusArea] = useState('Balanced Overall Progression');
  const [limitations, setLimitations] = useState('None');

  // AI Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [recommendationResult, setRecommendationResult] = useState(null);
  const [activeDayTab, setActiveDayTab] = useState(0);
  const [toastMessage, setToastMessage] = useState(null);
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  // Active Member Profile
  const activeAthlete = useMemo(() => {
    if (customAthleteMode) return customAthlete;
    return members.find((m) => m.id === selectedMemberId) || members[0] || {
      id: 'MEM-101',
      fullName: 'Rahul Sharma',
      age: 31,
      gender: 'Male',
      weight: 81.5,
      height: 178,
      goal: 'Powerlifting / Hypertrophy',
      membershipType: 'Annual Elite Pro'
    };
  }, [members, selectedMemberId, customAthleteMode, customAthlete]);

  // Sync member's goal when member changes
  const handleSelectMember = (id) => {
    setSelectedMemberId(id);
    const m = members.find((mem) => mem.id === id);
    if (m?.goal) {
      const matchedGoal = GOAL_OPTIONS.find((g) =>
        m.goal.toLowerCase().includes(g.id.toLowerCase()) || g.id.toLowerCase().includes(m.goal.toLowerCase())
      );
      if (matchedGoal) setSelectedGoal(matchedGoal.id);
    }
  };

  // Run Recommendation Generation
  const handleGenerateRecommendations = async (e) => {
    e?.preventDefault();
    setIsGenerating(true);
    setToastMessage(null);
    setGenerationStep('Analyzing athlete anthropometrics, goal energetics & metabolic profile...');

    setTimeout(() => {
      setGenerationStep(`Calibrating training volume, intensity & recovery threshold for ${selectedFitnessLevel} level...`);
    }, 600);

    setTimeout(() => {
      setGenerationStep('Synthesizing optimal exercise sequencing, tempos & progressive overload cues via Gemini 3.8 Flash...');
    }, 1200);

    try {
      const data = await getWorkoutRecommendations({
        member: activeAthlete,
        goal: selectedGoal,
        fitnessLevel: selectedFitnessLevel,
        daysPerWeek: Number(daysPerWeek),
        splitType,
        equipment,
        sessionDuration,
        focusArea,
        limitations
      });

      setRecommendationResult(data);
      setActiveDayTab(0);
    } catch (err) {
      console.error('Error generating workout recommendations:', err);
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  // Save Generated Routine to Member Profile
  const handleSaveToMemberProfile = () => {
    if (!recommendationResult || customAthleteMode) return;

    const formattedWorkoutPlan = recommendationResult.workoutDays.map((d) => ({
      day: d.dayName,
      focus: d.focus,
      exercises: d.exercises.map((ex) => ({
        name: ex.name,
        sets: `${ex.targetSets} Sets × ${ex.targetReps} (${ex.prescribedLoad})`,
        visualQuery: ex.name.toLowerCase()
      }))
    }));

    const updated = {
      ...activeAthlete,
      workoutPlan: JSON.stringify(formattedWorkoutPlan),
      goal: `${selectedGoal} (${selectedFitnessLevel})`
    };

    onUpdateMember?.(updated);
    setToastMessage({
      title: 'Workout Program Assigned!',
      text: `Successfully synced the AI-recommended protocol to ${activeAthlete.fullName}'s active training profile.`
    });
    setTimeout(() => setToastMessage(null), 5000);
  };

  // Copy to Clipboard as Formatted Text
  const handleCopyRoutine = () => {
    if (!recommendationResult) return;

    let text = `🏋️‍♂️ ${recommendationResult.programTitle}\n`;
    text += `Target Adaptation: ${recommendationResult.primaryAdaptation}\n`;
    text += `Fitness Level: ${recommendationResult.fitnessLevelSuitability}\n\n`;

    recommendationResult.workoutDays.forEach((day, idx) => {
      text += `📅 ${day.dayName} (${day.focus})\n`;
      text += `Estimated Duration: ${day.estimatedDuration} | Intensity: ${day.targetRPE}\n`;
      text += `Exercises:\n`;
      day.exercises.forEach((ex, eIdx) => {
        text += `  ${eIdx + 1}. ${ex.name} - ${ex.targetSets} sets × ${ex.targetReps} @ ${ex.prescribedLoad} (Rest: ${ex.restSeconds}s)\n`;
        text += `     Cue: ${ex.coachingCues}\n`;
        text += `     Overload: ${ex.progressiveOverloadStrategy}\n`;
      });
      text += `\n`;
    });

    if (recommendationResult.nutritionAndRecovery) {
      text += `🥗 Nutrition & Recovery:\n`;
      text += `Protein: ${recommendationResult.nutritionAndRecovery.dailyProteinTarget}\n`;
      text += `Recovery: ${recommendationResult.nutritionAndRecovery.keyRecoveryPrinciple}\n`;
    }

    navigator.clipboard?.writeText(text);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 3000);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <header className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span className="font-bold text-lime-700 bg-lime-100 px-2 py-0.5 rounded-full uppercase tracking-wider text-[10px]">
              AI Sports Science
            </span>
            <span aria-hidden="true">·</span>
            <span>Gemini 3.8 Flash Backend</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-slate-800">Biomechanical Prescription Engine</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>⚡</span>
            <span>AI Workout Recommendation Engine</span>
          </h1>
          <p className="text-slate-500 text-xs md:text-sm mt-1 max-w-2xl">
            Synthesizes personalized, periodized workout protocols based on member goals, anthropometrics, and verified past lifting history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigate?.('workout-log')}
            className="px-4 py-2.5 bg-slate-100 text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors flex items-center gap-1.5"
          >
            <span>📋</span>
            <span>Workout Logs</span>
          </button>
          <button
            onClick={() => onNavigate?.('trainer-dashboard')}
            className="px-4 py-2.5 bg-slate-100 text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors flex items-center gap-1.5"
          >
            <span>💪</span>
            <span>Trainer Dashboard</span>
          </button>
        </div>
      </header>

      {/* Floating Alert / Toast */}
      {toastMessage && (
        <div className="p-4 bg-emerald-50 border-2 border-emerald-500/80 rounded-2xl text-emerald-950 flex items-center justify-between shadow-md shadow-emerald-500/10 animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-sm">
              ✓
            </span>
            <div>
              <p className="text-sm font-black">{toastMessage.title}</p>
              <p className="text-xs text-emerald-800 font-medium">{toastMessage.text}</p>
            </div>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-xs font-bold text-emerald-700 hover:text-emerald-900">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Athlete Identity Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                1. Athlete Profile & Target
              </h3>
              <button
                type="button"
                onClick={() => setCustomAthleteMode(!customAthleteMode)}
                className="text-[11px] font-bold text-lime-700 hover:text-lime-800 underline"
              >
                {customAthleteMode ? '← Pick Registered Member' : '+ Custom Athlete'}
              </button>
            </div>

            {!customAthleteMode ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase block mb-1">Registered Member</label>
                  <select
                    value={selectedMemberId}
                    onChange={(e) => handleSelectMember(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-lime-500 cursor-pointer"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} ({m.id}) · {m.gender || 'Athlete'} · {m.weight}kg
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400">Plan:</span>{' '}
                    <strong className="text-slate-800">{activeAthlete.membershipType || 'Standard'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Bodyweight:</span>{' '}
                    <strong className="text-slate-800">{activeAthlete.weight || 75} kg</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Height:</span>{' '}
                    <strong className="text-slate-800">{activeAthlete.height || 175} cm</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="col-span-2">
                  <label className="text-[10px] font-black uppercase text-slate-500">Athlete Name</label>
                  <input
                    type="text"
                    value={customAthlete.fullName}
                    onChange={(e) => setCustomAthlete({ ...customAthlete, fullName: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500">Age & Gender</label>
                  <div className="flex gap-1 mt-1">
                    <input
                      type="number"
                      value={customAthlete.age}
                      onChange={(e) => setCustomAthlete({ ...customAthlete, age: Number(e.target.value) })}
                      className="w-16 px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                    />
                    <select
                      value={customAthlete.gender}
                      onChange={(e) => setCustomAthlete({ ...customAthlete, gender: e.target.value })}
                      className="flex-1 px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500">Weight (kg)</label>
                  <input
                    type="number"
                    value={customAthlete.weight}
                    onChange={(e) => setCustomAthlete({ ...customAthlete, weight: Number(e.target.value) })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Goal Selector */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              2. Primary User Goal
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {GOAL_OPTIONS.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  onClick={() => setSelectedGoal(g.id)}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    selectedGoal === g.id
                      ? 'bg-lime-50 border-lime-500 ring-2 ring-lime-500/30'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-lg mb-1">{g.icon}</div>
                  <div className="text-xs font-black text-slate-900 leading-tight">{g.label}</div>
                  <div className="text-[10px] text-slate-500 mt-1 font-medium">{g.targetReps}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Fitness Level Selector */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              3. Current Fitness Level
            </h3>
            <div className="space-y-2">
              {FITNESS_LEVELS.map((lvl) => (
                <button
                  type="button"
                  key={lvl.id}
                  onClick={() => setSelectedFitnessLevel(lvl.id)}
                  className={`w-full p-3 rounded-2xl border text-left transition-all flex items-start justify-between gap-3 ${
                    selectedFitnessLevel === lvl.id
                      ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div>
                    <div className="text-xs font-black">{lvl.label}</div>
                    <div className={`text-[10px] mt-0.5 ${selectedFitnessLevel === lvl.id ? 'text-slate-300' : 'text-slate-500'}`}>
                      {lvl.description}
                    </div>
                  </div>
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${
                    selectedFitnessLevel === lvl.id ? 'bg-lime-400 text-slate-950' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {lvl.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Parameters & Equipment */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              4. Training Constraints & Structure
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500">Days / Week</label>
                <select
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  <option value={2}>2 Days / Week</option>
                  <option value={3}>3 Days / Week</option>
                  <option value={4}>4 Days / Week (Optimal)</option>
                  <option value={5}>5 Days / Week</option>
                  <option value={6}>6 Days / Week</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-500">Routine Split</label>
                <select
                  value={splitType}
                  onChange={(e) => setSplitType(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  <option value="Upper / Lower">Upper / Lower Split</option>
                  <option value="Push / Pull / Legs">Push / Pull / Legs (PPL)</option>
                  <option value="Full Body (3x)">Full Body (High Frequency)</option>
                  <option value="Body Part Bro Split">Body Part Bro Split</option>
                  <option value="Functional Conditioning">Functional Conditioning</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-500">Session Duration</label>
                <select
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  <option value="45 mins">45 Minutes (Express)</option>
                  <option value="60 mins">60 Minutes (Standard)</option>
                  <option value="75 mins">75 Minutes (High Volume)</option>
                  <option value="90 mins">90 Minutes (Advanced)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-500">Equipment</label>
                <select
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  <option value="Full Commercial Gym">Full Commercial Gym</option>
                  <option value="Barbell & Dumbbell Only">Barbell & Dumbbell Only</option>
                  <option value="Home Gym / Cables">Home Gym / Cables</option>
                  <option value="Bodyweight / Calisthenics">Bodyweight Only</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase text-slate-500">Weak-Point Focus Area</label>
                <select
                  value={focusArea}
                  onChange={(e) => setFocusArea(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  <option value="Balanced Overall Progression">Balanced Overall Progression</option>
                  <option value="Chest & Triceps Emphasis">Chest & Triceps Emphasis</option>
                  <option value="Back Thickness & Lat Width">Back Thickness & Lat Width</option>
                  <option value="Deltoid Cap & Shoulder Width">Deltoid Cap & Shoulder Width</option>
                  <option value="Quadriceps & Squat Strength">Quadriceps & Squat Strength</option>
                  <option value="Hamstrings & Posterior Chain">Hamstrings & Posterior Chain</option>
                  <option value="Core Stability & Hip Mobility">Core Stability & Hip Mobility</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase text-slate-500">Injury / Joint Limitations</label>
                <input
                  type="text"
                  value={limitations}
                  onChange={(e) => setLimitations(e.target.value)}
                  placeholder="e.g. Lower back sensitivity, knee pain"
                  className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-xs"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateRecommendations}
              disabled={isGenerating}
              className="w-full py-3.5 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl shadow-md shadow-lime-500/25 transition-all active:scale-95 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                  <span>Synthesizing Protocol...</span>
                </>
              ) : (
                <>
                  <span>⚡</span>
                  <span>Generate AI Recommendation</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: AI Output or Interactive Showcase (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Generating Animation Stage */}
          {isGenerating && (
            <div className="bg-white p-8 md:p-12 rounded-3xl border border-slate-200 text-center space-y-5 animate-in fade-in">
              <div className="w-16 h-16 border-4 border-lime-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  Calibrating Biomechanical Program...
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1 font-mono">
                  {generationStep || 'Consulting exercise physiology algorithms...'}
                </p>
              </div>
              <div className="max-w-md mx-auto p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left text-xs text-slate-600 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-lime-600 font-bold">✓</span>
                  <span>Goal: {selectedGoal}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lime-600 font-bold">✓</span>
                  <span>Level: {selectedFitnessLevel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lime-600 font-bold">✓</span>
                  <span>Schedule: {daysPerWeek} Days · {splitType}</span>
                </div>
              </div>
            </div>
          )}

          {/* Results Display */}
          {!isGenerating && recommendationResult && (
            <div className="space-y-6 animate-in slide-in-from-bottom duration-300">
              {/* Program Overview Banner */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 md:p-8 text-white border border-slate-700 shadow-md space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime-500/20 text-lime-400 border border-lime-500/30 text-xs font-black uppercase tracking-wider">
                    <span>⚡</span>
                    <span>{recommendationResult.source || 'Gemini 3.8 Flash'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyRoutine}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all border border-slate-700 cursor-pointer"
                    >
                      {copiedSuccess ? '✓ Copied!' : '📋 Copy Text'}
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all border border-slate-700 cursor-pointer"
                    >
                      🖨️ Print
                    </button>
                    {!customAthleteMode && (
                      <button
                        onClick={handleSaveToMemberProfile}
                        className="px-3.5 py-1.5 bg-lime-500 hover:bg-lime-400 text-slate-950 rounded-xl text-xs font-black uppercase transition-all shadow-md shadow-lime-500/25 cursor-pointer"
                      >
                        💾 Assign to Profile
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
                    {recommendationResult.programTitle}
                  </h2>
                  <p className="text-xs md:text-sm text-slate-300 mt-1 leading-relaxed">
                    {recommendationResult.programSummary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs border-t border-slate-800">
                  <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Target Adaptation</span>
                    <span className="font-bold text-lime-400">{recommendationResult.primaryAdaptation}</span>
                  </div>
                  <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Volume Dose</span>
                    <span className="font-bold text-white">{recommendationResult.weeklyVolumeStrategy}</span>
                  </div>
                  <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Fitness Calibration</span>
                    <span className="font-bold text-sky-400">{recommendationResult.fitnessLevelSuitability}</span>
                  </div>
                </div>
              </div>

              {/* Day Tabs */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-1">
                {recommendationResult.workoutDays?.map((day, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveDayTab(idx)}
                    className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all whitespace-nowrap cursor-pointer ${
                      activeDayTab === idx
                        ? 'bg-slate-900 text-white shadow-md'
                        : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    <span>{day.dayName.split(':')[0] || `Day ${idx + 1}`}</span>
                  </button>
                ))}
              </div>

              {/* Active Day Detail Card */}
              {recommendationResult.workoutDays?.[activeDayTab] && (
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-xs space-y-6">
                  {/* Day Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">
                        {recommendationResult.workoutDays[activeDayTab].dayName}
                      </h3>
                      <p className="text-xs text-slate-500 font-semibold mt-0.5">
                        Focus: <strong className="text-slate-800">{recommendationResult.workoutDays[activeDayTab].focus}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-bold">
                        ⏱️ {recommendationResult.workoutDays[activeDayTab].estimatedDuration}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-lime-100 text-lime-900 font-black">
                        ⚡ {recommendationResult.workoutDays[activeDayTab].targetRPE}
                      </span>
                    </div>
                  </div>

                  {/* Warmup Section */}
                  {recommendationResult.workoutDays[activeDayTab].warmup?.length > 0 && (
                    <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200/70 space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                        <span>🔥 Dynamic Activation & Mobility Warmup</span>
                      </span>
                      <ul className="text-xs text-amber-950 font-medium space-y-1">
                        {recommendationResult.workoutDays[activeDayTab].warmup.map((w, wIdx) => (
                          <li key={wIdx} className="flex items-center gap-2">
                            <span className="text-amber-600 font-bold">•</span>
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Prescribed Exercises List */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                      Prescribed Working Movements
                    </h4>

                    {recommendationResult.workoutDays[activeDayTab].exercises?.map((ex, exIdx) => (
                      <div
                        key={exIdx}
                        className="p-5 rounded-2xl bg-slate-50 hover:bg-slate-100/70 border border-slate-100 transition-all space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center space-x-3">
                            <span className="w-7 h-7 rounded-lg bg-slate-900 text-white font-black text-xs flex items-center justify-center">
                              {exIdx + 1}
                            </span>
                            <div>
                              <h5 className="text-sm font-black text-slate-900">{ex.name}</h5>
                              <span className="text-[10px] font-bold text-lime-800 bg-lime-100 px-2 py-0.5 rounded-full inline-block mt-0.5">
                                {ex.muscleGroup}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-xl font-black text-slate-900">
                              {ex.targetSets} Sets × {ex.targetReps}
                            </span>
                            <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-xl font-bold text-slate-700">
                              Load: {ex.prescribedLoad}
                            </span>
                            <span className="px-2 py-1 bg-slate-200/80 rounded-xl font-semibold text-slate-700 text-[11px]">
                              Rest: {ex.restSeconds}s
                            </span>
                          </div>
                        </div>

                        {/* Cues & Overload */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs border-t border-slate-200/70">
                          <div>
                            <span className="text-[10px] font-black uppercase text-slate-400 block">Biomechanical Cue</span>
                            <p className="text-slate-700 font-medium mt-0.5">{ex.coachingCues}</p>
                            {ex.tempo && (
                              <p className="text-[10px] text-slate-500 font-mono mt-1">Tempo: {ex.tempo}</p>
                            )}
                          </div>
                          <div>
                            <span className="text-[10px] font-black uppercase text-slate-400 block">Progressive Overload Strategy</span>
                            <p className="text-emerald-800 font-semibold mt-0.5">{ex.progressiveOverloadStrategy}</p>
                            {ex.alternativeExercise && (
                              <p className="text-[10px] text-slate-500 mt-1">
                                Swap: <span className="font-bold text-slate-700">{ex.alternativeExercise}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Cooldown Section */}
                  {recommendationResult.workoutDays[activeDayTab].cooldown?.length > 0 && (
                    <div className="p-4 bg-sky-50/60 rounded-2xl border border-sky-100 space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-sky-900 flex items-center gap-1.5">
                        <span>🧊 Parasympathetic Down-Regulation Cooldown</span>
                      </span>
                      <ul className="text-xs text-sky-900 font-medium space-y-1">
                        {recommendationResult.workoutDays[activeDayTab].cooldown.map((c, cIdx) => (
                          <li key={cIdx} className="flex items-center gap-2">
                            <span className="text-sky-600 font-bold">•</span>
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Nutrition & Recovery Protocol */}
              {recommendationResult.nutritionAndRecovery && (
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-xs space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🥗</span>
                    <h3 className="text-base font-black text-slate-900">
                      Nutritional Synergy & Adaptive Recovery
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-400">Energy & Caloric Adjustment</span>
                      <p className="font-semibold text-slate-800">{recommendationResult.nutritionAndRecovery.calorieAdjustment}</p>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-400">Daily Protein Target</span>
                      <p className="font-black text-emerald-800">{recommendationResult.nutritionAndRecovery.dailyProteinTarget}</p>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-400">Hydration & Electrolytes</span>
                      <p className="font-medium text-slate-800">{recommendationResult.nutritionAndRecovery.hydrationStrategy}</p>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-400">Deload Periodization</span>
                      <p className="font-medium text-slate-800">{recommendationResult.nutritionAndRecovery.deloadProtocol}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Empty State / Initial Instructions */}
          {!isGenerating && !recommendationResult && (
            <div className="bg-white rounded-3xl p-8 md:p-12 border border-slate-200/90 shadow-xs text-center space-y-5">
              <div className="w-16 h-16 rounded-3xl bg-lime-100 text-lime-950 font-black text-2xl flex items-center justify-center mx-auto shadow-sm">
                🤖
              </div>
              <div className="max-w-md mx-auto">
                <h3 className="text-xl font-black text-slate-900">
                  Ready to Recommend Precision Training
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                  Select an athlete, pick a primary goal (Hypertrophy, Strength, Fat Loss, Athletic Power), and specify the target fitness level. The engine uses Gemini 3.8 Flash to synthesize periodized splits, precise working loads, and progressive overload mechanics.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleGenerateRecommendations}
                  className="px-6 py-3 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md shadow-lime-500/25 transition-all active:scale-95 cursor-pointer"
                >
                  ⚡ Generate Sample Routine
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkoutRecommendationEngine;
