import React, { useState, useMemo } from 'react';

// Status Indicator Badges with High Visual Contrast and Distinct Icons
export const InvoiceStatusIndicator = ({ status, dueDate, dueAmount, paidAmount, isAutoScheduled }) => {
  const now = new Date();
  const due = dueDate ? new Date(dueDate) : null;
  const isOverdue = due && due < now && status !== 'Paid';
  const diffDays = due ? Math.ceil((due - now) / (1000 * 60 * 60 * 24)) : null;

  if (status === 'Paid') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
        <span>Paid</span>
      </span>
    );
  }

  if (isOverdue) {
    const daysPast = Math.abs(diffDays || 1);
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 border border-rose-300 animate-pulse">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
        <span>Overdue ({daysPast}d late)</span>
      </span>
    );
  }

  if (diffDays === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-300">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
        <span>Due Today</span>
      </span>
    );
  }

  if (status === 'Partial' || (paidAmount > 0 && dueAmount > 0)) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-cyan-100 text-cyan-900 border border-cyan-300">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
        <span>Partial (₹{dueAmount?.toLocaleString()} Left)</span>
      </span>
    );
  }

  if (isAutoScheduled || status === 'Auto-Debit Scheduled') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-purple-100 text-purple-900 border border-purple-300">
        <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
        <span>Auto-Debit Scheduled</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-amber-50 text-amber-800 border border-amber-200">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
      <span>Pending {diffDays ? `(in ${diffDays}d)` : ''}</span>
    </span>
  );
};

export const SubscriptionRenewalIndicator = ({ endDate, autoRenew = true, gracePeriodDays = 0 }) => {
  if (!endDate) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
        <span>No Expiry</span>
      </span>
    );
  }

  const now = new Date();
  const end = new Date(endDate);
  const diffDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    if (overdueDays <= gracePeriodDays) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-orange-100 text-orange-900 border border-orange-300">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
          <span>Grace Period ({gracePeriodDays - overdueDays}d left)</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-900 border border-rose-300">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
        <span>Expired / Access Locked</span>
      </span>
    );
  }

  if (diffDays <= 7) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-300">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
        <span>Expiring in {diffDays} {diffDays === 1 ? 'day' : 'days'}</span>
      </span>
    );
  }

  if (diffDays <= 30) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-900 border border-sky-300">
        <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
        <span>Renews in {diffDays}d</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
      <span>Active {autoRenew ? '(Auto-Renew)' : '(Manual)'}</span>
    </span>
  );
};

export const MandateStatusIndicator = ({ mandateType = 'UPI Autopay', active = true }) => {
  if (!active) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
        <span>⚪ No Mandate</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-black bg-lime-100 text-lime-900 border border-lime-300">
      <span className="text-lime-700">⚡</span>
      <span>{mandateType} Active</span>
    </span>
  );
};

