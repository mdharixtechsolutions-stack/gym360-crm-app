import React from 'react';

const Navbar = ({ onToggleSidebar, onLogout, title = 'Dashboard' }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex items-center justify-between shadow-xs">
      <div className="flex items-center space-x-3">
        <button 
          onClick={onToggleSidebar}
          className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight capitalize">{title}</h1>
          <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest hidden sm:block">Gym360 Operations Platform</p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="hidden sm:flex items-center space-x-2 bg-emerald-50 border border-emerald-200/80 px-3 py-1.5 rounded-full">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-emerald-800">System Live</span>
        </div>

        <div className="flex items-center space-x-3 pl-3 border-l border-slate-200">
          <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-300 overflow-hidden flex items-center justify-center font-bold text-slate-700 text-sm">
            G3
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-bold text-slate-900">Chief Administrator</p>
            <p className="text-[10px] text-slate-500">admin@gym360.com</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
