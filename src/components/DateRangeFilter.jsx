import React, { useState } from 'react';

const DateRangeFilter = ({
  startDate = '',
  endDate = '',
  onDateChange,
  onExportCSV,
  onExportPDF,
  showExportButtons = true,
  exportLabel = 'Report'
}) => {
  const [activePreset, setActivePreset] = useState('This Month');

  const getPresetDates = (preset) => {
    const today = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const toYMD = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    if (preset === 'Today') {
      const d = toYMD(today);
      return { from: d, to: d };
    }
    if (preset === 'This Week') {
      const first = new Date(today);
      const day = today.getDay() || 7; // Monday start
      first.setDate(today.getDate() - day + 1);
      return { from: toYMD(first), to: toYMD(today) };
    }
    if (preset === 'This Month') {
      const first = new Date(today.getFullYear(), today.getMonth(), 1);
      return { from: toYMD(first), to: toYMD(today) };
    }
    if (preset === 'This Year') {
      const first = new Date(today.getFullYear(), 0, 1);
      return { from: toYMD(first), to: toYMD(today) };
    }
    // All
    return { from: '2025-01-01', to: toYMD(today) };
  };

  const handlePresetClick = (preset) => {
    setActivePreset(preset);
    const { from, to } = getPresetDates(preset);
    onDateChange?.({ from, to, preset });
  };

  const handleCustomFrom = (val) => {
    setActivePreset('Custom');
    onDateChange?.({ from: val, to: endDate || val, preset: 'Custom' });
  };

  const handleCustomTo = (val) => {
    setActivePreset('Custom');
    onDateChange?.({ from: startDate || val, to: val, preset: 'Custom' });
  };

  return (
    <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      {/* Quick Presets & Date Inputs */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">
          Period:
        </span>
        {['Today', 'This Week', 'This Month', 'This Year', 'All'].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => handlePresetClick(p)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activePreset === p
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {p}
          </button>
        ))}

        {/* Date Inputs */}
        <div className="flex items-center gap-1.5 ml-0 sm:ml-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => handleCustomFrom(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-lime-500"
          />
          <span className="text-slate-400 text-xs">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => handleCustomTo(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-lime-500"
          />
        </div>
      </div>

      {/* Export Buttons */}
      {showExportButtons && (
        <div className="flex items-center gap-2">
          {onExportCSV && (
            <button
              type="button"
              onClick={onExportCSV}
              className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 active:scale-95"
            >
              <span>📊</span>
              <span>Export CSV</span>
            </button>
          )}

          {onExportPDF && (
            <button
              type="button"
              onClick={onExportPDF}
              className="px-3.5 py-1.5 bg-lime-500 text-slate-950 hover:bg-lime-400 rounded-xl text-xs font-black transition-all shadow-xs flex items-center gap-1.5 active:scale-95"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
              <span>Export PDF</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default DateRangeFilter;