const AutomatedBilling = ({
  members = [],
  invoices = [],
  packages = [],
  onUpdateMember,
  onAddInvoice,
  onAddVoucher,
  onNavigate
}) => {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'pending' | 'renewals' | 'payments' | 'rules'

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingFilter, setPendingFilter] = useState('all'); // 'all' | 'overdue' | 'today' | 'partial' | 'auto-debit'
  const [renewalsFilter, setRenewalsFilter] = useState('all'); // 'all' | '7days' | '30days' | 'grace' | 'expired'
  const [paymentsFilter, setPaymentsFilter] = useState('all'); // 'all' | 'upi' | 'card' | 'autodebit' | 'cash'

  // Automation Engine Batch Execution State
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchResult, setBatchResult] = useState(null);

  // Single Payment Collection Modal State
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [paymentMode, setPaymentMode] = useState('UPI Autopay');
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [isProcessingSinglePay, setIsProcessingSinglePay] = useState(false);
  const [paymentSuccessReceipt, setPaymentSuccessReceipt] = useState(null);

  // Subscription Renewal Modal State
  const [renewalModalOpen, setRenewalModalOpen] = useState(false);
  const [targetMemberForRenewal, setTargetMemberForRenewal] = useState(null);
  const [renewalPackageId, setRenewalPackageId] = useState(packages[0]?.id || 'PKG-101');
  const [renewalDiscount, setRenewalDiscount] = useState(0);
  const [renewalAutoDebitMandate, setRenewalAutoDebitMandate] = useState(true);

  // WhatsApp / SMS Reminder Preview State
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [reminderTarget, setReminderTarget] = useState(null);
  const [reminderNotice, setReminderNotice] = useState(null);

  // Automation Rules Configuration State
  const [rulesConfig, setRulesConfig] = useState({
    autoDebitEnabled: true,
    billingDayOfMonth: 1,
    gracePeriodDays: 5,
    autoRetryHours: 48,
    sendWhatsAppPriorDays: 3,
    lockAccessOnGraceExpiry: true,
    defaultMandateType: 'UPI Autopay / e-NACH'
  });

  // Derived: Invoices with enhanced calculated metadata
  const enrichedInvoices = useMemo(() => {
    const today = new Date();
    return invoices.map((inv) => {
      const mem = members.find((m) => m.id === inv.memberId);
      const total = Number(inv.amount) || 0;
      const paid = Number(inv.paidAmount) || (inv.status === 'Paid' ? total : 0);
      const due = inv.dueAmount !== undefined ? Number(inv.dueAmount) : Math.max(0, total - paid);
      
      const dueDate = inv.dueDate || (inv.date ? new Date(new Date(inv.date).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : '2026-09-30');
      const dueObj = new Date(dueDate);
      const diffDays = Math.ceil((dueObj - today) / (1000 * 60 * 60 * 24));
      const isOverdue = dueObj < today && due > 0;
      const isDueToday = diffDays === 0 && due > 0;

      return {
        ...inv,
        memberName: inv.memberName || mem?.fullName || 'Gym Member',
        memberPhone: mem?.phone || '+91 98765 43210',
        memberEmail: mem?.email || 'member@example.com',
        memberPackage: mem?.membershipType || 'General Fitness',
        memberAvatar: mem?.photoUrl || null,
        amount: total,
        paidAmount: paid,
        dueAmount: due,
        dueDate,
        diffDays,
        isOverdue,
        isDueToday,
        isAutoScheduled: inv.paymentMode?.toLowerCase().includes('auto') || inv.status === 'Auto-Debit Scheduled',
        computedStatus: due === 0 ? 'Paid' : isOverdue ? 'Overdue' : isDueToday ? 'Due Today' : paid > 0 ? 'Partial' : 'Pending'
      };
    });
  }, [invoices, members]);

  // Derived: Filtered Pending Invoices
  const pendingInvoices = useMemo(() => {
    return enrichedInvoices.filter((inv) => {
      if (inv.computedStatus === 'Paid' || inv.dueAmount <= 0) return false;

      // Apply Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          inv.id?.toLowerCase().includes(q) ||
          inv.memberName?.toLowerCase().includes(q) ||
          inv.memberId?.toLowerCase().includes(q) ||
          inv.memberPhone?.toLowerCase().includes(q);
        if (!match) return false;
      }

      // Apply tab sub-filter
      if (pendingFilter === 'overdue') return inv.isOverdue;
      if (pendingFilter === 'today') return inv.isDueToday;
      if (pendingFilter === 'partial') return inv.computedStatus === 'Partial';
      if (pendingFilter === 'auto-debit') return inv.isAutoScheduled;
      return true;
    });
  }, [enrichedInvoices, searchQuery, pendingFilter]);

  // Derived: Completed Member Payments
  const completedPayments = useMemo(() => {
    return enrichedInvoices
      .filter((inv) => inv.paidAmount > 0 || inv.status === 'Paid')
      .filter((inv) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            inv.id?.toLowerCase().includes(q) ||
            inv.memberName?.toLowerCase().includes(q) ||
            inv.memberId?.toLowerCase().includes(q);
          if (!match) return false;
        }

        if (paymentsFilter === 'upi') return inv.paymentMode?.toLowerCase().includes('upi');
        if (paymentsFilter === 'card') return inv.paymentMode?.toLowerCase().includes('card');
        if (paymentsFilter === 'autodebit') return inv.paymentMode?.toLowerCase().includes('auto');
        if (paymentsFilter === 'cash') return inv.paymentMode?.toLowerCase().includes('cash');
        return true;
      })
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }, [enrichedInvoices, searchQuery, paymentsFilter]);

  // Derived: Subscription Renewals data for all members
  const subscriptionRenewals = useMemo(() => {
    const today = new Date();
    return members.map((mem) => {
      const end = mem.endDate ? new Date(mem.endDate) : null;
      const diffDays = end ? Math.ceil((end - today) / (1000 * 60 * 60 * 24)) : 999;
      const hasAutoRenew = mem.paymentStatus !== 'Overdue' && (mem.dueAmount === 0 || mem.membershipType?.includes('Pro'));
      const isGrace = diffDays < 0 && Math.abs(diffDays) <= rulesConfig.gracePeriodDays;
      const isExpired = diffDays < 0 && Math.abs(diffDays) > rulesConfig.gracePeriodDays;

      // Find if member has any pending renewal invoice
      const memberPendingInv = enrichedInvoices.find((i) => i.memberId === mem.id && i.dueAmount > 0);

      return {
        ...mem,
        diffDays,
        isGrace,
        isExpired,
        autoRenew: hasAutoRenew,
        mandateType: hasAutoRenew ? 'UPI Autopay / e-NACH' : 'None',
        pendingInvoice: memberPendingInv,
        computedStatus: isExpired ? 'Expired' : isGrace ? 'Grace Period' : diffDays <= 7 ? 'Expiring in 7d' : diffDays <= 30 ? 'Expiring in 30d' : 'Active'
      };
    }).filter((sub) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          sub.fullName?.toLowerCase().includes(q) ||
          sub.id?.toLowerCase().includes(q) ||
          sub.membershipType?.toLowerCase().includes(q) ||
          sub.phone?.toLowerCase().includes(q);
        if (!match) return false;
      }

      if (renewalsFilter === '7days') return sub.diffDays >= 0 && sub.diffDays <= 7;
      if (renewalsFilter === '30days') return sub.diffDays >= 0 && sub.diffDays <= 30;
      if (renewalsFilter === 'grace') return sub.isGrace;
      if (renewalsFilter === 'expired') return sub.isExpired;
      return true;
    }).sort((a, b) => a.diffDays - b.diffDays);
  }, [members, enrichedInvoices, searchQuery, renewalsFilter, rulesConfig.gracePeriodDays]);

  // Aggregate Top-Level Financial & Subscription KPIs
  const metrics = useMemo(() => {
    const totalCollected = enrichedInvoices.reduce((sum, i) => sum + (i.paidAmount || 0), 0);
    const totalPendingAmount = enrichedInvoices.reduce((sum, i) => sum + (i.dueAmount || 0), 0);
    const overdueCount = enrichedInvoices.filter((i) => i.isOverdue && i.dueAmount > 0).length;
    const overdueAmount = enrichedInvoices.filter((i) => i.isOverdue && i.dueAmount > 0).reduce((sum, i) => sum + i.dueAmount, 0);
    const dueTodayCount = enrichedInvoices.filter((i) => i.isDueToday && i.dueAmount > 0).length;
    
    // Subscriptions renewing within 7 & 30 days
    const renewingIn7DaysCount = members.filter((m) => {
      if (!m.endDate) return false;
      const diff = Math.ceil((new Date(m.endDate) - new Date()) / (1000 * 60 * 60 * 24));
      return diff >= 0 && diff <= 7;
    }).length;

    const inGracePeriodCount = members.filter((m) => {
      if (!m.endDate) return false;
      const diff = Math.ceil((new Date(m.endDate) - new Date()) / (1000 * 60 * 60 * 24));
      return diff < 0 && Math.abs(diff) <= rulesConfig.gracePeriodDays;
    }).length;

    // Monthly Recurring Revenue estimate (sum of active package prices)
    const mrr = members.reduce((sum, m) => {
      const pkg = packages.find((p) => p.name === m.membershipType || p.id === m.packageId);
      const monthlyVal = pkg?.planType === 'Yearly' ? (pkg.price / 12) : pkg?.planType === 'Quarterly' ? (pkg.price / 3) : (pkg?.price || 2000);
      return sum + Math.round(monthlyVal);
    }, 0);

    const autoRenewOptInRate = members.length > 0 ? Math.round((members.filter(m => (m.dueAmount || 0) === 0).length / members.length) * 100) : 85;

    return {
      totalCollected,
      totalPendingAmount,
      overdueCount,
      overdueAmount,
      dueTodayCount,
      renewingIn7DaysCount,
      inGracePeriodCount,
      mrr,
      autoRenewOptInRate,
      pendingInvoicesCount: enrichedInvoices.filter(i => i.dueAmount > 0).length
    };
  }, [enrichedInvoices, members, packages, rulesConfig.gracePeriodDays]);

  // Master Automated Billing Engine: Run Batch Auto-Debit Cycle
  const handleExecuteBatchCycle = () => {
    setIsBatchRunning(true);
    setBatchResult(null);
    setBatchModalOpen(true);

    setTimeout(() => {
      const candidateInvoices = enrichedInvoices.filter((i) => i.dueAmount > 0);
      const totalCharged = candidateInvoices.reduce((sum, i) => sum + i.dueAmount, 0);
      const dateStr = new Date().toISOString().split('T')[0];
      const processedCount = candidateInvoices.length;

      // Automatically charge all candidate invoices and update member states
      candidateInvoices.forEach((inv) => {
        const updatedInvoice = {
          ...inv,
          paidAmount: (inv.paidAmount || 0) + inv.dueAmount,
          dueAmount: 0,
          status: 'Paid',
          paymentMode: 'Auto-Debit (UPI Autopay / e-NACH)',
          transactionId: `BATCH-AUTOPAY-${Math.floor(100000 + Math.random() * 900000)}`,
          date: dateStr
        };
        onAddInvoice?.(updatedInvoice);

        // Update member due amount to 0
        const mem = members.find((m) => m.id === inv.memberId);
        if (mem) {
          onUpdateMember?.({
            ...mem,
            dueAmount: Math.max(0, (mem.dueAmount || 0) - inv.dueAmount),
            paidAmount: (mem.paidAmount || 0) + inv.dueAmount,
            paymentStatus: 'Paid',
            status: 'Active'
          });
        }

        // Generate double-entry voucher
        onAddVoucher?.({
          id: `VOU-AUTO-${Math.floor(1000 + Math.random() * 9000)}`,
          date: dateStr,
          voucherType: 'Receipt',
          type: 'Income',
          debitLedger: 'HDFC Bank Current A/c (Auto-Debit Gateway)',
          creditLedger: 'Membership Fees Income',
          amount: inv.dueAmount,
          description: `Automated Batch Debit Cycle for ${inv.memberName} (${inv.id})`,
          source: 'Auto-Billing Engine'
        });
      });

      setIsBatchRunning(false);
      setBatchResult({
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        date: dateStr,
        processedCount,
        successCount: processedCount,
        failedCount: 0,
        totalAmountCollected: totalCharged,
        mandateProvider: rulesConfig.defaultMandateType,
        remindersDispatched: processedCount
      });
    }, 1500);
  };

  // Open Payment Modal for a single invoice
  const handleOpenPaymentModal = (invoice) => {
    setSelectedInvoice(invoice);
    setPaymentAmount(invoice.dueAmount || invoice.amount);
    setPaymentMode('UPI Autopay');
    setPaymentSuccessReceipt(null);
    setPaymentModalOpen(true);
  };

  // Process Single Payment
  const handleConfirmSinglePayment = (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    setIsProcessingSinglePay(true);
    setTimeout(() => {
      const amt = Number(paymentAmount) || Number(selectedInvoice.dueAmount);
      const remainingDue = Math.max(0, (selectedInvoice.dueAmount || selectedInvoice.amount) - amt);
      const dateStr = new Date().toISOString().split('T')[0];
      const txnId = `TXN-${paymentMode.substring(0, 3).toUpperCase()}-${Math.floor(1000000 + Math.random() * 9000000)}`;

      const updatedInv = {
        ...selectedInvoice,
        paidAmount: (selectedInvoice.paidAmount || 0) + amt,
        dueAmount: remainingDue,
        status: remainingDue === 0 ? 'Paid' : 'Partial',
        paymentMode,
        transactionId: txnId,
        date: dateStr
      };

      onAddInvoice?.(updatedInv);

      // Update Member state
      const targetMember = members.find((m) => m.id === selectedInvoice.memberId);
      if (targetMember) {
        onUpdateMember?.({
          ...targetMember,
          dueAmount: Math.max(0, (targetMember.dueAmount || 0) - amt),
          paidAmount: (targetMember.paidAmount || 0) + amt,
          paymentStatus: remainingDue === 0 ? 'Paid' : 'Partial'
        });
      }

      // Accounting Voucher
      onAddVoucher?.({
        id: `VOU-${Math.floor(1000 + Math.random() * 9000)}`,
        date: dateStr,
        voucherType: 'Receipt',
        type: 'Income',
        debitLedger: paymentMode.includes('Cash') ? 'Cash in Hand' : 'HDFC Bank Current A/c',
        creditLedger: 'Membership Fees Income',
        amount: amt,
        description: `Member Payment (${txnId}) from ${selectedInvoice.memberName} for ${selectedInvoice.id}`,
        source: 'Automated Billing Portal'
      });

      setIsProcessingSinglePay(false);
      setPaymentSuccessReceipt({
        txnId,
        invoiceId: selectedInvoice.id,
        memberName: selectedInvoice.memberName,
        amount: amt,
        paymentMode,
        remainingDue,
        date: dateStr
      });
    }, 1000);
  };

  // Open Membership Renewal Modal
  const handleOpenRenewalModal = (member) => {
    setTargetMemberForRenewal(member);
    const existingPkg = packages.find((p) => p.name === member.membershipType) || packages[0];
    setRenewalPackageId(existingPkg?.id || packages[0]?.id || 'PKG-101');
    setRenewalDiscount(0);
    setRenewalAutoDebitMandate(true);
    setRenewalModalOpen(true);
  };

  // Process Membership Renewal
  const handleConfirmRenewal = (e) => {
    e.preventDefault();
    if (!targetMemberForRenewal) return;

    const selectedPkg = packages.find((p) => p.id === renewalPackageId) || packages[0];
    const pkgPrice = selectedPkg?.price || 5500;
    const discountAmt = Number(renewalDiscount) || 0;
    const finalPrice = Math.max(0, pkgPrice - discountAmt);
    const durationDays = selectedPkg?.duration || 90;

    // Calculate new end date
    const baseDate = targetMemberForRenewal.endDate && new Date(targetMemberForRenewal.endDate) > new Date()
      ? new Date(targetMemberForRenewal.endDate)
      : new Date();
    const newEndDateObj = new Date(baseDate.getTime() + durationDays * 24 * 60 * 60 * 1000);
    const newEndDateStr = newEndDateObj.toISOString().split('T')[0];
    const dateStr = new Date().toISOString().split('T')[0];
    const newInvoiceId = `INV-REN-${Math.floor(10000 + Math.random() * 90000)}`;

    // Create renewal invoice
    const newInv = {
      id: newInvoiceId,
      memberId: targetMemberForRenewal.id,
      memberName: targetMemberForRenewal.fullName,
      amount: finalPrice,
      paidAmount: renewalAutoDebitMandate ? finalPrice : 0,
      dueAmount: renewalAutoDebitMandate ? 0 : finalPrice,
      status: renewalAutoDebitMandate ? 'Paid' : 'Pending',
      paymentMode: renewalAutoDebitMandate ? 'UPI Autopay Mandate (Instant)' : 'Pending Invoice',
      date: dateStr,
      dueDate: new Date(new Date().getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: [`Subscription Renewal: ${selectedPkg?.name} (${durationDays} Days)`],
      transactionId: renewalAutoDebitMandate ? `REN-TXN-${Math.floor(100000 + Math.random() * 900000)}` : null
    };

    onAddInvoice?.(newInv);

    // Update Member Record
    onUpdateMember?.({
      ...targetMemberForRenewal,
      membershipType: selectedPkg?.name || targetMemberForRenewal.membershipType,
      packageId: selectedPkg?.id,
      endDate: newEndDateStr,
      status: 'Active',
      dueAmount: renewalAutoDebitMandate ? 0 : (targetMemberForRenewal.dueAmount || 0) + finalPrice,
      paidAmount: (targetMemberForRenewal.paidAmount || 0) + (renewalAutoDebitMandate ? finalPrice : 0),
      paymentStatus: renewalAutoDebitMandate ? 'Paid' : 'Pending'
    });

    if (renewalAutoDebitMandate) {
      onAddVoucher?.({
        id: `VOU-REN-${Math.floor(1000 + Math.random() * 9000)}`,
        date: dateStr,
        voucherType: 'Receipt',
        type: 'Income',
        debitLedger: 'HDFC Bank Current A/c (Autopay)',
        creditLedger: 'Membership Fees Income',
        amount: finalPrice,
        description: `Subscription Renewal for ${targetMemberForRenewal.fullName} (${selectedPkg?.name})`,
        source: 'Automated Billing Portal'
      });
    }

    setRenewalModalOpen(false);
    setReminderNotice({
      title: 'Subscription Successfully Renewed!',
      message: `${targetMemberForRenewal.fullName}'s membership has been extended to ${newEndDateStr} with status active.`
    });
    setTimeout(() => setReminderNotice(null), 5000);
  };

  // Extend Grace Period
  const handleExtendGracePeriod = (memberId, extraDays = 7) => {
    const mem = members.find((m) => m.id === memberId);
    if (!mem) return;

    const currentEnd = mem.endDate ? new Date(mem.endDate) : new Date();
    const newEnd = new Date(currentEnd.getTime() + extraDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    onUpdateMember?.({
      ...mem,
      endDate: newEnd,
      status: 'Active'
    });

    setReminderNotice({
      title: 'Grace Period Extended',
      message: `Granted +${extraDays} days grace period to ${mem.fullName}. New expiry: ${newEnd}. Facility access preserved.`
    });
    setTimeout(() => setReminderNotice(null), 4000);
  };

  // Open WhatsApp / SMS Reminder Preview
  const handleOpenReminderModal = (item) => {
    setReminderTarget(item);
    setReminderModalOpen(true);
  };

  // Trigger Send Reminder Simulation
  const handleDispatchReminder = () => {
    if (!reminderTarget) return;
    setReminderModalOpen(false);
    setReminderNotice({
      title: 'Automated Reminder Dispatched!',
      message: `WhatsApp payment link & SMS notice sent to ${reminderTarget.memberName || reminderTarget.fullName} (${reminderTarget.memberPhone || reminderTarget.phone}).`
    });
    setTimeout(() => setReminderNotice(null), 5000);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in fade-in duration-300">
      {/* Top Banner & Header */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <span className="w-10 h-10 rounded-2xl bg-lime-500 text-slate-950 font-black flex items-center justify-center text-lg shadow-md shadow-lime-500/20">
              ⚡
            </span>
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                Automated Billing & Renewals
              </h2>
              <p className="text-xs md:text-sm text-slate-500 font-medium">
                Recurring revenue mandate engine, pending invoice tracker, and subscription status monitor.
              </p>
            </div>
          </div>
        </div>

        {/* Global Batch Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setActiveTab('rules')}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-all flex items-center gap-2"
          >
            <span>⚙️</span>
            <span>Billing Engine Rules</span>
          </button>

          <button
            onClick={handleExecuteBatchCycle}
            disabled={isBatchRunning}
            className="px-5 py-2.5 bg-lime-500 hover:bg-lime-400 text-slate-950 text-xs font-black uppercase tracking-wider rounded-xl shadow-md shadow-lime-500/25 transition-all active:scale-95 flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isBatchRunning ? (
              <>
                <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                <span>Executing Batch...</span>
              </>
            ) : (
              <>
                <span>⚡</span>
                <span>Run Automated Billing Cycle</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Floating Notice / Toast Alert */}
      {reminderNotice && (
        <div className="p-4 bg-emerald-50 border-2 border-emerald-500/80 rounded-2xl text-emerald-950 flex items-center justify-between shadow-md shadow-emerald-500/10 animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-sm">
              ✓
            </span>
            <div>
              <p className="text-sm font-black">{reminderNotice.title}</p>
              <p className="text-xs text-emerald-800 font-medium">{reminderNotice.message}</p>
            </div>
          </div>
          <button
            onClick={() => setReminderNotice(null)}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 5 Core Financial & Renewal KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* MRR Card */}
        <div className="p-5 bg-white rounded-3xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">Monthly Rec. Revenue</span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">+12.4%</span>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight">
            ₹{metrics.mrr.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-500 font-medium mt-1">
            Predictable subscription cashflow
          </p>
        </div>

        {/* Pending Invoices */}
        <div
          onClick={() => { setActiveTab('pending'); setPendingFilter('all'); }}
          className="p-5 bg-white rounded-3xl border border-amber-200/80 hover:border-amber-400 shadow-xs flex flex-col justify-between cursor-pointer transition-all hover:bg-amber-50/20"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-widest text-amber-800">Pending Invoices</span>
            <span className="text-xs font-black text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full">
              {metrics.pendingInvoicesCount} Invoices
            </span>
          </div>
          <div className="text-2xl font-black text-amber-900 tracking-tight">
            ₹{metrics.totalPendingAmount.toLocaleString()}
          </div>
          <p className="text-[11px] text-amber-700 font-medium mt-1">
            {metrics.dueTodayCount} due today · Click to collect
          </p>
        </div>

        {/* Overdue Invoices Alert */}
        <div
          onClick={() => { setActiveTab('pending'); setPendingFilter('overdue'); }}
          className="p-5 bg-rose-50/70 rounded-3xl border border-rose-200 hover:border-rose-400 shadow-xs flex flex-col justify-between cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-widest text-rose-800">Overdue Invoices</span>
            <span className="text-xs font-black text-rose-900 bg-rose-200/80 px-2 py-0.5 rounded-full animate-pulse">
              🔴 {metrics.overdueCount} Critical
            </span>
          </div>
          <div className="text-2xl font-black text-rose-900 tracking-tight">
            ₹{metrics.overdueAmount.toLocaleString()}
          </div>
          <p className="text-[11px] text-rose-700 font-medium mt-1">
            Requires auto-debit retry or notice
          </p>
        </div>

        {/* Upcoming Renewals */}
        <div
          onClick={() => { setActiveTab('renewals'); setRenewalsFilter('7days'); }}
          className="p-5 bg-white rounded-3xl border border-sky-200/80 hover:border-sky-400 shadow-xs flex flex-col justify-between cursor-pointer transition-all hover:bg-sky-50/20"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-widest text-sky-800">Renewals in 7 Days</span>
            <span className="text-xs font-black text-sky-900 bg-sky-100 px-2 py-0.5 rounded-full">
              {metrics.renewingIn7DaysCount} Members
            </span>
          </div>
          <div className="text-2xl font-black text-sky-900 tracking-tight">
            {metrics.renewingIn7DaysCount} Accounts
          </div>
          <p className="text-[11px] text-sky-700 font-medium mt-1">
            {metrics.inGracePeriodCount} in grace period
          </p>
        </div>

        {/* Automated Mandates Rate */}
        <div className="p-5 bg-lime-50/60 rounded-3xl border border-lime-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-widest text-lime-900">Auto-Renew Mandates</span>
            <span className="text-xs font-black text-lime-900 bg-lime-200 px-2 py-0.5 rounded-full">
              UPI / e-NACH
            </span>
          </div>
          <div className="text-2xl font-black text-lime-950 tracking-tight">
            {metrics.autoRenewOptInRate}% Active
          </div>
          <p className="text-[11px] text-lime-800 font-medium mt-1">
            Zero-touch collection mandate
          </p>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 flex-wrap gap-4">
        <div className="flex items-center space-x-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all uppercase tracking-wider ${
              activeTab === 'overview'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            📊 Command Overview
          </button>

          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all uppercase tracking-wider relative ${
              activeTab === 'pending'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span>📑 Pending Invoices</span>
            {metrics.pendingInvoicesCount > 0 && (
              <span className="ml-2 bg-amber-950 text-white text-[10px] px-1.5 py-0.5 rounded-full font-black">
                {metrics.pendingInvoicesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('renewals')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all uppercase tracking-wider relative ${
              activeTab === 'renewals'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/25'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span>🔄 Subscription Renewals</span>
            {metrics.renewingIn7DaysCount > 0 && (
              <span className="ml-2 bg-white text-sky-900 text-[10px] px-1.5 py-0.5 rounded-full font-black">
                {metrics.renewingIn7DaysCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('payments')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all uppercase tracking-wider ${
              activeTab === 'payments'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span>💰 Member Payments Ledger</span>
          </button>

          <button
            onClick={() => setActiveTab('rules')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all uppercase tracking-wider ${
              activeTab === 'rules'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span>⚙️ Automation Rules</span>
          </button>
        </div>

        {/* Global Search Bar */}
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search member, ID, invoice..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-lime-500/50"
          />
          <span className="absolute left-3 top-2.5 text-slate-400 text-xs">🔍</span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: OVERVIEW DASHBOARD                               */}
      {/* ======================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Main Hero Automation Cycle Card */}
          <div className="p-6 md:p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-700">
            <div className="space-y-3 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/20 border border-lime-500/30 text-lime-400 text-xs font-black uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse"></span>
                <span>Active Mandate Cycle · e-NACH / UPI 2.0</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                Next Recurring Auto-Debit Batch
              </h3>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                The automated scheduler is primed to collect <strong className="text-white">₹{metrics.totalPendingAmount.toLocaleString()}</strong> across {metrics.pendingInvoicesCount} invoices. Active mandates automatically charge the linked UPI or Bank account on due date with instant double-entry ledger settlement.
              </p>
            </div>

            <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700/80 flex flex-col gap-3 min-w-[260px]">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-semibold">Scheduled Date</span>
                <span className="font-bold text-white">1st of Each Month</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-semibold">Grace Period</span>
                <span className="font-bold text-lime-400">{rulesConfig.gracePeriodDays} Days Before Lock</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-semibold">Auto-Retry Strategy</span>
                <span className="font-bold text-white">Every 48 Hours (3x)</span>
              </div>

              <button
                onClick={handleExecuteBatchCycle}
                disabled={isBatchRunning}
                className="mt-2 w-full py-2.5 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-lime-500/25 active:scale-95 text-center cursor-pointer"
              >
                Execute Auto-Debit Now &rarr;
              </button>
            </div>
          </div>

          {/* Dual Split: Urgent Pending Invoices & Upcoming Renewals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Pending Invoices Box */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h4 className="text-base font-black text-slate-900">Urgent Pending Invoices</h4>
                    <p className="text-xs text-slate-500">Invoices due today or past due date</p>
                  </div>
                  <button
                    onClick={() => { setActiveTab('pending'); setPendingFilter('all'); }}
                    className="text-xs font-bold text-lime-600 hover:text-lime-700 uppercase tracking-wider"
                  >
                    View All ({metrics.pendingInvoicesCount}) &rarr;
                  </button>
                </div>

                <div className="space-y-3">
                  {pendingInvoices.slice(0, 4).map((inv) => (
                    <div
                      key={inv.id}
                      className="p-3.5 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-100 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 font-black flex items-center justify-center text-xs shrink-0">
                          {inv.memberName?.charAt(0) || 'M'}
                        </div>
                        <div className="truncate">
                          <p className="text-xs font-black text-slate-900 truncate">{inv.memberName}</p>
                          <p className="text-[11px] text-slate-500 truncate">{inv.id} · {inv.items?.[0] || 'Membership'}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 shrink-0">
                        <div className="text-right">
                          <p className="text-xs font-black text-slate-900">₹{inv.dueAmount?.toLocaleString()}</p>
                          <InvoiceStatusIndicator status={inv.status} dueDate={inv.dueDate} dueAmount={inv.dueAmount} paidAmount={inv.paidAmount} isAutoScheduled={inv.isAutoScheduled} />
                        </div>
                        <button
                          onClick={() => handleOpenPaymentModal(inv)}
                          className="px-2.5 py-1.5 bg-lime-500 text-slate-950 font-black text-xs rounded-lg hover:bg-lime-400 transition-all shadow-xs cursor-pointer"
                        >
                          Collect
                        </button>
                      </div>
                    </div>
                  ))}

                  {pendingInvoices.length === 0 && (
                    <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                      🎉 All member invoices are settled up to date!
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Renewals Box */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h4 className="text-base font-black text-slate-900">Expiring Memberships & Renewals</h4>
                    <p className="text-xs text-slate-500">Expiring in next 7-30 days requiring auto/manual renewal</p>
                  </div>
                  <button
                    onClick={() => { setActiveTab('renewals'); setRenewalsFilter('7days'); }}
                    className="text-xs font-bold text-sky-600 hover:text-sky-700 uppercase tracking-wider"
                  >
                    View All ({subscriptionRenewals.length}) &rarr;
                  </button>
                </div>

                <div className="space-y-3">
                  {subscriptionRenewals.slice(0, 4).map((sub) => (
                    <div
                      key={sub.id}
                      className="p-3.5 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-100 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-900 font-black flex items-center justify-center text-xs shrink-0">
                          {sub.fullName?.charAt(0) || 'M'}
                        </div>
                        <div className="truncate">
                          <p className="text-xs font-black text-slate-900 truncate">{sub.fullName}</p>
                          <p className="text-[11px] text-slate-500 truncate">{sub.membershipType} · Expiry: {sub.endDate}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 shrink-0">
                        <SubscriptionRenewalIndicator endDate={sub.endDate} autoRenew={sub.autoRenew} gracePeriodDays={rulesConfig.gracePeriodDays} />
                        <button
                          onClick={() => handleOpenRenewalModal(sub)}
                          className="px-2.5 py-1.5 bg-sky-600 text-white font-black text-xs rounded-lg hover:bg-sky-500 transition-all shadow-xs cursor-pointer"
                        >
                          Renew
                        </button>
                      </div>
                    </div>
                  ))}

                  {subscriptionRenewals.length === 0 && (
                    <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                      No memberships expiring in the immediate window
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: PENDING INVOICES TRACKER                          */}
      {/* ======================================================== */}
      {activeTab === 'pending' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          {/* Sub-Filters */}
          <div className="p-4 md:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 mr-2 uppercase tracking-wider">Filter Status:</span>
              <button
                onClick={() => setPendingFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  pendingFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                All Pending ({enrichedInvoices.filter(i => i.dueAmount > 0).length})
              </button>
              <button
                onClick={() => setPendingFilter('overdue')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  pendingFilter === 'overdue'
                    ? 'bg-rose-600 text-white'
                    : 'bg-white text-rose-700 border border-rose-200 hover:bg-rose-50'
                }`}
              >
                🔴 Overdue ({metrics.overdueCount})
              </button>
              <button
                onClick={() => setPendingFilter('today')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  pendingFilter === 'today'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-white text-amber-800 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                🟡 Due Today ({metrics.dueTodayCount})
              </button>
              <button
                onClick={() => setPendingFilter('partial')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  pendingFilter === 'partial'
                    ? 'bg-cyan-600 text-white'
                    : 'bg-white text-cyan-800 border border-cyan-200 hover:bg-cyan-50'
                }`}
              >
                🔵 Partially Paid
              </button>
              <button
                onClick={() => setPendingFilter('auto-debit')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  pendingFilter === 'auto-debit'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white text-purple-800 border border-purple-200 hover:bg-purple-50'
                }`}
              >
                🟣 Auto-Debit Scheduled
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExecuteBatchCycle}
                className="px-3.5 py-1.5 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <span>⚡</span>
                <span>Auto-Debit All Due</span>
              </button>
            </div>
          </div>

          {/* Pending Invoices Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Invoice / Date</th>
                  <th className="py-3 px-4">Member Details</th>
                  <th className="py-3 px-4">Package & Items</th>
                  <th className="py-3 px-4">Due Date / Countdown</th>
                  <th className="py-3 px-4 text-right">Invoice Amount</th>
                  <th className="py-3 px-4 text-right">Balance Due</th>
                  <th className="py-3 px-4 text-center">Status Indicator</th>
                  <th className="py-3 px-4 text-center">Mandate Type</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {pendingInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      <div>{inv.id}</div>
                      <div className="text-[10px] font-sans font-medium text-slate-400">{inv.date}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-7 h-7 rounded-lg bg-lime-100 text-lime-900 font-black flex items-center justify-center text-xs">
                          {inv.memberName?.charAt(0) || 'M'}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{inv.memberName}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{inv.memberId} · {inv.memberPhone}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-700">{inv.items?.[0] || inv.memberPackage}</div>
                      <div className="text-[10px] text-slate-400 font-medium">Standard Gym Facility</div>
                    </td>

                    <td className="py-3 px-4 font-medium">
                      <div className="text-slate-900 font-semibold">{inv.dueDate}</div>
                      <div className="text-[10px]">
                        {inv.isOverdue ? (
                          <span className="text-rose-600 font-bold">{Math.abs(inv.diffDays)} days overdue</span>
                        ) : inv.isDueToday ? (
                          <span className="text-amber-600 font-black">Due today</span>
                        ) : (
                          <span className="text-slate-400">Due in {inv.diffDays} days</span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right font-medium text-slate-600">
                      ₹{inv.amount?.toLocaleString()}
                    </td>

                    <td className="py-3 px-4 text-right font-black text-rose-600 text-sm">
                      ₹{inv.dueAmount?.toLocaleString()}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <InvoiceStatusIndicator
                        status={inv.status}
                        dueDate={inv.dueDate}
                        dueAmount={inv.dueAmount}
                        paidAmount={inv.paidAmount}
                        isAutoScheduled={inv.isAutoScheduled}
                      />
                    </td>

                    <td className="py-3 px-4 text-center">
                      <MandateStatusIndicator
                        mandateType={inv.isAutoScheduled ? 'UPI Autopay' : 'e-NACH Ready'}
                        active={true}
                      />
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleOpenPaymentModal(inv)}
                          className="px-2.5 py-1 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-[11px] rounded-lg transition-all shadow-xs cursor-pointer"
                          title="Collect Payment"
                        >
                          Collect
                        </button>
                        <button
                          onClick={() => handleOpenReminderModal(inv)}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] rounded-lg transition-all cursor-pointer"
                          title="Send WhatsApp Payment Link"
                        >
                          💬 Notice
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {pendingInvoices.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                      No pending invoices found matching this filter
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: SUBSCRIPTION RENEWALS TRACKER                     */}
      {/* ======================================================== */}
      {activeTab === 'renewals' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          {/* Sub-Filters */}
          <div className="p-4 md:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 mr-2 uppercase tracking-wider">Renewal Window:</span>
              <button
                onClick={() => setRenewalsFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  renewalsFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                All Memberships ({members.length})
              </button>
              <button
                onClick={() => setRenewalsFilter('7days')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  renewalsFilter === '7days'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-white text-amber-800 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                ⚡ Expiring in 7 Days ({metrics.renewingIn7DaysCount})
              </button>
              <button
                onClick={() => setRenewalsFilter('30days')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  renewalsFilter === '30days'
                    ? 'bg-sky-600 text-white'
                    : 'bg-white text-sky-800 border border-sky-200 hover:bg-sky-50'
                }`}
              >
                📅 Expiring in 30 Days
              </button>
              <button
                onClick={() => setRenewalsFilter('grace')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  renewalsFilter === 'grace'
                    ? 'bg-orange-600 text-white'
                    : 'bg-white text-orange-800 border border-orange-200 hover:bg-orange-50'
                }`}
              >
                ⏳ In Grace Period ({metrics.inGracePeriodCount})
              </button>
              <button
                onClick={() => setRenewalsFilter('expired')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  renewalsFilter === 'expired'
                    ? 'bg-rose-600 text-white'
                    : 'bg-white text-rose-800 border border-rose-200 hover:bg-rose-50'
                }`}
              >
                🔒 Expired / Access Locked
              </button>
            </div>
          </div>

          {/* Subscription Renewals Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Member Name & ID</th>
                  <th className="py-3 px-4">Current Plan</th>
                  <th className="py-3 px-4">Membership Expiry</th>
                  <th className="py-3 px-4">Countdown / Days Left</th>
                  <th className="py-3 px-4 text-center">Subscription Status</th>
                  <th className="py-3 px-4 text-center">Auto-Renew Mandate</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {subscriptionRenewals.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-800 font-black flex items-center justify-center text-xs">
                          {sub.fullName?.charAt(0) || 'M'}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{sub.fullName}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{sub.id} · {sub.phone}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{sub.membershipType}</div>
                      <div className="text-[10px] text-slate-400">Regular Training Pass</div>
                    </td>

                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {sub.endDate || 'No Expiry Set'}
                    </td>

                    <td className="py-3 px-4">
                      {sub.diffDays < 0 ? (
                        <span className="text-rose-600 font-black">Expired {Math.abs(sub.diffDays)} days ago</span>
                      ) : sub.diffDays === 0 ? (
                        <span className="text-amber-600 font-black">Expires Today</span>
                      ) : (
                        <span className="text-slate-600 font-semibold">{sub.diffDays} days remaining</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <SubscriptionRenewalIndicator
                        endDate={sub.endDate}
                        autoRenew={sub.autoRenew}
                        gracePeriodDays={rulesConfig.gracePeriodDays}
                      />
                    </td>

                    <td className="py-3 px-4 text-center">
                      <MandateStatusIndicator
                        mandateType={sub.mandateType}
                        active={sub.autoRenew}
                      />
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleOpenRenewalModal(sub)}
                          className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white font-black text-[11px] rounded-lg transition-all shadow-xs cursor-pointer"
                        >
                          ⚡ Renew Plan
                        </button>
                        <button
                          onClick={() => handleExtendGracePeriod(sub.id, 7)}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] rounded-lg transition-all cursor-pointer"
                          title="Grant 7 days grace period without suspension"
                        >
                          +7d Grace
                        </button>
                        <button
                          onClick={() => handleOpenReminderModal(sub)}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] rounded-lg transition-all cursor-pointer"
                          title="Send Renewal WhatsApp Notice"
                        >
                          💬
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {subscriptionRenewals.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                      No subscriptions found in this category
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: MEMBER PAYMENTS AUDIT LEDGER                      */}
      {/* ======================================================== */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          {/* Sub-Filters */}
          <div className="p-4 md:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 mr-2 uppercase tracking-wider">Payment Mode:</span>
              <button
                onClick={() => setPaymentsFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  paymentsFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                All Modes ({completedPayments.length})
              </button>
              <button
                onClick={() => setPaymentsFilter('upi')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  paymentsFilter === 'upi'
                    ? 'bg-lime-500 text-slate-950 font-black'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                ⚡ UPI / Instant QR
              </button>
              <button
                onClick={() => setPaymentsFilter('autodebit')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  paymentsFilter === 'autodebit'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white text-purple-800 border border-purple-200 hover:bg-purple-50'
                }`}
              >
                🟣 Auto-Debit (e-NACH Mandate)
              </button>
              <button
                onClick={() => setPaymentsFilter('card')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  paymentsFilter === 'card'
                    ? 'bg-sky-600 text-white'
                    : 'bg-white text-sky-800 border border-sky-200 hover:bg-sky-50'
                }`}
              >
                💳 Credit / Debit Card
              </button>
              <button
                onClick={() => setPaymentsFilter('cash')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  paymentsFilter === 'cash'
                    ? 'bg-amber-600 text-white'
                    : 'bg-white text-amber-800 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                💵 Cash / Counter
              </button>
            </div>

            <div className="text-xs font-bold text-slate-500">
              Total Realized: <strong className="text-slate-900 font-black text-sm">₹{completedPayments.reduce((s, i) => s + (i.paidAmount || 0), 0).toLocaleString()}</strong>
            </div>
          </div>

          {/* Payments Ledger Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Transaction / Date</th>
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-4">Invoice Reference</th>
                  <th className="py-3 px-4">Membership Item</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4 text-right">Amount Settled</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Day Book Voucher</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {completedPayments.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono">
                      <div className="font-bold text-slate-900">{pay.transactionId || `TXN-${pay.id}`}</div>
                      <div className="text-[10px] text-slate-400 font-sans">{pay.date}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{pay.memberName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{pay.memberId}</div>
                    </td>

                    <td className="py-3 px-4 font-mono font-semibold text-slate-700">
                      {pay.id}
                    </td>

                    <td className="py-3 px-4 font-medium text-slate-600">
                      {pay.items?.[0] || 'Gym Access Fee'}
                    </td>

                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                        {pay.paymentMode?.includes('Auto') ? '⚡' : pay.paymentMode?.includes('UPI') ? '📱' : pay.paymentMode?.includes('Card') ? '💳' : '💵'}
                        <span>{pay.paymentMode || 'Direct Transfer'}</span>
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right font-black text-emerald-700 text-sm">
                      ₹{pay.paidAmount?.toLocaleString()}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800">
                        ✓ Settled
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                        🔗 General Ledger Synced
                      </span>
                    </td>
                  </tr>
                ))}

                {completedPayments.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                      No payments found matching criteria
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 5: AUTOMATION RULES & ENGINE CONFIG                  */}
      {/* ======================================================== */}
      {activeTab === 'rules' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-xs space-y-6">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">
                Automated Recurring Billing Engine Settings
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Configure auto-debit triggers, mandate retry rules, biometric turnstile locking, and notification intervals.
              </p>
            </div>

            <div className="space-y-5 divide-y divide-slate-100">
              {/* Toggle 1: Auto-Debit Engine */}
              <div className="pt-4 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-slate-900">Zero-Touch Automated Debit</h4>
                  <p className="text-xs text-slate-500">Automatically trigger e-NACH / UPI Autopay on the invoice due date</p>
                </div>
                <input
                  type="checkbox"
                  checked={rulesConfig.autoDebitEnabled}
                  onChange={(e) => setRulesConfig({ ...rulesConfig, autoDebitEnabled: e.target.checked })}
                  className="w-5 h-5 accent-lime-500 rounded cursor-pointer"
                />
              </div>

              {/* Grace Period */}
              <div className="pt-4 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-slate-900">Renewal Grace Period (Days)</h4>
                  <p className="text-xs text-slate-500">Number of days a member maintains facility access after plan expiry</p>
                </div>
                <select
                  value={rulesConfig.gracePeriodDays}
                  onChange={(e) => setRulesConfig({ ...rulesConfig, gracePeriodDays: Number(e.target.value) })}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                >
                  <option value={3}>3 Days</option>
                  <option value={5}>5 Days (Recommended)</option>
                  <option value={7}>7 Days</option>
                  <option value={14}>14 Days</option>
                </select>
              </div>

              {/* Turnstile / Biometric Lock */}
              <div className="pt-4 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-slate-900">Biometric / QR Turnstile Auto-Lock</h4>
                  <p className="text-xs text-slate-500">Automatically deactivate QR access when grace period lapses without renewal</p>
                </div>
                <input
                  type="checkbox"
                  checked={rulesConfig.lockAccessOnGraceExpiry}
                  onChange={(e) => setRulesConfig({ ...rulesConfig, lockAccessOnGraceExpiry: e.target.checked })}
                  className="w-5 h-5 accent-lime-500 rounded cursor-pointer"
                />
              </div>

              {/* Auto Retry */}
              <div className="pt-4 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-slate-900">Failed Debit Auto-Retry Cadence</h4>
                  <p className="text-xs text-slate-500">Retry charging the member’s primary mandate if initial cycle fails</p>
                </div>
                <select
                  value={rulesConfig.autoRetryHours}
                  onChange={(e) => setRulesConfig({ ...rulesConfig, autoRetryHours: Number(e.target.value) })}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                >
                  <option value={24}>After 24 Hours</option>
                  <option value={48}>After 48 Hours</option>
                  <option value={72}>After 72 Hours</option>
                </select>
              </div>

              {/* Automated WhatsApp Reminder */}
              <div className="pt-4 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-slate-900">Automated WhatsApp Reminders</h4>
                  <p className="text-xs text-slate-500">Send personalized payment link and invoice notice prior to renewal</p>
                </div>
                <select
                  value={rulesConfig.sendWhatsAppPriorDays}
                  onChange={(e) => setRulesConfig({ ...rulesConfig, sendWhatsAppPriorDays: Number(e.target.value) })}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                >
                  <option value={2}>2 Days Before Expiry</option>
                  <option value={3}>3 Days Before Expiry</option>
                  <option value={7}>7 Days Before Expiry</option>
                </select>
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={() => {
                  setReminderNotice({
                    title: 'Automation Rules Saved',
                    message: 'Your automated billing engine parameters are updated and active for the next cycle.'
                  });
                  setTimeout(() => setReminderNotice(null), 4000);
                }}
                className="px-6 py-2.5 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md shadow-lime-500/25 transition-all cursor-pointer"
              >
                Save Engine Rules
              </button>
            </div>
          </div>

          {/* Engine Status & Health Card */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 border border-slate-800 shadow-md space-y-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2 text-lime-400 text-xs font-black uppercase tracking-wider mb-2">
                <span className="w-2 h-2 rounded-full bg-lime-400 animate-ping"></span>
                <span>Engine Health: Operational</span>
              </div>
              <h4 className="text-xl font-black tracking-tight text-white">
                Mandate Network Status
              </h4>
              <p className="text-xs text-slate-300 mt-1">
                Connected to National Payments Corporation of India (NPCI) e-Mandate and UPI 2.0 Recurring Gateway.
              </p>

              <div className="mt-6 space-y-3">
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 flex justify-between items-center text-xs">
                  <span className="text-slate-400">Gateway Provider</span>
                  <span className="font-bold text-lime-400">HDFC Bank Direct / NPCI</span>
                </div>
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 flex justify-between items-center text-xs">
                  <span className="text-slate-400">Auto-Debit Success Rate</span>
                  <span className="font-bold text-emerald-400">98.4%</span>
                </div>
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 flex justify-between items-center text-xs">
                  <span className="text-slate-400">Active Mandate Wallets</span>
                  <span className="font-bold text-white">{members.length} Ready</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <button
                onClick={handleExecuteBatchCycle}
                disabled={isBatchRunning}
                className="w-full py-3 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-lime-500/25 active:scale-95 cursor-pointer text-center"
              >
                Run Batch Auto-Debit Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 1: SINGLE INVOICE PAYMENT COLLECTION               */}
      {/* ======================================================== */}
      {paymentModalOpen && selectedInvoice && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-lime-700 bg-lime-100 px-2 py-0.5 rounded-full">
                  Automated Gateway Collection
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">Collect Member Payment</h3>
                <p className="text-xs text-slate-500 font-medium">Invoice: {selectedInvoice.id}</p>
              </div>
              <button
                onClick={() => setPaymentModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {paymentSuccessReceipt ? (
              <div className="space-y-4 py-2">
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-500 text-slate-950 font-black text-2xl flex items-center justify-center mx-auto">
                    ✓
                  </div>
                  <h4 className="text-base font-black text-emerald-950">Payment Settled Successfully!</h4>
                  <p className="text-xs text-emerald-800 font-medium">
                    Collected ₹{paymentSuccessReceipt.amount?.toLocaleString()} from {paymentSuccessReceipt.memberName}.
                  </p>
                  <p className="text-[11px] font-mono text-emerald-700">TXN: {paymentSuccessReceipt.txnId}</p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setPaymentModalOpen(false)}
                    className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase rounded-xl transition-all"
                  >
                    Done
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-2.5 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs uppercase rounded-xl transition-all shadow-md shadow-lime-500/25"
                  >
                    🖨️ Print Receipt
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmSinglePayment} className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Member:</span>
                    <span className="font-bold text-slate-900">{selectedInvoice.memberName}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Plan / Item:</span>
                    <span className="font-medium text-slate-800">{selectedInvoice.items?.[0] || 'Gym Membership'}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Outstanding Due:</span>
                    <span className="font-black text-rose-600 text-sm">₹{selectedInvoice.dueAmount?.toLocaleString()}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                    Amount to Collect (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={selectedInvoice.dueAmount || selectedInvoice.amount}
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                    Payment Gateway Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'UPI Autopay', label: '⚡ UPI Autopay / QR' },
                      { id: 'e-NACH Mandate', label: '🟣 e-NACH Bank Mandate' },
                      { id: 'Credit/Debit Card', label: '💳 Card Gateway' },
                      { id: 'Cash in Hand', label: '💵 Counter Cash' }
                    ].map((m) => (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => setPaymentMode(m.id)}
                        className={`p-3 rounded-xl border text-xs font-bold text-left transition-all ${
                          paymentMode === m.id
                            ? 'bg-lime-50 border-lime-500 text-lime-950 font-black ring-1 ring-lime-500'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentModalOpen(false)}
                    className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessingSinglePay}
                    className="flex-1 py-2.5 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-lime-500/25 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isProcessingSinglePay ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                        <span>Processing...</span>
                      </>
                    ) : (
                      <span>Confirm & Collect ₹{Number(paymentAmount)?.toLocaleString()}</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: SUBSCRIPTION RENEWAL FLOW                       */}
      {/* ======================================================== */}
      {renewalModalOpen && targetMemberForRenewal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full">
                  Subscription Extension
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">Renew Member Subscription</h3>
                <p className="text-xs text-slate-500 font-medium">Member: {targetMemberForRenewal.fullName} ({targetMemberForRenewal.id})</p>
              </div>
              <button
                onClick={() => setRenewalModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmRenewal} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Select Renewal Plan / Duration
                </label>
                <select
                  value={renewalPackageId}
                  onChange={(e) => setRenewalPackageId(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {packages.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} — ₹{pkg.price?.toLocaleString()} ({pkg.duration} Days)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Promotional Discount (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={renewalDiscount}
                  onChange={(e) => setRenewalDiscount(e.target.value)}
                  placeholder="0"
                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>

              <div className="p-4 bg-sky-50/60 rounded-2xl border border-sky-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-black text-sky-950">Auto-Debit Renewal Mandate</p>
                  <p className="text-[11px] text-sky-800">Immediately settle via linked UPI Autopay / e-NACH</p>
                </div>
                <input
                  type="checkbox"
                  checked={renewalAutoDebitMandate}
                  onChange={(e) => setRenewalAutoDebitMandate(e.target.checked)}
                  className="w-5 h-5 accent-sky-600 rounded cursor-pointer"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Net Renewal Payable:</span>
                <span className="font-black text-slate-900 text-base">
                  ₹{Math.max(0, ((packages.find(p => p.id === renewalPackageId)?.price || 5500) - Number(renewalDiscount))).toLocaleString()}
                </span>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setRenewalModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-sky-600/25 cursor-pointer"
                >
                  Confirm Subscription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: BATCH AUTOMATION EXECUTION REPORT               */}
      {/* ======================================================== */}
      {batchModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-lime-700 bg-lime-100 px-2 py-0.5 rounded-full">
                  Batch Execution Audit Log
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">Automated Billing Engine Run</h3>
              </div>
              <button
                onClick={() => setBatchModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {isBatchRunning ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 border-4 border-lime-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <div>
                  <h4 className="text-base font-black text-slate-900">Sweeping Due Invoices...</h4>
                  <p className="text-xs text-slate-500">Contacting NPCI mandate gateway & settling accounts</p>
                </div>
              </div>
            ) : batchResult ? (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-950 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-xs">
                      ✓
                    </span>
                    <span className="font-black text-sm">Batch Cycle Completed Without Errors</span>
                  </div>
                  <p className="text-xs text-emerald-800">
                    Settled at {batchResult.timestamp} on {batchResult.date} via {batchResult.mandateProvider}.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Invoices Settled</p>
                    <p className="text-xl font-black text-slate-900">{batchResult.processedCount} Accounts</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Total Revenue Realized</p>
                    <p className="text-xl font-black text-emerald-700">₹{batchResult.totalAmountCollected?.toLocaleString()}</p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Auto-Debits Succeeded:</span>
                    <span className="font-bold text-emerald-700">{batchResult.successCount} / {batchResult.processedCount} (100%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">General Ledger Sync:</span>
                    <span className="font-bold text-slate-900">Vouchers Generated</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">WhatsApp Receipts:</span>
                    <span className="font-bold text-slate-900">{batchResult.remindersDispatched} Dispatched</span>
                  </div>
                </div>

                <button
                  onClick={() => setBatchModalOpen(false)}
                  className="w-full py-2.5 bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-lime-500/25 cursor-pointer"
                >
                  Close & View Ledger
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: WHATSAPP / SMS REMINDER PREVIEW                 */}
      {/* ======================================================== */}
      {reminderModalOpen && reminderTarget && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  WhatsApp & SMS Gateway
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-1">Send Automated Notice</h3>
                <p className="text-xs text-slate-500 font-medium">To: {reminderTarget.memberName || reminderTarget.fullName} ({reminderTarget.memberPhone || reminderTarget.phone})</p>
              </div>
              <button
                onClick={() => setReminderModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl font-mono text-xs text-emerald-950 space-y-2 whitespace-pre-line leading-relaxed">
              {`Dear ${reminderTarget.memberName || reminderTarget.fullName},

This is an automated reminder from Gym360 Fitness.
${reminderTarget.dueAmount ? `Your invoice ${reminderTarget.id} for ₹${reminderTarget.dueAmount?.toLocaleString()} is due for settlement.` : `Your membership (${reminderTarget.membershipType}) is scheduled for renewal on ${reminderTarget.endDate}.`}

Click here to pay or verify your mandate:
https://gym360.fitness/pay/${reminderTarget.id || reminderTarget.memberId}

Thank you for training with us!`}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setReminderModalOpen(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDispatchReminder}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-emerald-600/25 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>💬 Send WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AutomatedBilling;
