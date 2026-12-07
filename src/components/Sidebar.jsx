import React, { useState, useEffect } from 'react';
import { t } from '../services/i18n';

const Sidebar = ({ currentView, onViewChange, onLogout, isOpen, setIsOpen, currentUser }) => {
  // Dropdown open states - all collapsed initially by default
  const [openDropdowns, setOpenDropdowns] = useState({
    master: false,
    member: false,
    billing: false,
    accounts: false,
    reports: false,
    employee: false,
    settings: false
  });

  const canView = (moduleKey) => {
    if (!currentUser) return true;
    const role = currentUser.role || 'Super Admin';
    if (role === 'Super Admin' || role === 'Admin') return true;

    // Check granular screen-level permission matrix
    if (currentUser.permissionsMatrix && currentUser.permissionsMatrix[moduleKey]) {
      return !!currentUser.permissionsMatrix[moduleKey].view;
    }

    if (role === 'Trainer') {
      return ['Dashboard', 'Member', 'Reports', 'Employee'].includes(moduleKey);
    }
    if (role === 'Receptionist' || role === 'Cashier') {
      return ['Dashboard', 'Member', 'Billing', 'Reports'].includes(moduleKey);
    }
    if (role === 'Accountant') {
      return ['Dashboard', 'Billing', 'Purchases', 'Inventory', 'Accounts', 'Reports', 'Employee'].includes(moduleKey);
    }
    return true;
  };

  // Automatically expand parent dropdown ONLY if an active sub-item is navigated to
  useEffect(() => {
    if (['packages', 'suppliers'].includes(currentView)) {
      setOpenDropdowns((prev) => ({ ...prev, master: true }));
    } else if (['members', 'member-detail', 'member-progress', 'qr-checkin', 'member-fitness', 'fitness-dashboard', 'workout-recommendations', 'ai-recommendations', 'workout-generator', 'workout-log', 'attendance'].includes(currentView)) {
      setOpenDropdowns((prev) => ({ ...prev, member: true }));
    } else if (['billing', 'quick-billing', 'product-billing', 'competitions', 'member-billing-checkin', 'automated-billing'].includes(currentView)) {
      setOpenDropdowns((prev) => ({ ...prev, billing: true }));
    } else if (['accounts', 'ledger-create', 'voucher', 'day-book', 'cash-book', 'bank-book', 'trial-balance', 'profit-loss', 'balance-sheet'].includes(currentView)) {
      setOpenDropdowns((prev) => ({ ...prev, accounts: true }));
    } else if ([
      'reports', 'member-reports', 'stock-reports', 'member-outstanding',
      'supplier-outstanding', 'competitions-reports', 'checkin-checkout-reports',
      'employee-reports', 'workout-log-reports'
    ].includes(currentView)) {
      setOpenDropdowns((prev) => ({ ...prev, reports: true }));
    } else if (['employee-management', 'employee-attendance', 'salary-slip', 'trainers', 'trainer-dashboard'].includes(currentView)) {
      setOpenDropdowns((prev) => ({ ...prev, employee: true }));
    } else if (['settings', 'gym-profile', 'multi-language', 'whatsapp', 'prefix-settings'].includes(currentView)) {
      setOpenDropdowns((prev) => ({ ...prev, settings: true }));
    }
  }, [currentView]);

  const toggleDropdown = (key) => {
    setOpenDropdowns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <aside
      className={`
      w-64 bg-white h-screen fixed left-0 top-0 border-r border-slate-200 flex flex-col no-print z-50 shadow-xs
      transition-transform duration-300 ease-in-out md:translate-x-0
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    `}
    >
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onViewChange('dashboard')}>
          <div className="w-10 h-10 bg-lime-500 rounded-xl flex items-center justify-center shadow-md shadow-lime-500/30 text-slate-950">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/>
            </svg>
          </div>
          <div>
            <span className="font-black text-xl tracking-tight text-slate-900 block leading-tight">
              GYM<span className="text-lime-600">360</span>
            </span>
            <span className="text-[10px] uppercase font-black tracking-widest text-slate-400">Enterprise Suite</span>
          </div>
        </div>
        <button
          className="md:hidden p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
          onClick={() => setIsOpen?.(false)}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6"/>
          </svg>
        </button>
      </div>

      {/* Navigation Links with Strict Hierarchy */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {/* 1. Dashboard */}
        {canView('Dashboard') && (
          <button
            onClick={() => onViewChange('dashboard')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition-all duration-150 text-left cursor-pointer ${
              currentView === 'dashboard'
                ? 'bg-lime-500 text-slate-950 font-black shadow-md shadow-lime-500/25'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-bold'
            }`}
          >
            <span className="text-base">📊</span>
            <span className="text-xs uppercase tracking-wider">{t('dashboard')}</span>
          </button>
        )}

        {/* 2. MASTER (Dropdown - Packages & Suppliers ONLY; Products and Trainers removed) */}
        {canView('Master') && (
          <div>
            <button
              onClick={() => toggleDropdown('master')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <span className="text-base">📦</span>
                <span>{t('master')}</span>
              </div>
              <span className={`text-[10px] transform transition-transform duration-200 ${openDropdowns.master ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {openDropdowns.master && (
              <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-slate-100 ml-5 mt-1 animate-in fade-in duration-150">
                <button
                  onClick={() => onViewChange('packages')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'packages'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🏷️</span>
                  <span>{t('package')}</span>
                </button>

                <button
                  onClick={() => onViewChange('suppliers')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'suppliers'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🚛</span>
                  <span>{t('supplier')}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. MEMBER MODULE (Dropdown) */}
        {canView('Member') && (
          <div>
            <button
              onClick={() => toggleDropdown('member')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <span className="text-base">👥</span>
                <span>Member Module</span>
              </div>
              <span className={`text-[10px] transform transition-transform duration-200 ${openDropdowns.member ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {openDropdowns.member && (
              <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-slate-100 ml-5 mt-1 animate-in fade-in duration-150">
                <button
                  onClick={() => onViewChange('members')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'members' || currentView === 'member-detail'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>📋</span>
                  <span>Member Enrollment & List</span>
                </button>

                <button
                  onClick={() => onViewChange('member-progress')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'member-progress'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>📏</span>
                  <span>Member Progress & Logs</span>
                </button>

                <button
                  onClick={() => onViewChange('member-billing-checkin')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'member-billing-checkin' || currentView === 'qr-checkin'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>📲</span>
                  <span>Digital QR Check-in Pass</span>
                </button>

                <button
                  onClick={() => onViewChange('workout-recommendations')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'workout-recommendations' || currentView === 'ai-recommendations' || currentView === 'workout-generator'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>⚡</span>
                  <span>AI Workout Engine</span>
                </button>

                <button
                  onClick={() => onViewChange('fitness-dashboard')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'fitness-dashboard' || currentView === 'member-fitness'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>📈</span>
                  <span>Fitness & Biometrics</span>
                </button>

                <button
                  onClick={() => onViewChange('workout-log')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'workout-log'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🏋️</span>
                  <span>{t('workoutLogging')}</span>
                </button>

                <button
                  onClick={() => onViewChange('attendance')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'attendance'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>⏱️</span>
                  <span>{t('todayAttendance')}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 4. BILLING (Dropdown) */}
        {canView('Billing') && (
          <div>
            <button
              onClick={() => toggleDropdown('billing')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <span className="text-base">💳</span>
                <span>{t('billing')}</span>
              </div>
              <span className={`text-[10px] transform transition-transform duration-200 ${openDropdowns.billing ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {openDropdowns.billing && (
              <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-slate-100 ml-5 mt-1 animate-in fade-in duration-150">
                <button
                  onClick={() => onViewChange('billing')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'billing'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🧾</span>
                  <span>{t('memberBilling')}</span>
                </button>

                <button
                  onClick={() => onViewChange('product-billing')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'product-billing'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🛒</span>
                  <span>{t('salesBilling')}</span>
                </button>

                <button
                  onClick={() => onViewChange('automated-billing')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'automated-billing'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>⚡</span>
                  <span className="font-bold">Automated Billing & Renewals</span>
                </button>

                <button
                  onClick={() => onViewChange('quick-billing')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'quick-billing'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>⚡</span>
                  <span>Quick Billing</span>
                </button>

                <button
                  onClick={() => onViewChange('competitions')}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'competitions'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🏆</span>
                  <span>{t('competitionsEntry')}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 5. PURCHASES */}
        {canView('Purchases') && (
          <button
            onClick={() => onViewChange('purchases')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition-all duration-150 text-left cursor-pointer ${
              currentView === 'purchases'
                ? 'bg-lime-500 text-slate-950 font-black shadow-md shadow-lime-500/25'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-bold'
            }`}
          >
            <span className="text-base">📥</span>
            <span className="text-xs uppercase tracking-wider">{t('purchases')}</span>
          </button>
        )}

        {/* 6. INVENTORY & STOCK TRACKING */}
        {canView('Inventory') && (
          <button
            onClick={() => onViewChange('inventory')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition-all duration-150 text-left cursor-pointer ${
              currentView === 'inventory'
                ? 'bg-lime-500 text-slate-950 font-black shadow-md shadow-lime-500/25'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-bold'
            }`}
          >
            <span className="text-base">📦</span>
            <span className="text-xs uppercase tracking-wider">{t('inventory')} (Stock Alerts)</span>
          </button>
        )}

        {/* 7. ACCOUNTS (Dropdown - All 8 Strict Sub-Modules) */}
        {canView('Accounts') && (
          <div>
            <button
              onClick={() => toggleDropdown('accounts')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <span className="text-base">🏛️</span>
                <span>{t('accounts')}</span>
              </div>
              <span className={`text-[10px] transform transition-transform duration-200 ${openDropdowns.accounts ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {openDropdowns.accounts && (
              <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-slate-100 ml-5 mt-1 animate-in fade-in duration-150">
                <button
                  onClick={() => onViewChange('ledger-create')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'ledger-create'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>📁</span>
                  <span>{t('ledgerCreate')}</span>
                </button>

                <button
                  onClick={() => onViewChange('voucher')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'voucher'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>📝</span>
                  <span>{t('voucher')}</span>
                </button>

                <button
                  onClick={() => onViewChange('day-book')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'day-book'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>📅</span>
                  <span>{t('dayBook')}</span>
                </button>

                <button
                  onClick={() => onViewChange('cash-book')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'cash-book'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>💵</span>
                  <span>{t('cashBook')}</span>
                </button>

                <button
                  onClick={() => onViewChange('bank-book')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'bank-book'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🏦</span>
                  <span>{t('bankBook')}</span>
                </button>

                <button
                  onClick={() => onViewChange('trial-balance')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'trial-balance'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>⚖️</span>
                  <span>{t('trialBalance')}</span>
                </button>

                <button
                  onClick={() => onViewChange('profit-loss')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'profit-loss'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>📈</span>
                  <span>{t('profitLoss')}</span>
                </button>

                <button
                  onClick={() => onViewChange('balance-sheet')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'balance-sheet'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>📊</span>
                  <span>{t('balanceSheet')}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 8. REPORTS (Dropdown - All 8 Strict Sub-Items) */}
        {canView('Reports') && (
          <div>
            <button
              onClick={() => toggleDropdown('reports')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <span className="text-base">📈</span>
                <span>{t('reports')}</span>
              </div>
              <span className={`text-[10px] transform transition-transform duration-200 ${openDropdowns.reports ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {openDropdowns.reports && (
              <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-slate-100 ml-5 mt-1 animate-in fade-in duration-150">
                <button
                  onClick={() => onViewChange('member-reports')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'member-reports'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>👥</span>
                  <span>Member Reports</span>
                </button>

                <button
                  onClick={() => onViewChange('stock-reports')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'stock-reports'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>📦</span>
                  <span>Stock Reports</span>
                </button>

                <button
                  onClick={() => onViewChange('member-outstanding')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'member-outstanding'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>💳</span>
                  <span>Member Outstanding</span>
                </button>

                <button
                  onClick={() => onViewChange('supplier-outstanding')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'supplier-outstanding'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🚛</span>
                  <span>Supplier Outstanding</span>
                </button>

                <button
                  onClick={() => onViewChange('competitions-reports')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'competitions-reports'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🏆</span>
                  <span>Competitions Reports</span>
                </button>

                <button
                  onClick={() => onViewChange('checkin-checkout-reports')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'checkin-checkout-reports'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>⏱️</span>
                  <span>Check-in & Out Reports</span>
                </button>

                <button
                  onClick={() => onViewChange('employee-reports')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'employee-reports'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>👔</span>
                  <span>Employee Reports</span>
                </button>

                <button
                  onClick={() => onViewChange('workout-log-reports')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'workout-log-reports'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>⚡</span>
                  <span>Workout Log Reports</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 9. EMPLOYEE MANAGEMENT (Dropdown) */}
        {canView('Employee') && (
          <div>
            <button
              onClick={() => toggleDropdown('employee')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <span className="text-base">👔</span>
                <span>Employee & Staff</span>
              </div>
              <span className={`text-[10px] transform transition-transform duration-200 ${openDropdowns.employee ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {openDropdowns.employee && (
              <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-slate-100 ml-5 mt-1 animate-in fade-in duration-150">
                <button
                  onClick={() => onViewChange('employee-management')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'employee-management'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>👥</span>
                  <span>Staff & Roles (RBAC)</span>
                </button>

                <button
                  onClick={() => onViewChange('employee-attendance')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'employee-attendance'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>⏱️</span>
                  <span>Shift & Attendance Logs</span>
                </button>

                <button
                  onClick={() => onViewChange('salary-slip')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'salary-slip'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>💰</span>
                  <span>Salary Slips & Payroll</span>
                </button>

                <button
                  onClick={() => onViewChange('trainer-dashboard')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'trainer-dashboard'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🏋️‍♂️</span>
                  <span>Trainer Dashboard</span>
                </button>

                <button
                  onClick={() => onViewChange('trainers')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'trainers'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>💪</span>
                  <span>Trainers Master List</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 10. SETTINGS (Dropdown - All 4 Strict Sub-Modules) */}
        {canView('Settings') && (
          <div>
            <button
              onClick={() => toggleDropdown('settings')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <span className="text-base">⚙️</span>
                <span>{t('settings')}</span>
              </div>
              <span className={`text-[10px] transform transition-transform duration-200 ${openDropdowns.settings ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {openDropdowns.settings && (
              <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-slate-100 ml-5 mt-1 animate-in fade-in duration-150">
                <button
                  onClick={() => onViewChange('gym-profile')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'gym-profile' || currentView === 'settings'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🏢</span>
                  <span>{t('gymProfile')}</span>
                </button>

                <button
                  onClick={() => onViewChange('multi-language')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'multi-language'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🌐</span>
                  <span>{t('multiLanguage')}</span>
                </button>

                <button
                  onClick={() => onViewChange('whatsapp')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'whatsapp'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>💬</span>
                  <span>{t('whatsApp')}</span>
                </button>

                <button
                  onClick={() => onViewChange('prefix-settings')}
                  className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                    currentView === 'prefix-settings'
                      ? 'bg-lime-100 text-lime-950 font-black border-l-4 border-lime-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span>🔢</span>
                  <span>{t('prefixSettings')}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-100 space-y-3 bg-slate-50/50">
        <div className="flex items-center space-x-3 p-2 rounded-xl bg-white border border-slate-200/80 shadow-xs">
          <div className="w-8 h-8 rounded-full bg-lime-100 text-lime-800 border border-lime-300 flex items-center justify-center font-bold text-xs uppercase">
            {currentUser?.name?.slice(0, 2) || 'GM'}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-bold text-slate-900 truncate">
              {currentUser?.name || 'Administrator'}
            </p>
            <p className="text-[10px] text-slate-500 truncate">
              {currentUser?.role || 'Super Admin'} · {currentUser?.branch || 'Main Hub'}
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center space-x-2 px-3 py-2.5 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 text-xs font-bold transition-all border border-transparent hover:border-red-200 cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
