import React, { useState, useRef } from 'react';
import { getPlaceholderSvg, calculateTransformationMetrics } from '../utils/transformationAssets';

const MemberTransformationStory = ({
  member,
  progressLogs = [],
  onUpdateMember
}) => {
  const [viewMode, setViewMode] = useState('slider'); // 'slider' | 'dual'
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [isEditingPhotos, setIsEditingPhotos] = useState(false);

  // Edit transformation state
  const [editForm, setEditForm] = useState(() => ({
    before: {
      imageUrl: member?.transformation?.before?.imageUrl || '',
      date: member?.transformation?.before?.date || member?.startDate || '2026-01-10',
      weight: member?.transformation?.before?.weight || 88,
      bodyFat: member?.transformation?.before?.bodyFat || 25,
      notes: member?.transformation?.before?.notes || 'Joining baseline physical condition.'
    },
    after: {
      imageUrl: member?.transformation?.after?.imageUrl || '',
      date: member?.transformation?.after?.date || new Date().toISOString().split('T')[0],
      weight: member?.transformation?.after?.weight || member?.weight || 78,
      bodyFat: member?.transformation?.after?.bodyFat || 16,
      notes: member?.transformation?.after?.notes || 'Current progress transformation.'
    },
    durationDays: member?.transformation?.durationDays || 90
  }));

  const containerRef = useRef(null);

  // Derive active transformation object
  const transformation = member?.transformation || {
    before: {
      imageUrl: '',
      fallbackType: member?.gender === 'Female' ? 'female_before' : 'male_before',
      date: member?.startDate || '2026-01-10',
      weight: Number(member?.weight) ? Number(member?.weight) + 10 : 85,
      bodyFat: 26,
      notes: 'Initial Baseline: Assessment upon enrollment.'
    },
    after: {
      imageUrl: '',
      fallbackType: member?.gender === 'Female' ? 'female_after' : 'male_after',
      date: new Date().toISOString().split('T')[0],
      weight: Number(member?.weight) || 75,
      bodyFat: 16,
      notes: 'Current Progress: Lean recomposition milestone achieved.'
    },
    durationDays: 90
  };

  const metrics = calculateTransformationMetrics(transformation);

  const fallbackBefore = getPlaceholderSvg(
    transformation.before?.fallbackType || (member?.gender === 'Female' ? 'female_before' : 'male_before'),
    member?.fullName
  );
  const fallbackAfter = getPlaceholderSvg(
    transformation.after?.fallbackType || (member?.gender === 'Female' ? 'female_after' : 'male_after'),
    member?.fullName
  );

  const [beforeImgSrc, setBeforeImgSrc] = useState(transformation.before?.imageUrl || fallbackBefore);
  const [afterImgSrc, setAfterImgSrc] = useState(transformation.after?.imageUrl || fallbackAfter);

  // Slider Mouse/Touch Handlers
  const handleSliderMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    handleSliderMove(e.clientX);
  };

  const handleTouchMove = (e) => {
    if (e.touches && e.touches[0]) {
      handleSliderMove(e.touches[0].clientX);
    }
  };

  // Image Upload helper for direct file drag-and-drop / file selector
  const handleFileUpload = (type, file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      if (type === 'before') {
        setEditForm(prev => ({
          ...prev,
          before: { ...prev.before, imageUrl: dataUrl }
        }));
        setBeforeImgSrc(dataUrl);
      } else {
        setEditForm(prev => ({
          ...prev,
          after: { ...prev.after, imageUrl: dataUrl }
        }));
        setAfterImgSrc(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveTransformationData = (e) => {
    e.preventDefault();
    if (!onUpdateMember) return;

    const updatedTransformation = {
      before: {
        ...editForm.before,
        weight: Number(editForm.before.weight),
        bodyFat: Number(editForm.before.bodyFat)
      },
      after: {
        ...editForm.after,
        weight: Number(editForm.after.weight),
        bodyFat: Number(editForm.after.bodyFat)
      },
      durationDays: Number(editForm.durationDays) || 90
    };

    onUpdateMember({
      ...member,
      weight: updatedTransformation.after.weight,
      transformation: updatedTransformation
    });

    setIsEditingPhotos(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Bar: View Mode & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center space-x-2">
            <span>🔥</span>
            <span>Transformation Story</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified Before & After fitness visual evidence and body recomp metrics.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* Segmented control for comparison view */}
          <div className="bg-slate-200/80 p-1 rounded-xl flex items-center text-xs font-bold">
            <button
              onClick={() => setViewMode('slider')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'slider' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Interactive Slider
            </button>
            <button
              onClick={() => setViewMode('dual')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'dual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Dual Card View
            </button>
          </div>

          <button
            onClick={() => setIsEditingPhotos(!isEditingPhotos)}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            <span>{isEditingPhotos ? 'Close Upload' : 'Upload Photos'}</span>
          </button>

          <button
            onClick={() => setShowCertificateModal(true)}
            className="px-4 py-1.5 rounded-xl bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center space-x-1.5 shadow-xs cursor-pointer active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
            <span>Transformation Certificate</span>
          </button>
        </div>
      </div>

      {/* Photo Upload / Update Panel (Collapsible) */}
      {isEditingPhotos && (
        <form onSubmit={handleSaveTransformationData} className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-5 animate-in fade-in duration-300">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h4 className="text-sm font-black text-slate-900">Upload & Edit Transformation Details</h4>
              <p className="text-xs text-slate-500 mt-0.5">Drag & drop or select PNG/JPG images for Before and Current Progress photos.</p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingPhotos(false)}
              className="text-xs text-slate-400 hover:text-slate-700 font-bold"
            >
              ✕ Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card 1: Before Image */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-slate-700 tracking-wider">
                  1. Before Image (Joining Photo)
                </span>
                <span className="text-[10px] font-bold text-slate-400">Baseline</span>
              </div>

              {/* Upload Dropzone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileUpload('before', e.dataTransfer.files[0]);
                  }
                }}
                className="border-2 border-dashed border-slate-200 hover:border-lime-500 rounded-2xl p-4 text-center cursor-pointer transition-all bg-slate-50 hover:bg-lime-50/20 group relative overflow-hidden"
              >
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileUpload('before', e.target.files[0]);
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                />
                <div className="flex flex-col items-center justify-center space-y-2 py-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-lime-100 text-slate-600 group-hover:text-lime-700 flex items-center justify-center transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  </div>
                  <p className="text-xs font-bold text-slate-800">
                    Drag & drop or <span className="text-lime-600 underline">browse photo</span>
                  </p>
                  <p className="text-[10px] text-slate-400">PNG, JPG up to 10MB</p>
                </div>
              </div>

              {/* Input details */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Date of Joining</label>
                  <input
                    type="date"
                    value={editForm.before.date}
                    onChange={(e) => setEditForm(prev => ({
                      ...prev,
                      before: { ...prev.before, date: e.target.value }
                    }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Initial Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.before.weight}
                    onChange={(e) => setEditForm(prev => ({
                      ...prev,
                      before: { ...prev.before, weight: Number(e.target.value) }
                    }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Body Fat %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.before.bodyFat}
                    onChange={(e) => setEditForm(prev => ({
                      ...prev,
                      before: { ...prev.before, bodyFat: Number(e.target.value) }
                    }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    value={editForm.durationDays}
                    onChange={(e) => setEditForm(prev => ({
                      ...prev,
                      durationDays: Number(e.target.value)
                    }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Joining Notes</label>
                <input
                  type="text"
                  value={editForm.before.notes}
                  onChange={(e) => setEditForm(prev => ({
                    ...prev,
                    before: { ...prev.before, notes: e.target.value }
                  }))}
                  placeholder="e.g. Sedentary routine, lower back stiffness..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
                />
              </div>
            </div>

            {/* Card 2: After Image */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-slate-700 tracking-wider">
                  2. After Image / Current Progress
                </span>
                <span className="text-[10px] font-bold text-lime-600 bg-lime-100 px-2 py-0.5 rounded">Milestone</span>
              </div>

              {/* Upload Dropzone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileUpload('after', e.dataTransfer.files[0]);
                  }
                }}
                className="border-2 border-dashed border-slate-200 hover:border-lime-500 rounded-2xl p-4 text-center cursor-pointer transition-all bg-slate-50 hover:bg-lime-50/20 group relative overflow-hidden"
              >
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileUpload('after', e.target.files[0]);
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                />
                <div className="flex flex-col items-center justify-center space-y-2 py-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-lime-100 text-slate-600 group-hover:text-lime-700 flex items-center justify-center transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  </div>
                  <p className="text-xs font-bold text-slate-800">
                    Drag & drop or <span className="text-lime-600 underline">browse photo</span>
                  </p>
                  <p className="text-[10px] text-slate-400">PNG, JPG up to 10MB</p>
                </div>
              </div>

              {/* Input details */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Date of Log</label>
                  <input
                    type="date"
                    value={editForm.after.date}
                    onChange={(e) => setEditForm(prev => ({
                      ...prev,
                      after: { ...prev.after, date: e.target.value }
                    }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Current Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.after.weight}
                    onChange={(e) => setEditForm(prev => ({
                      ...prev,
                      after: { ...prev.after, weight: Number(e.target.value) }
                    }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Current Body Fat %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.after.bodyFat}
                    onChange={(e) => setEditForm(prev => ({
                      ...prev,
                      after: { ...prev.after, bodyFat: Number(e.target.value) }
                    }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Progress Remarks</label>
                <input
                  type="text"
                  value={editForm.after.notes}
                  onChange={(e) => setEditForm(prev => ({
                    ...prev,
                    after: { ...prev.after, notes: e.target.value }
                  }))}
                  placeholder="e.g. 12 kg fat loss, lean muscle definition, squat PR..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsEditingPhotos(false)}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-lime-500 hover:bg-lime-400 text-slate-950 text-xs font-black uppercase tracking-wider rounded-xl shadow-xs transition-all cursor-pointer"
            >
              Save Transformation Changes
            </button>
          </div>
        </form>
      )}

      {/* Main Visual Display: Interactive Slider OR Dual-Card View */}
      {viewMode === 'slider' ? (
        <div className="bg-slate-900 rounded-3xl p-4 md:p-6 text-white shadow-xl overflow-hidden border border-slate-800">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-3 px-2">
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
              <span>BEFORE: {transformation.before.date} ({transformation.before.weight} kg)</span>
            </span>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              Drag slider or move slider bar below to compare
            </span>
            <span className="flex items-center space-x-1.5 text-lime-400">
              <span className="w-2.5 h-2.5 rounded-full bg-lime-500"></span>
              <span>AFTER: {transformation.after.date} ({transformation.after.weight} kg)</span>
            </span>
          </div>

          {/* Draggable Interactive Comparison Container */}
          <div
            ref={containerRef}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            onTouchMove={handleTouchMove}
            className="relative w-full aspect-[4/3] sm:aspect-[16/9] md:aspect-[21/9] max-h-[500px] rounded-2xl overflow-hidden cursor-ew-resize select-none bg-slate-950"
          >
            {/* Background Layer: AFTER IMAGE */}
            <div className="absolute inset-0 w-full h-full flex items-center justify-center">
              <img
                src={afterImgSrc}
                alt={`${member.fullName} After Transformation`}
                referrerPolicy="no-referrer"
                onError={() => setAfterImgSrc(fallbackAfter)}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute bottom-4 right-4 bg-slate-950/80 backdrop-blur-xs border border-lime-500/40 text-lime-400 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider">
                AFTER · {transformation.after.weight} kg ({transformation.after.bodyFat}%)
              </div>
            </div>

            {/* Foreground Clipped Layer: BEFORE IMAGE */}
            <div
              className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none"
              style={{
                clipPath: `inset(0 ${100 - sliderPosition}% 0 0)`
              }}
            >
              <img
                src={beforeImgSrc}
                alt={`${member.fullName} Before Transformation`}
                referrerPolicy="no-referrer"
                onError={() => setBeforeImgSrc(fallbackBefore)}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-xs border border-slate-700 text-slate-300 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider">
                BEFORE · {transformation.before.weight} kg ({transformation.before.bodyFat}%)
              </div>
            </div>

            {/* Divider Line Handle */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize shadow-[0_0_15px_rgba(0,0,0,0.7)]"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-lg font-black text-[10px] border-2 border-lime-500">
                ⇄
              </div>
            </div>
          </div>

          {/* Smooth Range Slider Input underneath */}
          <div className="mt-4 px-2 flex items-center space-x-4">
            <span className="text-[11px] font-mono text-slate-400 uppercase">Baseline</span>
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={(e) => setSliderPosition(Number(e.target.value))}
              className="flex-1 accent-lime-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <span className="text-[11px] font-mono text-lime-400 uppercase">90-Day Peak</span>
          </div>
        </div>
      ) : (
        /* Dual-Card Side-by-Side View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card: Before */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                Initial Baseline
              </span>
              <span className="text-xs font-bold font-mono text-slate-400">
                {transformation.before.date}
              </span>
            </div>

            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-slate-900 relative">
              <img
                src={beforeImgSrc}
                alt={`${member.fullName} Before`}
                referrerPolicy="no-referrer"
                onError={() => setBeforeImgSrc(fallbackBefore)}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-xs text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-lg">
                Joining Photo
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] uppercase font-bold text-slate-400">Starting Weight</p>
                <p className="text-base font-black text-slate-900 font-mono tabular-nums">{transformation.before.weight} kg</p>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] uppercase font-bold text-slate-400">Body Fat %</p>
                <p className="text-base font-black text-slate-900 font-mono tabular-nums">{transformation.before.bodyFat}%</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 italic">
              "{transformation.before.notes || 'No baseline notes recorded.'}"
            </p>
          </div>

          {/* Card: After */}
          <div className="bg-white border-2 border-lime-400/80 rounded-3xl p-5 shadow-xs space-y-4 relative">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-lime-700 bg-lime-100 px-2.5 py-0.5 rounded-lg">
                Current Milestone
              </span>
              <span className="text-xs font-bold font-mono text-slate-500">
                {transformation.after.date}
              </span>
            </div>

            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-slate-900 relative">
              <img
                src={afterImgSrc}
                alt={`${member.fullName} After`}
                referrerPolicy="no-referrer"
                onError={() => setAfterImgSrc(fallbackAfter)}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute top-3 right-3 bg-lime-500 text-slate-950 text-[10px] font-black uppercase px-2.5 py-1 rounded-lg shadow-sm">
                ★ 90-Day Peak
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-lime-50/70 p-2.5 rounded-xl border border-lime-200">
                <p className="text-[10px] uppercase font-bold text-lime-800">Current Weight</p>
                <p className="text-base font-black text-slate-950 font-mono tabular-nums">{transformation.after.weight} kg</p>
              </div>
              <div className="bg-lime-50/70 p-2.5 rounded-xl border border-lime-200">
                <p className="text-[10px] uppercase font-bold text-lime-800">Body Fat %</p>
                <p className="text-base font-black text-slate-950 font-mono tabular-nums">{transformation.after.bodyFat}%</p>
              </div>
            </div>

            <p className="text-xs text-slate-700 bg-lime-50/40 p-3 rounded-xl border border-lime-200 font-medium">
              "{transformation.after.notes || 'Consistent physical gains achieved.'}"
            </p>
          </div>
        </div>
      )}

      {/* Key Metric Badges requested by user */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
          Transformation Milestones & Core Results
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Badge 1: Weight Difference */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center space-x-3.5">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg font-black ${
              metrics.weightType === 'loss' ? 'bg-emerald-100 text-emerald-700' : 'bg-lime-100 text-lime-800'
            }`}>
              ⚖️
            </div>
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Weight Difference</p>
              <p className="text-lg font-black text-slate-900 font-mono tabular-nums">
                {metrics.weightDiffText}
              </p>
            </div>
          </div>

          {/* Badge 2: Duration */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-lg font-black">
              ⏱️
            </div>
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Program Duration</p>
              <p className="text-lg font-black text-slate-900 font-mono tabular-nums">
                {metrics.durationText}
              </p>
            </div>
          </div>

          {/* Badge 3: Body Fat % Change */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-lg font-black">
              📉
            </div>
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Body Fat % Change</p>
              <p className="text-lg font-black text-slate-900 font-mono tabular-nums">
                {metrics.bodyFatDiffText}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Gym360 Printable Transformation Certificate Modal */}
      {showCertificateModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 space-y-6 shadow-2xl max-h-[92vh] overflow-y-auto border border-slate-100">
            {/* Header with Print / Close */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 no-print">
              <div>
                <span className="text-xs font-bold text-lime-600 uppercase tracking-wider">Gym360 Official Certificate</span>
                <h3 className="text-lg font-black text-slate-900">Member Transformation Award</h3>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs flex items-center space-x-1.5 cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
                  <span>Print Certificate</span>
                </button>
                <button
                  onClick={() => setShowCertificateModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Printable Certificate Template */}
            <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-b from-white to-slate-50 border-4 border-double border-lime-400/90 text-slate-900 space-y-6 relative overflow-hidden">
              {/* Corner Accents */}
              <div className="absolute top-2 left-2 text-lime-500 text-xs">◆</div>
              <div className="absolute top-2 right-2 text-lime-500 text-xs">◆</div>
              <div className="absolute bottom-2 left-2 text-lime-500 text-xs">◆</div>
              <div className="absolute bottom-2 right-2 text-lime-500 text-xs">◆</div>

              {/* Gym360 Header */}
              <div className="text-center space-y-1">
                <div className="inline-flex items-center space-x-2 bg-slate-900 text-white px-3.5 py-1 rounded-full text-xs font-black tracking-widest uppercase">
                  <span>GYM360</span>
                  <span className="text-lime-400">FITNESS CLUB</span>
                </div>
                <h2 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                  Certificate of Transformation
                </h2>
                <p className="text-xs text-slate-500 font-medium tracking-wide">
                  This certifies the exceptional physical achievement and dedication of
                </p>
              </div>

              {/* Member Name */}
              <div className="text-center border-b border-t border-slate-200 py-3">
                <p className="text-3xl font-black text-slate-950 tracking-tight">{member.fullName}</p>
                <p className="text-xs text-slate-500 font-bold uppercase mt-0.5">
                  Member ID: {member.id} • {member.membershipType}
                </p>
              </div>

              {/* Side-by-Side Photos */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center space-y-2">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                    <img
                      src={beforeImgSrc}
                      alt="Before"
                      referrerPolicy="no-referrer"
                      onError={() => setBeforeImgSrc(fallbackBefore)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-[11px] font-mono text-slate-600">
                    <strong>BEFORE:</strong> {transformation.before.date} · {transformation.before.weight} kg ({transformation.before.bodyFat}%)
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 border-2 border-lime-500">
                    <img
                      src={afterImgSrc}
                      alt="After"
                      referrerPolicy="no-referrer"
                      onError={() => setAfterImgSrc(fallbackAfter)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-[11px] font-mono text-lime-800">
                    <strong>AFTER:</strong> {transformation.after.date} · {transformation.after.weight} kg ({transformation.after.bodyFat}%)
                  </div>
                </div>
              </div>

              {/* Metric Highlights Strip */}
              <div className="grid grid-cols-3 gap-2 bg-slate-100 p-3 rounded-xl text-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-black block">Net Weight</span>
                  <span className="font-mono font-black text-slate-900">{metrics.weightDiffText}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-black block">Timeframe</span>
                  <span className="font-mono font-black text-slate-900">{metrics.durationText}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-black block">Body Fat</span>
                  <span className="font-mono font-black text-slate-900">{metrics.bodyFatDiffText}</span>
                </div>
              </div>

              {/* Endorsement & Signatures */}
              <div className="flex justify-between items-end pt-4 border-t border-slate-200 text-xs">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Head Coach Endorsement</p>
                  <p className="font-bold text-slate-800">{member.trainerName || 'Vikram Singh'}</p>
                  <p className="text-[10px] text-slate-400">Master Fitness Coach</p>
                </div>
                <div className="text-center">
                  <div className="w-14 h-14 rounded-full border-2 border-dashed border-lime-500 flex items-center justify-center text-[10px] font-black text-lime-700 mx-auto uppercase">
                    SEALED
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Issue Date</p>
                  <p className="font-mono font-bold text-slate-800">{new Date().toISOString().split('T')[0]}</p>
                  <p className="text-[10px] text-slate-400">Gym360 Club</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberTransformationStory;
