import React, { useState, useEffect } from 'react';

export const MODULES_LIST = [
  'Dashboard',
  'Master',
  'Member',
  'Billing',
  'Purchases',
  'Inventory',
  'Accounts',
  'Reports',
  'Employee',
  'Settings'
];

export const getDefaultMatrix = (role = 'Trainer') => {
  const isSuper = role === 'Super Admin' || role === 'Admin';
  const matrix = {};

  MODULES_LIST.forEach((mod) => {
    if (isSuper) {
      matrix[mod] = { create: true, view: true, edit: true, delete: true };
    } else if (role === 'Trainer') {
      const isWorkoutOrMember = mod === 'Member' || mod === 'Master' || mod === 'Dashboard';
      const isEmployeePortal = mod === 'Employee';
      matrix[mod] = {
        create: isWorkoutOrMember,
        view: isWorkoutOrMember || mod === 'Reports' || isEmployeePortal,
        edit: isWorkoutOrMember,
        delete: false
      };
    } else if (role === 'Receptionist' || role === 'Cashier') {
      const isMemberBilling = mod === 'Member' || mod === 'Billing' || mod === 'Dashboard';
      matrix[mod] = {
        create: isMemberBilling,
        view: isMemberBilling || mod === 'Reports',
        edit: isMemberBilling,
        delete: false
      };
    } else if (role === 'Accountant') {
      const isFinance = mod === 'Billing' || mod === 'Purchases' || mod === 'Inventory' || mod === 'Accounts' || mod === 'Reports' || mod === 'Dashboard' || mod === 'Employee';
      matrix[mod] = {
        create: isFinance,
        view: isFinance,
        edit: isFinance,
        delete: false
      };
    } else {
      matrix[mod] = { create: false, view: mod === 'Dashboard', edit: false, delete: false };
    }
  });

  return matrix;
};

export const initialEmployees = [
  {
    id: 'EMP-01',
    name: 'Vignesh Kumar',
    role: 'Super Admin',
    branch: 'Main Metro Branch',
    loginWindow: { from: '06:00', to: '22:00' },
    username: 'vignesh.admin',
    password: 'gym360secure',
    phone: '+91 98800 11223',
    basicSalary: 60000,
    permissionsMatrix: getDefaultMatrix('Super Admin'),
    status: 'Active'
  },
  {
    id: 'EMP-02',
    name: 'Vikram Singh',
    role: 'Trainer',
    branch: 'Main Metro Branch',
    loginWindow: { from: '06:00', to: '14:00' },
    username: 'vikram.coach',
    password: 'coach1234',
    phone: '+91 98440 22334',
    basicSalary: 35000,
    permissionsMatrix: getDefaultMatrix('Trainer'),
    status: 'Active'
  },
  {
    id: 'EMP-03',
    name: 'Divya Sharma',
    role: 'Receptionist',
    branch: 'Downtown Athletic Hub',
    loginWindow: { from: '07:00', to: '19:00' },
    username: 'divya.reception',
    password: 'receptionpass',
    phone: '+91 98110 33445',
    basicSalary: 28000,
    permissionsMatrix: getDefaultMatrix('Receptionist'),
    status: 'Active'
  },
  {
    id: 'EMP-04',
    name: 'Ramesh Sundaram',
    role: 'Accountant',
    branch: 'Main Metro Branch',
    loginWindow: { from: '09:00', to: '18:00' },
    username: 'ramesh.accounts',
    password: 'accountspass',
    phone: '+91 98220 44556',
    basicSalary: 45000,
    permissionsMatrix: getDefaultMatrix('Accountant'),
    status: 'Active'
  }
];

