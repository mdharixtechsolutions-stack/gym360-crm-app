import React, { useState } from 'react';
import DashboardCard from './DashboardCard';
import AnalyticsChart from './AnalyticsChart';
import MemberQRCode from './MemberQRCode';

const Dashboard = ({ members = [], trainers = [], attendance = [], invoices = [], onAddAttendance, onNavigate }) => {
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [selectedQRMemberId, setSelectedQRMemberId] = useState(members[0]?.id || 'MEM-101');
  const [isScanningQR, setIsScanningQR] = useState(false);
  const [checkInNotice, setCheckInNotice] = useState(null);

  const recentCheckins = attendance.slice(0, 5);
  
  const expiringMembers = members.filter(m => {
    if (!m.endDate) return false;
    const end = new Date(m.endDate);
    const now = new Date();
    const diff = (end.getTime() - now.getTime()) / (1000 * 3600 * 24);
    return diff >= 0 && diff <= 7;
  });

  const selectedQRMember = members.find(m => m.id === selectedQRMemberId) || members[0] || {
    id: 'MEM-101',
    fullName: 'Rahul Sharma',
    membershipType: 'Annual Elite Pro',
    endDate: '2027-01-10'
  };

  const handleDashboardQRCheckIn = () => {
    setIsScanningQR(true);
    setTimeout(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const dateStr = now.toISOString().split('T')[0];
      const rec = {
        id: `ATT-${Math.floor(100 + Math.random() * 900)}`,
        memberId: selectedQRMember.id,
        memberName: selectedQRMember.fullName,
        checkIn: timeStr,
        date: dateStr,
        method: 'Personal QR Turnstile Pass',
        status: 'Checked In'
      };
      onAddAttendance?.(rec);
      setIsScanningQR(false);
      setCheckInNotice({
        memberName: selectedQRMember.fullName,
        memberId: selectedQRMember.id,
        time: timeStr
      });
      setTimeout(() => setCheckInNotice(null), 5000);
    }, 750);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in fade-in duration-500">
      {/* Top Banner / Welcome */}
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xl">👋</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Welcome to Gym360 Manager</h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">Operational command center, athlete biomechanics, and financial metrics.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => setIsQRModalOpen(true)}
            className="bg-slate-900 text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-slate-800 transition-all shadow-xs active:scale-95 flex items-center space-x-2"
          >
            <span>📲 Member QR Pass</span>
          </button>
          <button 
            onClick={() => onNavigate('workout-recommendations')}
            className="bg-slate-900 text-white hover:bg-slate-800 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-xs active:scale-95 flex items-center space-x-2"
          >
            <span>🤖 AI Workout Engine</span>
          </button>
          <button 
            onClick={() => onNavigate('automated-billing')}
            className="bg-lime-500 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 active:scale-95 flex items-center space-x-2"
          >
            <span>⚡ Automated Billing & Renewals</span>
          </button>
          <button 
            onClick={() => onNavigate('member-billing-checkin')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-95 flex items-center space-x-2"
          >
            <span>📲 QR Turnstile Portal</span>
          </button>
          <button 
            onClick={() => onNavigate('fitness-dashboard')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-95 flex items-center space-x-2"
          >
            <span>⚡ Fitness Tracking</span>
          </button>
        </div>
      </header>

      {/* Live Check-in Success Notice */}
      {checkInNotice && (
        <div className="p-4 bg-emerald-50 border-2 border-emerald-500/80 rounded-2xl text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in slide-in-from-top duration-300 shadow-md shadow-emerald-500/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-lg">
              ✓
            </div>
            <div>
              <p className="text-sm font-black text-emerald-950">
                Turnstile Unlocked · Entry Logged in Check-in & Check-out Records!
              </p>
              <p className="text-xs text-emerald-800">
                Verified: <strong className="text-emerald-950">{checkInNotice.memberName}</strong> ({checkInNotice.memberId}) at {checkInNotice.time}. Gate open for facility floor.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('checkin-checkout-reports')}
            className="px-3.5 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            View in Facility Logs &rarr;
          </button>
        </div>
      )}

      {/* 8 Requested Dashboard KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
        <DashboardCard 
          title="Total Members" 
          value="1,240" 
          change="+8.4%" 
          trend="up" 
          cardClassName="bg-blue-50 border-blue-200"
          titleClassName="text-blue-700"
          valueClassName="text-blue-900"
          badgeClassName="bg-blue-100 text-blue-800 border border-blue-300"
          onClick={() => onNavigate('member-reports')} 
        />
        <DashboardCard 
          title="Active Members" 
          value="890" 
          change="+12.0%" 
          trend="up" 
          cardClassName="bg-emerald-50 border-emerald-200"
          titleClassName="text-emerald-700"
          valueClassName="text-emerald-900"
          badgeClassName="bg-emerald-100 text-emerald-800 border border-emerald-300"
          onClick={() => onNavigate('members')} 
        />
        <DashboardCard 
          title="Member Outstanding" 
          value="₹1,45,000" 
          change="5 Rec" 
          trend="down" 
          cardClassName="bg-amber-50 border-amber-200"
          titleClassName="text-amber-700"
          valueClassName="text-amber-900"
          badgeClassName="bg-amber-100 text-amber-800 border border-amber-300"
          onClick={() => onNavigate('member-outstanding')} 
        />
        <DashboardCard 
          title="Supplier Outstanding" 
          value="₹62,500" 
          change="3 Bills" 
          trend="down" 
          cardClassName="bg-rose-50 border-rose-200"
          titleClassName="text-rose-700"
          valueClassName="text-rose-900"
          badgeClassName="bg-rose-100 text-rose-800 border border-rose-300"
          onClick={() => onNavigate('supplier-outstanding')} 
        />
        <DashboardCard 
          title="Active Trainers" 
          value="14" 
          change="100% Shift" 
          trend="up" 
          cardClassName="bg-purple-50 border-purple-200"
          titleClassName="text-purple-700"
          valueClassName="text-purple-900"
          badgeClassName="bg-purple-100 text-purple-800 border border-purple-300"
          onClick={() => onNavigate('trainer-dashboard')} 
        />
        <DashboardCard 
          title="Cash in Hand" 
          value="₹85,400" 
          change="+₹14.2k" 
          trend="up" 
          cardClassName="bg-teal-50 border-teal-200"
          titleClassName="text-teal-700"
          valueClassName="text-teal-900"
          badgeClassName="bg-teal-100 text-teal-800 border border-teal-300"
          onClick={() => onNavigate('cash-book')} 
        />
        <DashboardCard 
          title="Bank Balance" 
          value="₹5,60,000" 
          change="HDFC" 
          trend="up" 
          cardClassName="bg-sky-50 border-sky-200"
          titleClassName="text-sky-700"
          valueClassName="text-sky-900"
          badgeClassName="bg-sky-100 text-sky-800 border border-sky-300"
          onClick={() => onNavigate('bank-book')} 
        />
        <DashboardCard 
          title="Today Check-in / Out" 
          value="312 / 245" 
          change="67 Floor" 
          trend="up" 
          cardClassName="bg-lime-50 border-lime-200"
          titleClassName="text-lime-700"
          valueClassName="text-lime-900"
          badgeClassName="bg-lime-100 text-lime-900 border border-lime-300"
          onClick={() => onNavigate('checkin-checkout-reports')} 
        />
      </div>

      {/* Charts & Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AnalyticsChart title="Gym360 Revenue Trajectory" />
        </div>

        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-6">
          <div>
            <h4 className="text-lg font-black text-slate-900 tracking-tight mb-2">Performance Indices</h4>
            <p className="text-xs text-slate-500 font-medium mb-6">Real-time facility retention and throughput</p>

            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Retention Rate</p>
                  <p className="text-2xl font-black text-slate-900">94.8%</p>
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100/70 px-2.5 py-1 rounded-full">+4.2%</span>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Floor Capacity</p>
                  <p className="text-2xl font-black text-slate-900">68%</p>
                </div>
                <span className="text-xs font-bold text-lime-800 bg-lime-100 px-2.5 py-1 rounded-full">Optimal</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-xs font-black tracking-wide text-lime-400">Coach & Trainer Portal</p>
              <p className="text-xs text-slate-300 mt-0.5">Manage clients, progress & weekly slots</p>
            </div>
            <button
              onClick={() => onNavigate('trainer-dashboard')}
              className="px-3.5 py-2 bg-lime-500 text-slate-950 font-black text-xs rounded-xl hover:bg-lime-400 transition-all whitespace-nowrap active:scale-95"
            >
              Open Dashboard &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Activity & Expiring Records */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Live Attendance */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-lg font-black text-slate-900 tracking-tight">Recent Check-ins</h4>
              <p className="text-xs text-slate-500">Live floor attendance stream</p>
            </div>
            <button onClick={() => onNavigate('attendance')} className="text-xs font-bold text-lime-600 hover:text-lime-700 uppercase tracking-wider">
              View All &rarr;
            </button>
          </div>

          <div className="space-y-3">
            {recentCheckins.length > 0 ? recentCheckins.map((rec) => (
              <div key={rec.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100/80 transition-colors border border-slate-100">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-lime-100 text-lime-900 flex items-center justify-center font-black text-xs border border-lime-200">
                    {rec.memberName?.charAt(0) || 'M'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{rec.memberName}</p>
                    <p className="text-[11px] text-slate-500 font-medium">In: {rec.checkIn}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[11px] font-bold text-emerald-700">Active</span>
                </div>
              </div>
            )) : (
              <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                No recent activity recorded
              </div>
            )}
          </div>
        </div>

        {/* Expiring Soon */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-lg font-black text-slate-900 tracking-tight">Expiring Memberships</h4>
              <p className="text-xs text-slate-500">Due for renewal within 7 days</p>
            </div>
            <button onClick={() => onNavigate('automated-billing')} className="text-xs font-bold text-lime-600 hover:text-lime-700 uppercase tracking-wider">
              Renew All &rarr;
            </button>
          </div>

          <div className="space-y-3">
            {expiringMembers.length > 0 ? expiringMembers.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50/50 hover:bg-amber-50 transition-colors border border-amber-200/60">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center font-black text-xs border border-amber-300">
                    {member.fullName?.charAt(0) || 'M'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{member.fullName}</p>
                    <p className="text-[11px] text-amber-800 font-semibold">Expires: {member.endDate}</p>
                  </div>
                </div>
                <button 
                  onClick={() => onNavigate('automated-billing')}
                  className="text-[11px] font-black text-amber-900 bg-amber-200/80 hover:bg-amber-300 px-3 py-1.5 rounded-lg transition-all uppercase tracking-wider cursor-pointer"
                >
                  Renew
                </button>
              </div>
            )) : (
              <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                All memberships currently in good standing
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL: DISPLAY PERSONAL QR CODE FOR CHECK-IN */}
      {isQRModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-slate-900 text-white border border-slate-800 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl p-6 space-y-6 animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <span className="text-lime-400 text-xs font-black uppercase tracking-widest block">
                  GYM360 DIGITAL PASS
                </span>
                <span className="text-slate-400 text-[10px] font-mono">PERSONAL QR TURNSTILE CHECK-IN</span>
              </div>
              <button
                onClick={() => setIsQRModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Member Selector */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Select Member Pass
              </label>
              <select
                value={selectedQRMemberId}
                onChange={(e) => setSelectedQRMemberId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-lime-500"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id} className="bg-slate-900">
                    {m.fullName} ({m.id}) · {m.membershipType}
                  </option>
                ))}
              </select>
            </div>

            {/* Member Info Card */}
            <div className="flex items-center gap-3 bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60">
              <div className="w-12 h-12 rounded-xl bg-lime-400 text-slate-950 font-black text-xl flex items-center justify-center">
                {selectedQRMember.fullName?.charAt(0)}
              </div>
              <div>
                <h4 className="text-base font-black text-white">{selectedQRMember.fullName}</h4>
                <p className="text-xs text-lime-400 font-semibold">{selectedQRMember.membershipType}</p>
                <p className="text-[10px] text-slate-400 font-mono">ID: {selectedQRMember.id} · Valid: {selectedQRMember.endDate || '2027-01-10'}</p>
              </div>
            </div>

            {/* Crisp QR Code Display */}
            <div className="bg-white p-4 rounded-2xl relative flex flex-col items-center justify-center shadow-inner">
              {isScanningQR && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl z-10">
                  <div className="w-full h-1 bg-lime-500 shadow-[0_0_14px_#84cc16] animate-bounce" />
                </div>
              )}
              <div className="w-48 h-48">
                <MemberQRCode
                  memberId={selectedQRMember.id}
                  memberName={selectedQRMember.fullName}
                  planName={selectedQRMember.membershipType}
                  expiryDate={selectedQRMember.endDate || '2027-01-10'}
                />
              </div>
              <span className="text-[10px] text-slate-500 font-mono mt-2 uppercase tracking-widest">
                Optical QR Scanner Access
              </span>
            </div>

            {/* Trigger Button */}
            <div className="space-y-2">
              <button
                onClick={handleDashboardQRCheckIn}
                disabled={isScanningQR}
                className="w-full py-3.5 bg-lime-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl hover:bg-lime-400 transition-all shadow-lg shadow-lime-500/25 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
              >
                {isScanningQR ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
                    <span>Scanning at Turnstile...</span>
                  </>
                ) : (
                  <>
                    <span>📲</span>
                    <span>Trigger Automatic Check-In</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setIsQRModalOpen(false);
                  onNavigate('member-billing-checkin');
                }}
                className="w-full py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-700 transition-colors text-center"
              >
                Open Full Member Billing & QR Portal &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
