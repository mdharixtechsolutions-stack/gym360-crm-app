import React, { useState, useMemo } from 'react';
import MemberQRCode from './MemberQRCode';

const MemberBillingAndCheckIn = ({
  members = [],
  invoices = [],
  onUpdateMember,
  onAddInvoice,
  onAddAttendance,
  onAddVoucher,
  onNavigate
}) => {
  // Active member selection
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id || 'MEM-101');
  const [activeTab, setActiveTab] = useState('billing'); // 'billing' | 'invoices' | 'checkin' | 'turnstile'

  // Payment Gateway Modal State
  const [isGatewayOpen, setIsGatewayOpen] = useState(false);
  const [targetInvoice, setTargetInvoice] = useState(null);
  const [selectedPayMethod, setSelectedPayMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking' | 'autodebit'
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccessReceipt, setPaymentSuccessReceipt] = useState(null);

  // QR Check-in Scan Simulation State
  const [isScanning, setIsScanning] = useState(false);
  const [checkInSuccessAlert, setCheckInSuccessAlert] = useState(null);
  const [turnstileLogs, setTurnstileLogs] = useState([]);

  // Auto-Billing Engine Simulation State
  const [isAutoBillingRunning, setIsAutoBillingRunning] = useState(false);
  const [autoBillingResult, setAutoBillingResult] = useState(null);

  // Active Member Object
  const currentMember = useMemo(() => {
    return members.find((m) => m.id === selectedMemberId) || members[0] || {
      id: 'MEM-101',
      fullName: 'Rahul Sharma',
      membershipType: 'Annual Elite Pro',
      dueAmount: 3000,
      paidAmount: 15000,
      joiningFee: 18000,
      status: 'Active',
      endDate: '2027-01-10'
    };
  }, [members, selectedMemberId]);

  // Invoices for current member
  const memberInvoices = useMemo(() => {
    return invoices.filter((inv) => inv.memberId === currentMember.id);
  }, [invoices, currentMember.id]);

  // Outstanding vs Paid invoices
  const outstandingInvoices = useMemo(() => {
    return memberInvoices.filter((inv) => inv.status !== 'Paid' && (inv.dueAmount > 0 || inv.amount > (inv.paidAmount || 0)));
  }, [memberInvoices]);

  const paidInvoices = useMemo(() => {
    return memberInvoices.filter((inv) => inv.status === 'Paid');
  }, [memberInvoices]);

  // Aggregate metrics
  const totalBilled = useMemo(() => {
    return memberInvoices.reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0);
  }, [memberInvoices]);

  const totalCollected = useMemo(() => {
    return memberInvoices.reduce((sum, inv) => sum + (Number(inv.paidAmount) || (inv.status === 'Paid' ? Number(inv.amount) : 0)), 0);
  }, [memberInvoices]);

  const totalOutstanding = useMemo(() => {
    if (outstandingInvoices.length > 0) {
      return outstandingInvoices.reduce((sum, inv) => sum + (Number(inv.dueAmount) || Number(inv.amount) - (Number(inv.paidAmount) || 0)), 0);
    }
    return currentMember.dueAmount || 0;
  }, [outstandingInvoices, currentMember.dueAmount]);

  // Open One-Click Payment Gateway for an Invoice
  const handleOpenPayment = (invoice) => {
    setTargetInvoice(invoice);
    setIsGatewayOpen(true);
    setPaymentSuccessReceipt(null);
  };

  // Pay All Outstanding Dues
  const handlePayAllDues = () => {
    const combinedInvoice = {
      id: `INV-BAL-${Math.floor(1000 + Math.random() * 9000)}`,
      memberId: currentMember.id,
      memberName: currentMember.fullName,
      amount: totalOutstanding,
      dueAmount: totalOutstanding,
      items: [`Full Outstanding Settlement for ${currentMember.membershipType}`],
      date: new Date().toISOString().split('T')[0]
    };
    setTargetInvoice(combinedInvoice);
    setIsGatewayOpen(true);
    setPaymentSuccessReceipt(null);
  };

  // Process Mock Payment
  const handleProcessPayment = () => {
    if (!targetInvoice) return;
    setIsProcessingPayment(true);

    setTimeout(() => {
      const txnId = `TXN-${selectedPayMethod.toUpperCase()}-${Math.floor(10000000 + Math.random() * 90000000)}`;
      const paidAmt = Number(targetInvoice.dueAmount) || Number(targetInvoice.amount);
      const dateStr = new Date().toISOString().split('T')[0];

      // 1. Create paid invoice record
      const paidRecord = {
        id: targetInvoice.id || `INV-${Math.floor(10000 + Math.random() * 90000)}`,
        memberId: currentMember.id,
        memberName: currentMember.fullName,
        amount: paidAmt,
        paidAmount: paidAmt,
        dueAmount: 0,
        date: dateStr,
        paymentMode: selectedPayMethod === 'upi' ? 'UPI (Instant QR)' : selectedPayMethod === 'card' ? 'Credit/Debit Card' : selectedPayMethod === 'autodebit' ? 'Auto-Debit (Mandate)' : 'NetBanking',
        status: 'Paid',
        items: targetInvoice.items || [`Settlement for ${currentMember.membershipType}`],
        transactionId: txnId
      };

      onAddInvoice?.(paidRecord);

      // 2. Update member state: zero/decrease due amount
      const updatedDue = Math.max(0, (currentMember.dueAmount || 0) - paidAmt);
      const updatedMember = {
        ...currentMember,
        dueAmount: updatedDue,
        paidAmount: (currentMember.paidAmount || 0) + paidAmt,
        paymentStatus: updatedDue === 0 ? 'Paid' : 'Partial'
      };
      onUpdateMember?.(updatedMember);

      // 3. Create double-entry accounting voucher
      onAddVoucher?.({
        id: `VOU-${Math.floor(1000 + Math.random() * 9000)}`,
        date: dateStr,
        voucherType: 'Receipt',
        type: 'Income',
        debitLedger: selectedPayMethod === 'card' || selectedPayMethod === 'netbanking' ? 'HDFC Bank Current A/c' : 'HDFC Bank Current A/c (UPI)',
        creditLedger: 'Membership Fees Income',
        amount: paidAmt,
        description: `Automated Gateway Payment (${txnId}) from ${currentMember.fullName} for ${targetInvoice.id}`,
        source: 'Gateway'
      });

      setIsProcessingPayment(false);
      setPaymentSuccessReceipt({
        txnId,
        amount: paidAmt,
        date: dateStr,
        method: paidRecord.paymentMode,
        invoiceId: paidRecord.id
      });
    }, 1200);
  };

  // Close Gateway Modal
  const handleCloseGateway = () => {
    setIsGatewayOpen(false);
    setTargetInvoice(null);
    setPaymentSuccessReceipt(null);
  };

  // Trigger Automatic QR Check-in Entry
  const handleTriggerQRCheckIn = () => {
    setIsScanning(true);

    setTimeout(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const dateStr = now.toISOString().split('T')[0];
      const entryRecord = {
        id: `ATT-${Math.floor(100 + Math.random() * 900)}`,
        memberId: currentMember.id,
        memberName: currentMember.fullName,
        checkIn: timeStr,
        date: dateStr,
        method: 'Personal QR Turnstile Pass',
        status: 'Checked In'
      };

      // Add to main attendance logs
      onAddAttendance?.(entryRecord);

      // Add to local turnstile stream
      setTurnstileLogs((prev) => [entryRecord, ...prev]);

      setIsScanning(false);
      setCheckInSuccessAlert({
        memberName: currentMember.fullName,
        memberId: currentMember.id,
        time: timeStr,
        turnstileId: 'TURNSTILE-GATE-01 (Main North Turnstile)'
      });

      // Clear alert after 6 seconds
      setTimeout(() => {
        setCheckInSuccessAlert(null);
      }, 6000);
    }, 900);
  };

  // Simulate Automated Recurring Billing Cycle Batch
  const handleRunAutoBillingEngine = () => {
    setIsAutoBillingRunning(true);
    setAutoBillingResult(null);

    setTimeout(() => {
      // Find all members with due amounts
      const membersWithDues = members.filter((m) => (m.dueAmount || 0) > 0);
      const totalBatchAmount = membersWithDues.reduce((sum, m) => sum + (m.dueAmount || 0), 0);

      membersWithDues.forEach((m) => {
        const inv = {
          id: `INV-AUTO-${Math.floor(1000 + Math.random() * 9000)}`,
          memberId: m.id,
          memberName: m.fullName,
          amount: m.dueAmount,
          paidAmount: m.dueAmount,
          dueAmount: 0,
          date: new Date().toISOString().split('T')[0],
          paymentMode: 'Auto-Debit (Mandate Scheduled)',
          status: 'Paid',
          items: [`Scheduled Auto-Debit Collection for ${m.membershipType}`]
        };
        onAddInvoice?.(inv);

        onUpdateMember?.({
          ...m,
          dueAmount: 0,
          paidAmount: (m.paidAmount || 0) + m.dueAmount,
          paymentStatus: 'Paid'
        });
      });

      setIsAutoBillingRunning(false);
      setAutoBillingResult({
        chargedCount: membersWithDues.length,
        totalAmount: totalBatchAmount,
        status: 'Success',
        timestamp: new Date().toLocaleTimeString()
      });
    }, 1500);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-300">
      {/* Header */}
      <header className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>Billing & Access Suite</span>
            <span aria-hidden="true">·</span>
            <span>Automated Merchant Gateway</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-slate-800">QR Turnstile Gate</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Member Billing & QR Access Portal
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Track real-time member ledgers, process one-click payments with simulated gateways, and execute instant QR turnstile check-ins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Member Switcher */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Member:</span>
            <select
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="bg-transparent text-sm font-black text-slate-900 focus:outline-none cursor-pointer"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName} ({m.id}) {m.dueAmount > 0 ? `· Due: ₹${m.dueAmount}` : '· Paid'}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => onNavigate?.('automated-billing')}
            className="px-4 py-2.5 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shadow-lime-500/25 flex items-center gap-1.5 cursor-pointer"
          >
            <span>⚡</span>
            <span>Automated Billing & Renewals</span>
          </button>

          <button
            onClick={() => onNavigate?.('attendance')}
            className="px-4 py-2.5 bg-slate-100 text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors flex items-center gap-1.5"
          >
            <span>⏱️</span>
            <span>Facility Attendance</span>
          </button>
        </div>
      </header>

      {/* Live Check-in Success Banner */}
      {checkInSuccessAlert && (
        <div className="p-4 bg-emerald-50 border-2 border-emerald-500/80 rounded-2xl text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in slide-in-from-top duration-300 shadow-md shadow-emerald-500/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-lg">
              ✓
            </div>
            <div>
              <p className="text-sm font-black text-emerald-950">
                Turnstile Unlocked · Check-in Recorded Automatically!
              </p>
              <p className="text-xs text-emerald-800">
                Verified: <strong className="text-emerald-950">{checkInSuccessAlert.memberName}</strong> ({checkInSuccessAlert.memberId}) at {checkInSuccessAlert.time} via {checkInSuccessAlert.turnstileId}.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate?.('attendance')}
            className="px-3.5 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            View in Logs &rarr;
          </button>
        </div>
      )}

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Invoiced</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-900 font-mono tabular-nums">
              ₹{totalBilled.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">Plan Value</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Collected</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-emerald-600 font-mono tabular-nums">
              ₹{totalCollected.toLocaleString()}
            </span>
            <span className="text-xs text-emerald-700 font-semibold">Settled</span>
          </div>
        </div>

        <div className={`p-5 rounded-3xl border shadow-xs ${totalOutstanding > 0 ? 'bg-amber-50/60 border-amber-200' : 'bg-white border-slate-200/90'}`}>
          <p className="text-xs font-bold text-slate-500 uppercase">Outstanding Dues</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className={`text-2xl font-black font-mono tabular-nums ${totalOutstanding > 0 ? 'text-amber-700' : 'text-slate-900'}`}>
              ₹{totalOutstanding.toLocaleString()}
            </span>
            {totalOutstanding > 0 ? (
              <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">Action Required</span>
            ) : (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">All Clear</span>
            )}
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase">Digital Gate Access</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-lime-600">
              Active
            </span>
            <span className="text-xs text-slate-500">QR Turnstile</span>
          </div>
        </div>
      </div>

      {/* Segmented Control Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab('billing')}
          className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all ${
            activeTab === 'billing'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          💳 Billing & Invoices ({outstandingInvoices.length} Pending)
        </button>
        <button
          onClick={() => setActiveTab('checkin')}
          className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all ${
            activeTab === 'checkin'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          📲 Personal QR Access Pass
        </button>
        <button
          onClick={() => setActiveTab('turnstile')}
          className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all ${
            activeTab === 'turnstile'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          ⏱️ Front Desk Scanner Simulator ({turnstileLogs.length})
        </button>
      </div>

      {/* TAB 1: BILLING & ONE-CLICK PAYMENTS */}
      {activeTab === 'billing' && (
        <div className="space-y-6">
          {/* Member Plan & Auto-Debit Status Bar */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-lime-400 font-black text-xl flex items-center justify-center">
                {currentMember.fullName?.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono">{currentMember.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentMember.phone}</span>
                  <span aria-hidden="true">·</span>
                  <span>Auto-Debit: <strong className="text-emerald-700">UPI Mandate Enrolled</strong></span>
                </div>
                <h3 className="text-xl font-black text-slate-900 mt-0.5">
                  {currentMember.fullName} — {currentMember.membershipType}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {totalOutstanding > 0 && (
                <button
                  onClick={handlePayAllDues}
                  className="px-5 py-2.5 bg-lime-500 text-slate-950 font-black text-xs rounded-xl hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 active:scale-95 flex items-center gap-1.5"
                >
                  <span>⚡</span>
                  <span>Pay Total Dues (₹{totalOutstanding.toLocaleString()})</span>
                </button>
              )}
              <button
                onClick={handleRunAutoBillingEngine}
                disabled={isAutoBillingRunning}
                className="px-4 py-2.5 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-all active:scale-95 flex items-center gap-1.5 disabled:opacity-50"
                title="Simulate automated debit batch for all members"
              >
                <span>🔄</span>
                <span>{isAutoBillingRunning ? 'Processing Batch...' : 'Run Auto-Billing Batch'}</span>
              </button>
            </div>
          </div>

          {/* Auto Billing Engine Results */}
          {autoBillingResult && (
            <div className="p-4 bg-lime-50 border border-lime-200 rounded-2xl text-lime-950 text-xs font-medium flex items-center justify-between animate-in fade-in">
              <p>
                <strong>Auto-Billing Run Complete ({autoBillingResult.timestamp}):</strong> Successfully collected ₹{autoBillingResult.totalAmount.toLocaleString()} across {autoBillingResult.chargedCount} member accounts via scheduled auto-mandate.
              </p>
              <button onClick={() => setAutoBillingResult(null)} className="text-lime-800 font-bold ml-2">
                ✕
              </button>
            </div>
          )}

          {/* Section: Outstanding Invoices */}
          <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-base font-black text-slate-900">Outstanding Invoices</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pending payment balances eligible for instant one-click payment gateway settlement.
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                {outstandingInvoices.length} Pending Invoices
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/70">
                    <th className="px-6 py-3.5">Invoice ID</th>
                    <th className="px-6 py-3.5">Date / Due Date</th>
                    <th className="px-6 py-3.5">Description</th>
                    <th className="px-6 py-3.5">Amount</th>
                    <th className="px-6 py-3.5">Due Balance</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Instant Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {outstandingInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-900 text-xs">
                        {inv.id}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        <p>{inv.date}</p>
                        {inv.dueDate && (
                          <span className="text-[10px] text-amber-700 font-bold block">
                            Due: {inv.dueDate}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs font-medium text-slate-800 max-w-[240px]">
                        {inv.items?.join(', ') || 'Membership Services'}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-600">
                        ₹{(inv.amount || 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm font-black text-amber-700">
                        ₹{(inv.dueAmount || inv.amount).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                          {inv.status || 'Pending'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleOpenPayment(inv)}
                          className="px-4 py-1.5 bg-lime-500 text-slate-950 rounded-xl text-xs font-black hover:bg-lime-400 transition-all shadow-sm active:scale-95 whitespace-nowrap"
                        >
                          ⚡ One-Click Pay
                        </button>
                      </td>
                    </tr>
                  ))}

                  {outstandingInvoices.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                        ✓ No pending dues for {currentMember.fullName}. All invoices are settled!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section: Payment History Ledger */}
          <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-base font-black text-slate-900">Payment & Receipt History</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verified receipt vouchers and double-entry transaction settlements.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/70">
                    <th className="px-6 py-3.5">Invoice ID</th>
                    <th className="px-6 py-3.5">Settlement Date</th>
                    <th className="px-6 py-3.5">Payment Method</th>
                    <th className="px-6 py-3.5">Package / Service</th>
                    <th className="px-6 py-3.5">Amount Paid</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paidInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-900 text-xs">
                        {inv.id}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-slate-600">
                        {inv.date}
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-slate-800">
                        <span className="flex items-center gap-1.5">
                          <span>💳</span>
                          <span>{inv.paymentMode || 'Instant UPI'}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs font-medium text-slate-700">
                        {inv.items?.join(', ') || 'Membership Plan'}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm font-black text-emerald-600">
                        ₹{(inv.paidAmount || inv.amount).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                          Paid ✓
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => {
                            setPaymentSuccessReceipt({
                              txnId: inv.transactionId || `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
                              amount: inv.paidAmount || inv.amount,
                              date: inv.date,
                              method: inv.paymentMode || 'Instant Payment',
                              invoiceId: inv.id
                            });
                            setIsGatewayOpen(true);
                          }}
                          className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-200"
                        >
                          View Receipt
                        </button>
                      </td>
                    </tr>
                  ))}

                  {paidInvoices.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400 text-xs font-bold uppercase">
                        No previous settled payments recorded for this member.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PERSONAL QR ACCESS PASS */}
      {activeTab === 'checkin' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Digital Access Card with Personal QR (5 cols) */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden border border-slate-800 space-y-6">
            {/* Top Pass Branding */}
            <div className="flex justify-between items-start">
              <div>
                <span className="text-lime-400 text-xs font-black uppercase tracking-widest block">
                  GYM360 DIGITAL PASS
                </span>
                <span className="text-slate-400 text-[10px] font-mono">ENCRYPTED RFID & QR ACCESS</span>
              </div>
              <div className="px-2.5 py-1 bg-lime-500/20 text-lime-400 rounded-full text-[10px] font-mono font-bold border border-lime-500/30">
                ACTIVE PASS
              </div>
            </div>

            {/* Member Details */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-lime-400 text-slate-950 font-black text-2xl flex items-center justify-center border-2 border-lime-300">
                {currentMember.fullName?.charAt(0)}
              </div>
              <div>
                <h3 className="text-xl font-black text-white">{currentMember.fullName}</h3>
                <p className="text-xs text-lime-400 font-bold">{currentMember.membershipType}</p>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">ID: {currentMember.id}</p>
              </div>
            </div>

            {/* QR Code Container with Scan Animation */}
            <div className="bg-white p-4 rounded-2xl relative flex flex-col items-center justify-center shadow-inner">
              {/* Laser scanner animation overlay when scanning */}
              {isScanning && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl z-10">
                  <div className="w-full h-1 bg-lime-500 shadow-[0_0_12px_#84cc16] animate-bounce" />
                </div>
              )}

              <div className="w-48 h-48 sm:w-56 sm:h-56">
                <MemberQRCode
                  memberId={currentMember.id}
                  memberName={currentMember.fullName}
                  planName={currentMember.membershipType}
                  expiryDate={currentMember.endDate || '2027-01-10'}
                />
              </div>

              <span className="text-[10px] text-slate-500 font-mono mt-2 uppercase tracking-widest">
                Hold under Turnstile Scanner
              </span>
            </div>

            {/* Bottom Pass Meta */}
            <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-800 pt-3">
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">Valid Through</span>
                <span className="font-mono text-slate-200 font-bold">{currentMember.endDate || '2027-01-10'}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 uppercase block">Turnstile Auth</span>
                <span className="text-emerald-400 font-bold">Granted (24/7 Access)</span>
              </div>
            </div>

            {/* Direct Trigger Button */}
            <button
              onClick={handleTriggerQRCheckIn}
              disabled={isScanning}
              className="w-full py-3.5 bg-lime-500 text-slate-950 font-black text-sm rounded-xl hover:bg-lime-400 transition-all shadow-lg shadow-lime-500/25 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {isScanning ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
                  <span>Scanning Turnstile...</span>
                </>
              ) : (
                <>
                  <span>📲</span>
                  <span>Simulate Instant Turnstile Check-In</span>
                </>
              )}
            </button>
          </div>

          {/* Right Column: Check-in Rules & Instant Logs (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
              <h3 className="text-base font-black text-slate-900">
                How Turnstile QR Check-in Operates
              </h3>
              <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                <p className="flex items-start gap-2">
                  <span className="font-black text-slate-900">1.</span>
                  <span>The QR code above encodes the member's verified encrypted identity, membership expiry date, and biometric authorization tokens.</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="font-black text-slate-900">2.</span>
                  <span>When scanned at the reception turnstile or self-service kiosk, the backend verifies active membership status in under <strong>250ms</strong>.</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="font-black text-slate-900">3.</span>
                  <span>The physical gate unlocks, and an entry record is immediately synchronized into the <strong>Attendance Management</strong> database.</span>
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-800">Current Facility Check-in Status</p>
                  <p className="text-[11px] text-slate-500">Member: {currentMember.fullName}</p>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                  Allowed Entry
                </span>
              </div>
            </div>

            {/* Recent Turnstile Check-ins */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-black text-slate-900">
                  Recent Turnstile QR Scans Today
                </h4>
                <button
                  onClick={() => onNavigate?.('checkin-checkout-reports')}
                  className="text-xs font-bold text-lime-700 hover:underline"
                >
                  View Full Report &rarr;
                </button>
              </div>

              <div className="space-y-2">
                {turnstileLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{log.memberName} ({log.memberId})</p>
                      <p className="text-[10px] text-slate-400 font-mono">Method: {log.method} · Date: {log.date}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-slate-800">{log.checkIn}</span>
                      <span className="text-[10px] text-emerald-600 font-bold block">✓ Unlocked</span>
                    </div>
                  </div>
                ))}

                {turnstileLogs.length === 0 && (
                  <p className="text-xs text-slate-400 italic py-4 text-center">
                    No turnstile scans simulated yet. Click "Simulate Instant Turnstile Check-In" to test!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FRONT DESK SCANNER SIMULATOR */}
      {activeTab === 'turnstile' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 md:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-black text-slate-900">
                Front Desk Hardware Scanner Simulator
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulate the gate camera scanning member passes in high-throughput reception mode.
              </p>
            </div>
            <button
              onClick={() => onNavigate?.('attendance')}
              className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
            >
              Open Live Attendance Desk
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Camera Viewfinder Mock */}
            <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[280px]">
              <div className="w-48 h-48 border-2 border-lime-400/80 rounded-2xl relative flex items-center justify-center">
                <div className="w-full h-0.5 bg-lime-400 animate-pulse shadow-[0_0_10px_#84cc16]" />
                <span className="absolute top-2 text-[10px] text-lime-400 font-mono tracking-widest">
                  QR SCANNER READY
                </span>
                <span className="absolute bottom-2 text-[10px] text-slate-500 font-mono">
                  ALIGN QR TO SCAN
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                Simulating Optical Barcode / QR Sensor at Reception Gate #1
              </p>
            </div>

            {/* Quick Scan Any Member Button Matrix */}
            <div className="space-y-3">
              <span className="text-xs font-black uppercase text-slate-400 block">
                Click any athlete to simulate instant gate scan:
              </span>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between hover:bg-lime-50/50 hover:border-lime-300 transition-all"
                  >
                    <div>
                      <p className="text-xs font-black text-slate-900">{m.fullName}</p>
                      <p className="text-[10px] text-slate-500">{m.id} · {m.membershipType}</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedMemberId(m.id);
                        handleTriggerQRCheckIn();
                      }}
                      className="px-3 py-1.5 bg-lime-500 text-slate-950 rounded-xl text-xs font-black hover:bg-lime-400 transition-all shadow-xs"
                    >
                      Scan & Check-In
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: INTEGRATED MOCK PAYMENT GATEWAY */}
      {isGatewayOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-lime-500 text-slate-950 font-black flex items-center justify-center text-sm">
                  ⚡
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Gym360 Express Checkout</h3>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">256-Bit SSL Encrypted Mock Gateway</span>
                </div>
              </div>
              <button
                onClick={handleCloseGateway}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            {/* Modal Body: Payment or Receipt */}
            {paymentSuccessReceipt ? (
              <div className="p-6 text-center space-y-5">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center text-2xl mx-auto border-2 border-emerald-300">
                  ✓
                </div>

                <div>
                  <div className="inline-block bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full mb-1">
                    Official Fee Receipt Voucher
                  </div>
                  <h4 className="text-xl font-black text-slate-900">Payment Received Successfully!</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Invoice {paymentSuccessReceipt.invoiceId} settled • Receipt {paymentSuccessReceipt.txnId}
                  </p>
                </div>

                {/* Receipt Box */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Member ID & Name</span>
                    <span className="font-bold text-slate-900">{currentMember.fullName} ({currentMember.id})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Membership Package</span>
                    <span className="font-bold text-slate-800">{currentMember.membershipType || 'Gym Membership'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Amount Received</span>
                    <span className="font-mono font-black text-emerald-600 text-sm">₹{paymentSuccessReceipt.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Remaining Balance Due</span>
                    <span className="font-mono font-bold text-slate-800">₹{Math.max(0, (currentMember.dueAmount || 0) - paymentSuccessReceipt.amount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payment Mode</span>
                    <span className="font-bold text-slate-800">{paymentSuccessReceipt.method}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Transaction Ref</span>
                    <span className="font-mono font-bold text-slate-800">{paymentSuccessReceipt.txnId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date & Timestamp</span>
                    <span className="font-mono text-slate-800">{paymentSuccessReceipt.date}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Status</span>
                    <span className="font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
                      ✓ CLEARED / VOUCHER POSTED
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center justify-center space-x-1.5"
                  >
                    <span>🖨️</span>
                    <span>Print Receipt</span>
                  </button>
                  <button
                    onClick={handleCloseGateway}
                    className="flex-1 py-2.5 bg-lime-500 text-slate-950 font-black rounded-xl text-xs hover:bg-lime-400"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-5">
                {/* Order Summary */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Paying For</span>
                    <p className="text-sm font-black text-slate-900">{currentMember.fullName}</p>
                    <p className="text-xs text-slate-500 truncate max-w-[260px]">
                      {targetInvoice?.items?.join(', ') || 'Membership Dues'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Payable Total</span>
                    <span className="font-mono text-xl font-black text-slate-900">
                      ₹{Number(targetInvoice?.dueAmount || targetInvoice?.amount || 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 uppercase">
                    Choose Payment Method
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'upi', name: 'Instant UPI', desc: 'GPay · PhonePe · Paytm' },
                      { id: 'card', name: 'Credit/Debit Card', desc: 'Visa · Mastercard · RuPay' },
                      { id: 'autodebit', name: 'Auto-Debit Mandate', desc: 'Direct Account Charge' },
                      { id: 'netbanking', name: 'NetBanking', desc: 'All Major Indian Banks' }
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedPayMethod(m.id)}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          selectedPayMethod === m.id
                            ? 'bg-lime-50 border-lime-500 shadow-xs'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-xs font-black text-slate-900 block">{m.name}</span>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">{m.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dynamic Payment Input Detail based on method */}
                {selectedPayMethod === 'upi' && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">VPA / UPI ID</span>
                    <input
                      readOnly
                      value={`${currentMember.id.toLowerCase()}@okhdfcbank`}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono text-slate-800"
                    />
                    <span className="text-[10px] text-slate-400 italic block">Simulated One-Click UPI collect request</span>
                  </div>
                )}

                {selectedPayMethod === 'card' && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Card Number (Mock)</span>
                    <input
                      readOnly
                      value="•••• •••• •••• 4892 (HDFC Platinum RuPay)"
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono text-slate-800"
                    />
                  </div>
                )}

                {selectedPayMethod === 'autodebit' && (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs space-y-1 text-emerald-950">
                    <p className="font-bold">✓ Active e-Mandate Verified</p>
                    <p className="text-[11px] text-emerald-800">
                      Authorization will execute directly against registered bank mandate without OTP.
                    </p>
                  </div>
                )}

                {/* Gateway Action Buttons */}
                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={handleCloseGateway}
                    className="flex-1 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleProcessPayment}
                    disabled={isProcessingPayment}
                    className="flex-1 py-3 bg-lime-500 text-slate-950 font-black rounded-xl text-xs hover:bg-lime-400 shadow-md shadow-lime-500/25 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                  >
                    {isProcessingPayment ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
                        <span>Authorizing...</span>
                      </>
                    ) : (
                      <>
                        <span>🔒</span>
                        <span>Pay ₹{Number(targetInvoice?.dueAmount || targetInvoice?.amount || 0).toLocaleString()} Now</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberBillingAndCheckIn;