const initialAttendance = [
  { id: 'EATT-101', empId: 'EMP-01', name: 'Vignesh Kumar', role: 'Super Admin', checkIn: '06:10 AM', checkOut: '08:45 PM', shift: 'Full Day Overtime', status: 'Present' },
  { id: 'EATT-102', empId: 'EMP-02', name: 'Vikram Singh', role: 'Trainer', checkIn: '05:50 AM', checkOut: '02:05 PM', shift: 'Morning Shift', status: 'Present' },
  { id: 'EATT-103', empId: 'EMP-03', name: 'Divya Sharma', role: 'Receptionist', checkIn: '07:00 AM', checkOut: '03:15 PM', shift: 'General Desk', status: 'Present' },
  { id: 'EATT-104', empId: 'EMP-04', name: 'Ramesh Sundaram', role: 'Accountant', checkIn: '08:55 AM', checkOut: '06:05 PM', shift: 'Accounts Desk', status: 'Present' }
];

const EmployeeManagement = ({
  initialTab = 'employees',
  employees: propEmployees,
  onUpdateEmployees
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [employees, setEmployees] = useState(propEmployees || initialEmployees);
  const [attendance] = useState(initialAttendance);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSlipModal, setShowSlipModal] = useState(false);
  const [selectedEmpForSlip, setSelectedEmpForSlip] = useState(initialEmployees[0]);

  // Sync prop changes
  useEffect(() => {
    if (propEmployees) {
      setEmployees(propEmployees);
    }
  }, [propEmployees]);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Create Employee Form State
  const [empForm, setEmpForm] = useState({
    name: '',
    role: 'Trainer',
    branch: 'Main Metro Branch',
    fromTime: '06:00',
    toTime: '21:00',
    username: '',
    password: 'gym123password',
    phone: '',
    basicSalary: 35000,
    permissionsMatrix: getDefaultMatrix('Trainer')
  });

  const handleRoleChange = (newRole) => {
    setEmpForm((prev) => ({
      ...prev,
      role: newRole,
      permissionsMatrix: getDefaultMatrix(newRole)
    }));
  };

  const handleToggleMatrix = (moduleName, action) => {
    setEmpForm((prev) => {
      const currentMod = prev.permissionsMatrix[moduleName] || { create: false, view: false, edit: false, delete: false };
      return {
        ...prev,
        permissionsMatrix: {
          ...prev.permissionsMatrix,
          [moduleName]: {
            ...currentMod,
            [action]: !currentMod[action]
          }
        }
      };
    });
  };

  const handleSetAllInRow = (moduleName, value) => {
    setEmpForm((prev) => ({
      ...prev,
      permissionsMatrix: {
        ...prev.permissionsMatrix,
        [moduleName]: { create: value, view: value, edit: value, delete: value }
      }
    }));
  };

  const handleSetAllMatrix = (value) => {
    const updated = {};
    MODULES_LIST.forEach((m) => {
      updated[m] = { create: value, view: value, edit: value, delete: value };
    });
    setEmpForm((prev) => ({ ...prev, permissionsMatrix: updated }));
  };

  const handleCreateEmployee = (e) => {
    e.preventDefault();
    const finalUsername = empForm.username.trim() || empForm.name.toLowerCase().replace(/\s+/g, '.');
    const newEmp = {
      id: `EMP-${Math.floor(105 + Math.random() * 890)}`,
      name: empForm.name,
      role: empForm.role,
      branch: empForm.branch,
      loginWindow: { from: empForm.fromTime, to: empForm.toTime },
      username: finalUsername,
      password: empForm.password || 'gym123password',
      phone: empForm.phone || '+91 98765 00000',
      basicSalary: Number(empForm.basicSalary) || 30000,
      permissionsMatrix: empForm.permissionsMatrix,
      status: 'Active'
    };

    const nextList = [newEmp, ...employees];
    setEmployees(nextList);
    onUpdateEmployees?.(nextList);

    setShowCreateModal(false);
    setEmpForm({
      name: '',
      role: 'Trainer',
      branch: 'Main Metro Branch',
      fromTime: '06:00',
      toTime: '21:00',
      username: '',
      password: 'gym123password',
      phone: '',
      basicSalary: 35000,
      permissionsMatrix: getDefaultMatrix('Trainer')
    });
  };

  const handleOpenSalarySlip = (emp) => {
    setSelectedEmpForSlip(emp);
    setShowSlipModal(true);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:justify-between lg:items-center space-y-4 lg:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-lime-600 font-black text-xl">👔</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Employee & Workforce Management
            </h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Role-based access credentials, login time windows, screen-level permission matrix, attendance tracking, and monthly salary slips.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 active:scale-98 flex items-center space-x-2 cursor-pointer"
          >
            <span>+ Create Staff & Trainer</span>
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex space-x-2 bg-white p-1.5 rounded-2xl border border-slate-200/90 w-fit shadow-xs no-print">
        <button
          onClick={() => setActiveTab('employees')}
          className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'employees' ? 'bg-lime-500 text-slate-950 shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Staff Directory ({employees.length})
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'attendance' ? 'bg-lime-500 text-slate-950 shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Employee Attendance ({attendance.length})
        </button>
        <button
          onClick={() => setActiveTab('salary')}
          className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'salary' ? 'bg-lime-500 text-slate-950 shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Salary Slips & Payroll
        </button>
      </div>

      {/* 1. EMPLOYEES DIRECTORY */}
      {activeTab === 'employees' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs space-y-4">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Active Staff & Credentials</h3>
              <p className="text-xs text-slate-500 font-medium">Branch assignments, login windows, and role permissions</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Emp ID</th>
                  <th className="px-6 py-4">Employee Name</th>
                  <th className="px-6 py-4">Username & Role</th>
                  <th className="px-6 py-4">Branch</th>
                  <th className="px-6 py-4">Login Window</th>
                  <th className="px-6 py-4">Active Modules</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {employees.map((emp) => {
                  const allowedModules = MODULES_LIST.filter(
                    (m) => emp.permissionsMatrix?.[m]?.view
                  );
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-700">{emp.id}</td>
                      <td className="px-6 py-4">
                        <p className="font-black text-slate-900">{emp.name}</p>
                        <p className="text-slate-400 text-[11px]">{emp.phone}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs font-bold text-slate-800 block">
                          @{emp.username}
                        </span>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 mt-1 inline-block">
                          {emp.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-semibold">{emp.branch}</td>
                      <td className="px-6 py-4 font-mono text-slate-700 font-bold">
                        {emp.loginWindow?.from} - {emp.loginWindow?.to}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {allowedModules.slice(0, 4).map((mod) => (
                            <span key={mod} className="text-[9px] font-bold bg-lime-100 text-lime-900 px-1.5 py-0.5 rounded">
                              {mod}
                            </span>
                          ))}
                          {allowedModules.length > 4 && (
                            <span className="text-[9px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                              +{allowedModules.length - 4} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleOpenSalarySlip(emp)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs transition-all cursor-pointer"
                        >
                          Salary Slip
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. ATTENDANCE TAB */}
      {activeTab === 'attendance' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs space-y-4">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Staff Daily Attendance Logs</h3>
              <p className="text-xs text-slate-500 font-medium">Shift punctuality, check-in timestamps, and station logs</p>
            </div>
            <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-full border border-emerald-200">
              100% Present Today ✓
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[650px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Emp ID</th>
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Shift Name</th>
                  <th className="px-6 py-4">Check-In</th>
                  <th className="px-6 py-4">Check-Out</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {attendance.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-mono font-bold text-slate-700">{att.empId}</td>
                    <td className="px-6 py-4">
                      <p className="font-black text-slate-900">{att.name}</p>
                      <p className="text-slate-400 text-[10px]">{att.role}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{att.shift}</td>
                    <td className="px-6 py-4 font-mono font-bold text-emerald-700">{att.checkIn}</td>
                    <td className="px-6 py-4 font-mono text-slate-500">{att.checkOut}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                        {att.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. SALARY SLIPS & PAYROLL TAB */}
      {activeTab === 'salary' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-blue-50 border border-blue-200 rounded-3xl text-blue-700 shadow-xs">
              <span className="text-xs font-black uppercase tracking-wider block">Monthly Payroll Budget</span>
              <span className="text-2xl font-black text-blue-900 mt-1 block">
                ₹{employees.reduce((acc, e) => acc + (Number(e.basicSalary) || 0), 0).toLocaleString()}
              </span>
              <span className="text-[11px] text-blue-600 block mt-0.5">Across {employees.length} Staff members</span>
            </div>
            <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-3xl text-emerald-700 shadow-xs">
              <span className="text-xs font-black uppercase tracking-wider block">Disbursed This Month</span>
              <span className="text-2xl font-black text-emerald-900 mt-1 block">
                ₹{employees.reduce((acc, e) => acc + (Number(e.basicSalary) || 0), 0).toLocaleString()}
              </span>
              <span className="text-[11px] text-emerald-600 block mt-0.5">Processed 100% via Direct Bank Transfer</span>
            </div>
            <div className="p-5 bg-purple-50 border border-purple-200 rounded-3xl text-purple-700 shadow-xs">
              <span className="text-xs font-black uppercase tracking-wider block">Statutory Deductions (PF/PT)</span>
              <span className="text-2xl font-black text-purple-900 mt-1 block">
                ₹{Math.round(employees.reduce((acc, e) => acc + (Number(e.basicSalary) || 0), 0) * 0.05).toLocaleString()}
              </span>
              <span className="text-[11px] text-purple-600 block mt-0.5">ESIC & Provident Fund remitted</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">Staff Salary Ledgers</h3>
                <p className="text-xs text-slate-500 font-medium">Generate, inspect, and print monthly salary slips</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">Employee Name</th>
                    <th className="px-6 py-4">Designation</th>
                    <th className="px-6 py-4 text-right">Basic Monthly Pay</th>
                    <th className="px-6 py-4 text-right">Estimated PF & PT</th>
                    <th className="px-6 py-4 text-right">Net Payable</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {employees.map((emp) => {
                    const basic = Number(emp.basicSalary) || 30000;
                    const deductions = Math.round(basic * 0.05) + 200;
                    const net = basic - deductions;
                    return (
                      <tr key={emp.id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-4">
                          <p className="font-black text-slate-900">{emp.name}</p>
                          <p className="text-slate-400 font-mono text-[10px]">{emp.id} · {emp.branch}</p>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-700">{emp.role}</td>
                        <td className="px-6 py-4 text-right font-mono font-bold text-slate-900">
                          ₹{basic.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-red-600">
                          -₹{deductions.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-right font-mono font-black text-emerald-600 text-sm">
                          ₹{net.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleOpenSalarySlip(emp)}
                            className="px-3.5 py-1.5 bg-lime-500 text-slate-950 rounded-xl font-bold text-xs hover:bg-lime-400 transition-all cursor-pointer shadow-xs"
                          >
                            Generate Slip
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SALARY SLIP VIEW */}
      {showSlipModal && selectedEmpForSlip && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-in zoom-in-95 my-8">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="p-2 bg-lime-500 rounded-xl text-slate-950 font-black text-xs">GYM360</span>
                  <h4 className="text-lg font-black text-slate-900">Monthly Salary Statement</h4>
                </div>
                <p className="text-xs text-slate-500 mt-1">Period: September 2026 · Branch: {selectedEmpForSlip.branch}</p>
              </div>
              <button
                onClick={() => setShowSlipModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Employee</span>
                <span className="font-black text-slate-900">{selectedEmpForSlip.name}</span>
                <span className="text-slate-500 block text-[11px] font-mono">{selectedEmpForSlip.id}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Designation</span>
                <span className="font-bold text-slate-900">{selectedEmpForSlip.role}</span>
                <span className="text-slate-500 block text-[11px]">Shift: {selectedEmpForSlip.loginWindow?.from} - {selectedEmpForSlip.loginWindow?.to}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
                <h5 className="font-black text-emerald-900 uppercase tracking-wider text-[11px] border-b border-slate-100 pb-1.5">Earnings (A)</h5>
                <div className="flex justify-between"><span className="text-slate-600">Basic Pay</span><span className="font-bold text-slate-900">₹{selectedEmpForSlip.basicSalary?.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">HRA & Allowance</span><span className="font-bold text-slate-900">₹0</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Performance Incentive</span><span className="font-bold text-slate-900">₹0</span></div>
                <div className="flex justify-between border-t border-slate-100 pt-2 font-black text-slate-900"><span>Gross Earnings</span><span>₹{selectedEmpForSlip.basicSalary?.toLocaleString()}</span></div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
                <h5 className="font-black text-red-900 uppercase tracking-wider text-[11px] border-b border-slate-100 pb-1.5">Deductions (B)</h5>
                <div className="flex justify-between"><span className="text-slate-600">Provident Fund (PF)</span><span className="font-bold text-slate-900">₹{Math.round(selectedEmpForSlip.basicSalary * 0.05).toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Professional Tax (PT)</span><span className="font-bold text-slate-900">₹200</span></div>
                <div className="flex justify-between border-t border-slate-100 pt-2 font-black text-slate-900"><span>Total Deductions</span><span className="text-red-600">₹{(Math.round(selectedEmpForSlip.basicSalary * 0.05) + 200).toLocaleString()}</span></div>
              </div>
            </div>

            <div className="bg-slate-900 text-white p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-3">
              <div>
                <span className="text-xs uppercase text-slate-400 font-bold">Net Salary Paid (A - B)</span>
                <p className="text-2xl font-black text-lime-400 mt-0.5">
                  ₹{(selectedEmpForSlip.basicSalary - Math.round(selectedEmpForSlip.basicSalary * 0.05) - 200).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs bg-white/10 px-3 py-1 rounded-lg text-slate-200 block mb-1">Status: Disbursed ✓</span>
                <span className="text-[10px] text-slate-400">Direct Bank Transfer</span>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-2 no-print">
              <button
                onClick={handlePrint}
                className="bg-lime-500 text-slate-950 font-black px-6 py-2.5 rounded-xl text-xs uppercase hover:bg-lime-400 shadow-md shadow-lime-500/20 cursor-pointer"
              >
                🖨️ Print Salary Slip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CREATE EMPLOYEE WITH SCREEN-LEVEL PERMISSION MATRIX */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-5 animate-in zoom-in-95 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xl font-black text-slate-900">Create Staff & Trainer Account</h3>
                <p className="text-xs text-slate-500">Configure credentials, login time window, and screen-level permission matrix</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEmployee} className="space-y-4">
              {/* Basic Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Employee Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Anand Sharma"
                    value={empForm.name}
                    onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Designated Role *</label>
                  <select
                    value={empForm.role}
                    onChange={(e) => handleRoleChange(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:bg-white"
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Trainer">Trainer / Coach</option>
                    <option value="Receptionist">Receptionist</option>
                    <option value="Accountant">Accountant</option>
                  </select>
                </div>
              </div>

              {/* Branch Dropdown & Basic Pay */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Branch Dropdown *</label>
                  <select
                    value={empForm.branch}
                    onChange={(e) => setEmpForm({ ...empForm, branch: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:bg-white"
                  >
                    <option value="Main Metro Branch">Main Metro Branch</option>
                    <option value="Downtown Athletic Hub">Downtown Athletic Hub</option>
                    <option value="Westside Fitness Lounge">Westside Fitness Lounge</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Basic Monthly Pay (₹)</label>
                  <input
                    type="number"
                    min="1000"
                    value={empForm.basicSalary}
                    onChange={(e) => setEmpForm({ ...empForm, basicSalary: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:bg-white"
                  />
                </div>
              </div>

              {/* Login Credentials & Allowed Time Window */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">
                  Authentication & Login Schedule Window
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500">Username *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. anand.coach"
                      value={empForm.username}
                      onChange={(e) => setEmpForm({ ...empForm, username: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500">Password *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. password123"
                      value={empForm.password}
                      onChange={(e) => setEmpForm({ ...empForm, password: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500">
                      Allowed Login Time (From Time)
                    </label>
                    <input
                      type="time"
                      value={empForm.fromTime}
                      onChange={(e) => setEmpForm({ ...empForm, fromTime: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500">
                      Allowed Login Time (To Time)
                    </label>
                    <input
                      type="time"
                      value={empForm.toTime}
                      onChange={(e) => setEmpForm({ ...empForm, toTime: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Screen-Level Permission Matrix */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2">
                  <div>
                    <label className="text-xs font-black text-slate-900 uppercase tracking-wider block">
                      Screen-Level Permission Matrix
                    </label>
                    <p className="text-[11px] text-slate-500">
                      Granular [x] Create | [x] View | [x] Edit | [x] Delete access for each module
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => handleSetAllMatrix(true)}
                      className="text-[10px] font-bold px-2 py-1 bg-lime-100 text-lime-900 rounded-lg hover:bg-lime-200 cursor-pointer"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetAllMatrix(false)}
                      className="text-[10px] font-bold px-2 py-1 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-200">
                        <th className="px-4 py-2.5">Module</th>
                        <th className="px-3 py-2.5 text-center">Create</th>
                        <th className="px-3 py-2.5 text-center">View</th>
                        <th className="px-3 py-2.5 text-center">Edit</th>
                        <th className="px-3 py-2.5 text-center">Delete</th>
                        <th className="px-3 py-2.5 text-right">Quick</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {MODULES_LIST.map((mod) => {
                        const row = empForm.permissionsMatrix[mod] || { create: false, view: false, edit: false, delete: false };
                        return (
                          <tr key={mod} className="hover:bg-slate-50/60 transition-colors">
                            <td className="px-4 py-2 font-bold text-slate-900">{mod}</td>

                            {/* Create Checkbox */}
                            <td className="px-3 py-2 text-center">
                              <input
                                type="checkbox"
                                checked={!!row.create}
                                onChange={() => handleToggleMatrix(mod, 'create')}
                                className="w-4 h-4 rounded text-lime-600 focus:ring-lime-500 cursor-pointer"
                              />
                            </td>

                            {/* View Checkbox */}
                            <td className="px-3 py-2 text-center">
                              <input
                                type="checkbox"
                                checked={!!row.view}
                                onChange={() => handleToggleMatrix(mod, 'view')}
                                className="w-4 h-4 rounded text-lime-600 focus:ring-lime-500 cursor-pointer"
                              />
                            </td>

                            {/* Edit Checkbox */}
                            <td className="px-3 py-2 text-center">
                              <input
                                type="checkbox"
                                checked={!!row.edit}
                                onChange={() => handleToggleMatrix(mod, 'edit')}
                                className="w-4 h-4 rounded text-lime-600 focus:ring-lime-500 cursor-pointer"
                              />
                            </td>

                            {/* Delete Checkbox */}
                            <td className="px-3 py-2 text-center">
                              <input
                                type="checkbox"
                                checked={!!row.delete}
                                onChange={() => handleToggleMatrix(mod, 'delete')}
                                className="w-4 h-4 rounded text-lime-600 focus:ring-lime-500 cursor-pointer"
                              />
                            </td>

                            {/* Quick Row Toggle */}
                            <td className="px-3 py-2 text-right">
                              <button
                                type="button"
                                onClick={() => handleSetAllInRow(mod, !(row.create && row.view && row.edit && row.delete))}
                                className="text-[10px] text-slate-400 hover:text-slate-800 font-bold"
                              >
                                {row.create && row.view && row.edit && row.delete ? 'Clear' : 'All'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-3 flex justify-end space-x-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-xs uppercase hover:bg-lime-400 shadow-md shadow-lime-500/25 cursor-pointer"
                >
                  Save & Provision Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;
