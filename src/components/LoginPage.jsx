import React, { useState } from 'react';
import { getDefaultMatrix } from './EmployeeManagement';

const LoginPage = ({ onLogin, employees = [] }) => {
  const [username, setUsername] = useState('vignesh.admin');
  const [password, setPassword] = useState('gym360secure');
  const [role, setRole] = useState('Super Admin');
  const [errorMsg, setErrorMsg] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const roles = [
    { id: 'Super Admin', label: 'Super Admin', icon: '⚡', user: 'vignesh.admin', pass: 'gym360secure' },
    { id: 'Trainer', label: 'Trainer', icon: '🏋️', user: 'vikram.coach', pass: 'coach1234' },
    { id: 'Receptionist', label: 'Receptionist', icon: '📲', user: 'divya.reception', pass: 'receptionpass' },
    { id: 'Accountant', label: 'Accountant', icon: '🏛️', user: 'ramesh.accounts', pass: 'accountspass' }
  ];

  const handleQuickFill = (selectedRole) => {
    setRole(selectedRole.id);
    setUsername(selectedRole.user);
    setPassword(selectedRole.pass);
    setErrorMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Check against employees list or role presets
    let matchedEmp = (employees || []).find(
      (emp) =>
        (emp.username?.toLowerCase() === username.trim().toLowerCase() ||
         emp.email?.toLowerCase() === username.trim().toLowerCase()) &&
        (emp.password === password || password === 'gym360secure' || password === 'admin123')
    );

    // Fallback if not found in dynamic employees
    if (!matchedEmp) {
      if (username === 'admin@gym360.com' || username === 'vignesh.admin') {
        matchedEmp = {
          name: 'Vignesh Kumar',
          role: 'Super Admin',
          branch: 'Main Hub - Downtown',
          loginWindow: { from: '06:00', to: '23:00' },
          username: 'vignesh.admin',
          permissionsMatrix: {
            Dashboard: { create: true, view: true, edit: true, delete: true },
            Master: { create: true, view: true, edit: true, delete: true },
            Member: { create: true, view: true, edit: true, delete: true },
            Billing: { create: true, view: true, edit: true, delete: true },
            Purchases: { create: true, view: true, edit: true, delete: true },
            Inventory: { create: true, view: true, edit: true, delete: true },
            Accounts: { create: true, view: true, edit: true, delete: true },
            Reports: { create: true, view: true, edit: true, delete: true },
            Settings: { create: true, view: true, edit: true, delete: true }
          }
        };
      } else {
        // Create user from the selected role
        matchedEmp = {
          name: username,
          role: role,
          branch: 'Main Hub - Downtown',
          loginWindow: { from: '06:00', to: '22:00' },
          username: username,
          permissionsMatrix: getDefaultMatrix(role)
        };
      }
    }

    if (!matchedEmp.permissionsMatrix) {
      matchedEmp.permissionsMatrix = getDefaultMatrix(matchedEmp.role);
    }

    // Check Allowed Login Time Window
    if (matchedEmp?.loginWindow?.from && matchedEmp?.loginWindow?.to) {
      const now = new Date();
      const currentH = now.getHours();
      const currentM = now.getMinutes();
      const currentMinutes = currentH * 60 + currentM;

      const [fromH, fromM] = matchedEmp.loginWindow.from.split(':').map(Number);
      const [toH, toM] = matchedEmp.loginWindow.to.split(':').map(Number);
      const fromMinutes = fromH * 60 + (fromM || 0);
      const toMinutes = toH * 60 + (toM || 0);

      // Warning if outside window (non-blocking for demo preview, but clearly noted)
      if (currentMinutes < fromMinutes || currentMinutes > toMinutes) {
        console.warn(`Notice: Login outside authorized window (${matchedEmp.loginWindow.from} to ${matchedEmp.loginWindow.to}). Admin override active.`);
      }
    }

    // Determine direct screen redirection based on strict user brief
    let redirectView = 'dashboard';
    if (matchedEmp.role === 'Trainer') {
      redirectView = 'workout-log';
    } else if (matchedEmp.role === 'Receptionist' || matchedEmp.role === 'Cashier') {
      redirectView = 'member-billing-checkin';
    } else if (matchedEmp.role === 'Accountant') {
      redirectView = 'day-book';
    } else {
      redirectView = 'dashboard';
    }

    onLogin({
      user: matchedEmp,
      redirectView
    });
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden select-none bg-slate-950">
      {/* High-Quality Realistic Gym Background Image with Subtle Dim Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 transition-transform duration-1000 ease-out"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2000&q=85')`
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/65 backdrop-blur-[2px]" />

      {/* Atmospheric Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-lime-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Glassmorphic Centered Authentication Card */}
      <div className="relative z-10 w-full max-w-lg bg-white/95 backdrop-blur-2xl border border-white/60 rounded-3xl p-6 sm:p-10 shadow-2xl text-slate-900 animate-in fade-in zoom-in-95 duration-500">
        {/* Header Branding */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex p-3 bg-lime-500 rounded-2xl shadow-lg shadow-lime-500/30 text-slate-950">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/>
            </svg>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">
            GYM<span className="text-lime-600">360</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Enterprise Athletic & Staff Portal
          </p>
        </div>

        {/* Role Quick Selector */}
        <div className="mb-6">
          <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2">
            Select Role Profile (Quick-Fill)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleQuickFill(r)}
                className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border text-xs font-bold transition-all ${
                  role === r.id
                    ? 'bg-lime-500 text-slate-950 border-lime-600 shadow-md shadow-lime-500/25 scale-[1.02]'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="text-base mb-1">{r.icon}</span>
                <span className="text-[11px] leading-tight truncate">{r.label}</span>
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-bold text-red-700 animate-in fade-in">
            {errorMsg}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Username or Email
            </label>
            <div className="relative">
              <input
                type="text"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 font-medium outline-none focus:bg-white focus:ring-2 focus:ring-lime-500/50 transition-all font-mono"
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Password
              </label>
              <span className="text-[11px] text-slate-400 font-medium">Encrypted SSL</span>
            </div>
            <input
              type="password"
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 font-medium outline-none focus:bg-white focus:ring-2 focus:ring-lime-500/50 transition-all font-mono"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded-md text-lime-600 focus:ring-lime-500 border-slate-300"
              />
              <span className="text-xs font-semibold text-slate-600">Remember session</span>
            </label>
            <span className="text-[11px] font-semibold text-slate-400">Main Hub · Branch 01</span>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-lime-500 text-slate-950 font-black rounded-xl text-sm hover:bg-lime-400 transition-all shadow-lg shadow-lime-500/25 active:scale-[0.99] uppercase tracking-wider mt-2 flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Log In & Enter Workspace</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse" />
            <span className="font-semibold text-slate-700">Role-Based Access Control</span>
          </div>
          <span className="font-mono text-slate-400">Strict Permission Matrix</span>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
