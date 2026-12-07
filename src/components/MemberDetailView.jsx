import React, { useState, useEffect } from 'react';
import { getWorkoutPlan } from '../services/geminiService';
import MemberWorkoutLog from './MemberWorkoutLog';
import MemberTransformationStory from './MemberTransformationStory';

const MemberDetailView = ({ member, invoices = [], progressLogs = [], onBack, onUpdateMember }) => {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [activeTab, setActiveTab] = useState('transformation'); // 'transformation' | 'workout' | 'diet' | 'billing' | 'log'
  const [isEditingManual, setIsEditingManual] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const [manualText, setManualText] = useState({
    workout: member.workoutPlan || '',
    diet: member.nutritionPlan || ''
  });

  const [manualNutrition, setManualNutrition] = useState({
    dailyCalories: member.dailyCalories || 2200,
    protein: member.protein || 150,
    carbs: member.carbs || 220,
    fat: member.fat || 65
  });

  const [manualWorkouts, setManualWorkouts] = useState(() => {
    try {
      if (member.workoutPlan && member.workoutPlan.startsWith('[')) {
        return JSON.parse(member.workoutPlan);
      }
    } catch (e) {}
    return [
      { name: 'Pushup', sets: '4', reps: '12' },
      { name: 'Barbell Bench Press', sets: '4', reps: '10' },
      { name: 'Barbell Back Squat', sets: '4', reps: '8' }
    ];
  });

  const fitnessGoals = ['Weight Loss', 'Weight Gain', 'Muscle Gain', 'Endurance', 'General Fitness', 'Powerlifting'];

  useEffect(() => {
    setManualText({
      workout: member.workoutPlan || '',
      diet: member.nutritionPlan || ''
    });
    setManualNutrition({
      dailyCalories: member.dailyCalories || 2200,
      protein: member.protein || 150,
      carbs: member.carbs || 220,
      fat: member.fat || 65
    });
    try {
      if (member.workoutPlan && member.workoutPlan.startsWith('[')) {
        setManualWorkouts(JSON.parse(member.workoutPlan));
      }
    } catch (e) {}
  }, [member]);

  const memberInvoices = invoices.filter(i => i.memberId === member.id);
  const totalPaid = memberInvoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
  const totalPending = memberInvoices.filter(i => i.status === 'Pending').reduce((sum, i) => sum + (Number(i.amount) || 0), 0);

  const weight = Number(member.weight) || 0;
  const height = Number(member.height) || 0;
  const bmiValue = weight > 0 && height > 0 ? (weight / ((height / 100) ** 2)) : 0;
  const bmiString = bmiValue > 0 ? bmiValue.toFixed(1) : 'N/A';

  const getBmiStatus = (val) => {
    if (val === 0) return { label: 'Incomplete', color: 'text-slate-500 bg-slate-100 border-slate-200', position: 0 };
    if (val < 18.5) return { label: 'Underweight', color: 'text-blue-700 bg-blue-50 border-blue-200', position: (val / 18.5) * 25 };
    if (val < 25) return { label: 'Normal Weight', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', position: 25 + ((val - 18.5) / 6.5) * 25 };
    if (val < 30) return { label: 'Overweight', color: 'text-amber-700 bg-amber-50 border-amber-200', position: 50 + ((val - 25) / 5) * 25 };
    return { label: 'Obese', color: 'text-red-700 bg-red-50 border-red-200', position: Math.min(75 + ((val - 30) / 10) * 25, 100) };
  };

  const status = getBmiStatus(bmiValue);

  const fetchPlan = async () => {
    setLoading(true);
    const result = await getWorkoutPlan({
      fullName: member.fullName,
      age: member.age,
      gender: member.gender,
      weight: member.weight,
      height: member.height,
      healthConditions: member.healthConditions || [],
      goal: member.goal || 'General Fitness'
    });
    setPlan(result);
    setLoading(false);
  };

  const handleSaveManual = () => {
    if (!onUpdateMember) return;
    onUpdateMember({
      ...member,
      workoutPlan: activeTab === 'workout' ? JSON.stringify(manualWorkouts) : member.workoutPlan,
      nutritionPlan: activeTab === 'diet' ? manualText.diet : member.nutritionPlan,
      dailyCalories: activeTab === 'diet' ? manualNutrition.dailyCalories : member.dailyCalories,
      protein: activeTab === 'diet' ? manualNutrition.protein : member.protein,
      carbs: activeTab === 'diet' ? manualNutrition.carbs : member.carbs,
      fat: activeTab === 'diet' ? manualNutrition.fat : member.fat
    });
    setIsEditingManual(false);
  };

  const handleUpdateGoal = (newGoal) => {
    if (!onUpdateMember) return;
    onUpdateMember({ ...member, goal: newGoal });
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-bottom duration-500">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div className="flex items-center space-x-4">
          <button 
            onClick={onBack} 
            className="p-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-slate-700 transition-all active:scale-95"
            title="Back to Member List"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <div>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">{member.fullName}</h2>
            <p className="text-slate-500 font-bold uppercase tracking-wider text-xs">{member.id} • {member.membershipType}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={() => window.print()} 
            className="bg-slate-100 text-slate-700 px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold hover:bg-slate-200 transition-all flex items-center space-x-2 no-print"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Print Passport</span>
          </button>
        </div>
      </header>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8">
        {/* Left Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 text-center shadow-xs">
            <div className="w-28 h-28 mx-auto rounded-2xl bg-lime-100 border-2 border-lime-300 flex items-center justify-center font-black text-3xl text-lime-950 mb-4 shadow-inner">
              {member.fullName?.charAt(0) || 'M'}
            </div>
            <h3 className="text-xl font-black text-slate-900">{member.fullName}</h3>
            <p className="text-xs text-slate-500 font-bold uppercase mt-1">{member.phone || 'No Contact'}</p>

            <div className="mt-4">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">Fitness Target</label>
              <select 
                value={member.goal || 'General Fitness'} 
                onChange={(e) => handleUpdateGoal(e.target.value)}
                className="bg-lime-100 border border-lime-300 text-lime-950 font-black text-xs px-3 py-2 rounded-xl outline-none w-full text-center cursor-pointer"
              >
                {fitnessGoals.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <p className="text-[10px] text-slate-500 uppercase font-black">Weight</p>
                <p className="text-lg font-black text-slate-900">{member.weight || '--'} kg</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <p className="text-[10px] text-slate-500 uppercase font-black">Height</p>
                <p className="text-lg font-black text-slate-900">{member.height || '--'} cm</p>
              </div>
            </div>

            {/* BMI Gauge */}
            <div className="mt-6 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-left">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-wider">BMI Score</p>
                  <p className="text-3xl font-black text-slate-900 leading-none">{bmiString}</p>
                </div>
                <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg border ${status.color}`}>
                  {status.label}
                </span>
              </div>
              <div className="h-2 w-full bg-slate-200 rounded-full flex overflow-hidden mt-3">
                <div className="h-full bg-blue-500 w-[25%]" title="Underweight" />
                <div className="h-full bg-emerald-500 w-[25%]" title="Normal" />
                <div className="h-full bg-amber-500 w-[25%]" title="Overweight" />
                <div className="h-full bg-red-500 w-[25%]" title="Obese" />
              </div>
            </div>
          </div>

          {/* Medical Info */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 space-y-3 shadow-xs">
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3 flex items-center">
              <svg className="mr-2 text-lime-600" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              Health Conditions
            </h4>
            {member.healthConditions && member.healthConditions.length > 0 ? (
              <div className="space-y-2">
                {member.healthConditions.map((c, i) => (
                  <span key={i} className="inline-block bg-red-50 text-red-700 border border-red-200 text-xs font-bold px-3 py-1 rounded-lg mr-2 mb-1">
                    {c}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 font-medium">No recorded health restrictions.</p>
            )}
          </div>
        </div>

        {/* Right Tabbed Section */}
        <div className="lg:col-span-3 space-y-6">
          {statusMsg && (
            <div className="p-4 bg-lime-50 border border-lime-300 text-lime-950 rounded-2xl flex items-center justify-between shadow-xs animate-in fade-in duration-300">
              <div className="flex items-center space-x-2">
                <span className="text-lime-600 font-black">✓</span>
                <span className="text-xs font-bold">{statusMsg}</span>
              </div>
              <button onClick={() => setStatusMsg('')} className="text-lime-800 hover:text-lime-950 text-xs font-bold">✕</button>
            </div>
          )}

          {/* Tab Selection */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200/90 shadow-xs">
            <div className="flex flex-wrap gap-1">
              <button 
                onClick={() => { setActiveTab('transformation'); setPlan(null); setIsEditingManual(false); }} 
                className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-1.5 ${
                  activeTab === 'transformation' 
                    ? 'bg-lime-500 text-slate-950 shadow-xs' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>🔥</span>
                <span>Transformation Story</span>
              </button>
              <button 
                onClick={() => { setActiveTab('workout'); setPlan(null); setIsEditingManual(false); }} 
                className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                  activeTab === 'workout' 
                    ? 'bg-lime-500 text-slate-950 shadow-xs' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Workout Hub
              </button>
              <button 
                onClick={() => { setActiveTab('diet'); setPlan(null); setIsEditingManual(false); }} 
                className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                  activeTab === 'diet' 
                    ? 'bg-lime-500 text-slate-950 shadow-xs' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Nutrition Hub
              </button>
              <button 
                onClick={() => { setActiveTab('log'); setPlan(null); setIsEditingManual(false); }} 
                className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                  activeTab === 'log' 
                    ? 'bg-lime-500 text-slate-950 shadow-xs' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                🏋️ Workout Log
              </button>
              <button 
                onClick={() => setActiveTab('billing')} 
                className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                  activeTab === 'billing' 
                    ? 'bg-lime-500 text-slate-950 shadow-xs' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Due Chart & Billing
              </button>
            </div>

            {activeTab !== 'billing' && activeTab !== 'log' && activeTab !== 'transformation' && !isEditingManual && (
              <button 
                onClick={() => setIsEditingManual(true)} 
                className="text-xs font-black text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl border border-slate-200 transition-all"
              >
                + Edit Plan
              </button>
            )}
          </div>

          {/* Transformation Story Tab */}
          {activeTab === 'transformation' && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs animate-in fade-in duration-300">
              <MemberTransformationStory
                member={member}
                progressLogs={progressLogs}
                onUpdateMember={onUpdateMember}
              />
            </div>
          )}

          {/* Live Workout Logger Tab */}
          {activeTab === 'log' && (
            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
              <MemberWorkoutLog preSelectedMember={member} members={[member]} />
            </div>
          )}

          {/* Billing & Due Chart Tab */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200/90 p-5 rounded-3xl shadow-xs">
                  <p className="text-xs font-bold text-slate-500 uppercase">Membership Plan</p>
                  <p className="text-xl font-black text-slate-900 mt-1">{member.membershipType}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Valid Until: {member.endDate}</p>
                </div>
                <div className="bg-white border border-slate-200/90 p-5 rounded-3xl shadow-xs">
                  <p className="text-xs font-bold text-slate-500 uppercase">Total Paid</p>
                  <p className="text-xl font-black text-emerald-600 mt-1">₹{totalPaid.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Settled Invoices</p>
                </div>
                <div className="bg-white border border-slate-200/90 p-5 rounded-3xl shadow-xs">
                  <p className="text-xs font-bold text-slate-500 uppercase">Outstanding Due</p>
                  <p className="text-xl font-black text-red-600 mt-1">₹{totalPending.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Pending Invoices</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs">
                <div className="p-5 border-b border-slate-100 bg-slate-50/60 flex justify-between items-center">
                  <h4 className="text-sm font-black text-slate-900 uppercase">Billing Ledger</h4>
                  <span className="text-xs font-bold text-slate-500">{memberInvoices.length} Transactions</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/30">
                        <th className="px-6 py-3.5">Invoice ID</th>
                        <th className="px-6 py-3.5">Date</th>
                        <th className="px-6 py-3.5">Amount</th>
                        <th className="px-6 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {memberInvoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-slate-50">
                          <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-700">{inv.id}</td>
                          <td className="px-6 py-3.5 text-xs text-slate-600">{inv.date}</td>
                          <td className="px-6 py-3.5 text-sm font-black text-slate-900">₹{Number(inv.amount).toLocaleString()}</td>
                          <td className="px-6 py-3.5">
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                              inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
                            }`}>
                              {inv.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {memberInvoices.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                            No billing transactions recorded
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Workout & Diet Tab */}
          {activeTab !== 'billing' && (
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 md:p-8 shadow-xs space-y-6">
              {isEditingManual ? (
                <div className="space-y-6">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                    <h4 className="text-lg font-black text-slate-900 uppercase">
                      Edit {activeTab === 'workout' ? 'Workout Routine' : 'Nutrition Profile'}
                    </h4>
                    <button onClick={() => setIsEditingManual(false)} className="text-slate-400 hover:text-slate-700">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                    </button>
                  </div>

                  {activeTab === 'workout' ? (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500 font-medium">Add exercises and configure sets and reps via dropdowns (e.g., Pushup 4 × 12):</p>
                      {manualWorkouts.map((ex, idx) => (
                        <div key={idx} className="flex flex-col sm:flex-row gap-3 items-end bg-slate-50 p-4 rounded-2xl border border-slate-200">
                          <div className="flex-1 space-y-1 w-full">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Exercise Name</label>
                            <input 
                              type="text"
                              value={ex.name}
                              onChange={(e) => {
                                const newW = [...manualWorkouts];
                                newW[idx].name = e.target.value;
                                setManualWorkouts(newW);
                              }}
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:ring-1 focus:ring-lime-500"
                              placeholder="e.g. Pushup"
                            />
                          </div>

                          <div className="w-28 space-y-1">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Sets (Dropdown)</label>
                            <select 
                              value={ex.sets}
                              onChange={(e) => {
                                const newW = [...manualWorkouts];
                                newW[idx].sets = e.target.value;
                                setManualWorkouts(newW);
                              }}
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:ring-1 focus:ring-lime-500 font-bold"
                            >
                              {[1, 2, 3, 4, 5, 6, 8, 10].map(n => <option key={n} value={n}>{n} Sets</option>)}
                            </select>
                          </div>

                          <div className="w-28 space-y-1">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Reps (Dropdown)</label>
                            <select 
                              value={ex.reps}
                              onChange={(e) => {
                                const newW = [...manualWorkouts];
                                newW[idx].reps = e.target.value;
                                setManualWorkouts(newW);
                              }}
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:ring-1 focus:ring-lime-500 font-bold"
                            >
                              {[4, 6, 8, 10, 12, 15, 20, 25, 30, 50].map(n => <option key={n} value={n}>{n} Reps</option>)}
                            </select>
                          </div>

                          <button 
                            type="button"
                            onClick={() => setManualWorkouts(manualWorkouts.filter((_, i) => i !== idx))}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all"
                            title="Remove Exercise"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                          </button>
                        </div>
                      ))}

                      <button 
                        type="button"
                        onClick={() => setManualWorkouts([...manualWorkouts, { name: '', sets: '4', reps: '12' }])}
                        className="w-full py-3 border-2 border-dashed border-slate-300 rounded-2xl text-slate-600 hover:text-slate-900 hover:border-lime-500 text-xs font-black uppercase tracking-wider transition-all"
                      >
                        + Add Exercise
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase">Total Calories (kcal)</label>
                          <input 
                            type="number"
                            value={manualNutrition.dailyCalories}
                            onChange={(e) => setManualNutrition({...manualNutrition, dailyCalories: Number(e.target.value)})}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none font-bold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase">Protein (g)</label>
                          <input 
                            type="number"
                            value={manualNutrition.protein}
                            onChange={(e) => setManualNutrition({...manualNutrition, protein: Number(e.target.value)})}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none font-bold text-lime-700"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase">Carbs (g)</label>
                          <input 
                            type="number"
                            value={manualNutrition.carbs}
                            onChange={(e) => setManualNutrition({...manualNutrition, carbs: Number(e.target.value)})}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none font-bold text-blue-700"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase">Fat / Lipids (g)</label>
                          <input 
                            type="number"
                            value={manualNutrition.fat}
                            onChange={(e) => setManualNutrition({...manualNutrition, fat: Number(e.target.value)})}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none font-bold text-amber-700"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-500 uppercase">Dietary Plan & Meal Breakdown</label>
                        <textarea 
                          rows={6}
                          value={manualText.diet}
                          onChange={(e) => setManualText({...manualText, diet: e.target.value})}
                          placeholder="Describe meals, timings, pre & post workout foods..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-900 outline-none focus:ring-1 focus:ring-lime-500"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                    <button 
                      onClick={() => setIsEditingManual(false)} 
                      className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleSaveManual} 
                      className="bg-lime-500 text-slate-950 px-6 py-2.5 rounded-xl font-black text-xs hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25"
                    >
                      Save Protocol
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {activeTab === 'workout' ? (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h4 className="text-base font-black text-slate-900 uppercase">Active Workout Routine</h4>
                        <button onClick={fetchPlan} className="text-xs font-black text-lime-700 bg-lime-100 hover:bg-lime-200 px-3.5 py-1.5 rounded-xl transition-all">
                          {loading ? 'Synthesizing...' : '⚡ Generate with AI'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {manualWorkouts.map((ex, i) => (
                          <div key={i} className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 flex justify-between items-center">
                            <div>
                              <p className="text-sm font-black text-slate-900">{ex.name}</p>
                              <span className="text-[11px] font-bold text-lime-800 bg-lime-100 px-2.5 py-0.5 rounded-md mt-1 inline-block border border-lime-200">
                                {ex.sets} Sets × {ex.reps} Reps
                              </span>
                            </div>
                            <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 text-xs font-bold">
                              #{i + 1}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h4 className="text-base font-black text-slate-900 uppercase">Nutrition Profile & Macros</h4>
                        <button onClick={fetchPlan} className="text-xs font-black text-lime-700 bg-lime-100 hover:bg-lime-200 px-3.5 py-1.5 rounded-xl transition-all">
                          {loading ? 'Synthesizing...' : '⚡ Optimize Macros with AI'}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center">
                          <p className="text-[10px] text-slate-500 uppercase font-black">Daily Energy</p>
                          <p className="text-2xl font-black text-slate-900 mt-1">{manualNutrition.dailyCalories} <span className="text-xs text-slate-400">kcal</span></p>
                        </div>
                        <div className="bg-lime-50 p-4 rounded-2xl border border-lime-200 text-center">
                          <p className="text-[10px] text-lime-800 uppercase font-black">Protein</p>
                          <p className="text-2xl font-black text-lime-900 mt-1">{manualNutrition.protein}g</p>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-2xl border border-blue-200 text-center">
                          <p className="text-[10px] text-blue-800 uppercase font-black">Carbohydrates</p>
                          <p className="text-2xl font-black text-blue-900 mt-1">{manualNutrition.carbs}g</p>
                        </div>
                        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 text-center">
                          <p className="text-[10px] text-amber-800 uppercase font-black">Fats</p>
                          <p className="text-2xl font-black text-amber-900 mt-1">{manualNutrition.fat}g</p>
                        </div>
                      </div>

                      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {manualText.diet || 'No detailed meal guide added yet. Click "Edit Plan" or "Generate with AI" to setup full dietary breakdown.'}
                      </div>
                    </div>
                  )}

                  {/* AI Generated Plan Display */}
                  {plan && (
                    <div className="mt-8 p-6 bg-lime-50 rounded-3xl border border-lime-200 space-y-4 animate-in fade-in duration-300">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-lime-900 uppercase tracking-wider">AI Protocol Recommendation Ready</span>
                        <button 
                          onClick={() => {
                            if (activeTab === 'workout' && plan.workoutPlan) {
                              const newExs = plan.workoutPlan.flatMap(d => d.exercises.map(ex => ({
                                name: ex.name,
                                sets: ex.sets.split(' ')[0] || '3',
                                reps: ex.sets.split(' ').pop() || '12'
                              })));
                              setManualWorkouts(newExs);
                            } else if (activeTab === 'diet' && plan.dietPlan) {
                              setManualNutrition({
                                dailyCalories: plan.dietPlan.dailyCalories,
                                protein: plan.dietPlan.macros.protein,
                                carbs: plan.dietPlan.macros.carbs,
                                fat: plan.dietPlan.macros.fat
                              });
                              setManualText(prev => ({
                                ...prev,
                                diet: plan.dietPlan.meals.map(m => `${m.time} - ${m.label}: ${m.description}`).join('\n\n')
                              }));
                            }
                            setPlan(null);
                            setStatusMsg('AI protocol loaded into active editor. Click "Save Protocol" to commit.');
                            setTimeout(() => setStatusMsg(''), 4000);
                          }}
                          className="bg-lime-500 text-slate-950 font-black text-xs px-4 py-2 rounded-xl shadow-xs hover:bg-lime-400"
                        >
                          Apply to Profile
                        </button>
                      </div>
                      <p className="text-xs text-slate-700">Calculated for goal: <b>{member.goal}</b> with daily intake of {plan.dietPlan?.dailyCalories} kcal.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemberDetailView;
