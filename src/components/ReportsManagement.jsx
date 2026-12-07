import React, { useState, useEffect, useMemo } from 'react';
import DateRangeFilter from './DateRangeFilter';
import { exportToCSV, exportToPDF } from '../utils/exportUtils';

const sampleMemberOutstanding = [
  { id: 'MEM-1002', name: 'Elena Rostova', phone: '+91 98765 43211', plan: 'CrossFit Quarterly', dueAmount: 18500, dueDate: '2026-09-15', daysOverdue: 11 },
  { id: 'MEM-1004', name: 'Aisha Patel', phone: '+91 98765 43213', plan: 'Annual VIP All-Access', dueAmount: 42000, dueDate: '2026-09-10', daysOverdue: 16 },
  { id: 'MEM-1007', name: 'Vikram Mehta', phone: '+91 98765 43216', plan: 'Quarterly Bodybuilding', dueAmount: 24500, dueDate: '2026-09-20', daysOverdue: 6 },
  { id: 'MEM-1009', name: 'Rahul Sen', phone: '+91 98765 43218', plan: 'Personal Training (24 Sessions)', dueAmount: 35000, dueDate: '2026-09-05', daysOverdue: 21 },
  { id: 'MEM-1012', name: 'Ananya Roy', phone: '+91 98765 43221', plan: 'Semi-Annual Fitness', dueAmount: 25000, dueDate: '2026-09-18', daysOverdue: 8 }
];

const sampleSupplierOutstanding = [
  { id: 'SUP-101', name: 'Optimum Nutrition Distributors', contact: '+91 98111 22334', invoiceNo: 'INV-ON-9921', totalBill: 85000, paidAmount: 50000, balanceDue: 35000, dueDate: '2026-10-05' },
  { id: 'SUP-102', name: 'Eleiko Gym & Strength Equipment', contact: '+91 98222 33445', invoiceNo: 'INV-EL-4412', totalBill: 120000, paidAmount: 102500, balanceDue: 17500, dueDate: '2026-09-30' },
  { id: 'SUP-103', name: 'MuscleBlaze India Official', contact: '+91 98333 44556', invoiceNo: 'INV-MB-8831', totalBill: 45000, paidAmount: 35000, balanceDue: 10000, dueDate: '2026-10-12' }
];

const sampleStockItems = [
  { name: 'Optimum Nutrition Gold Standard Whey 5lb', cat: 'Proteins', stock: 18, cost: 5800, price: 7200 },
  { name: 'Creatine Monohydrate 250g (Creapure)', cat: 'Performance', stock: 32, cost: 850, price: 1350 },
  { name: 'BCAA 2:1:1 Watermelon Blast 400g', cat: 'Recovery', stock: 14, cost: 1200, price: 1850 },
  { name: 'Gym360 Heavy Duty Wrist Wraps', cat: 'Gear', stock: 4, cost: 400, price: 800 },
  { name: 'L-Carnitine 3000 Liquid Shot', cat: 'Fat Loss', stock: 24, cost: 1400, price: 2100 }
];

const sampleCheckinLogs = [
  { id: 'ATT-901', memberId: 'MEM-1001', name: 'Marcus Vance', timeIn: '06:15 AM', timeOut: '07:45 AM', duration: '90 mins', status: 'Checked Out', method: 'Personal QR Turnstile Pass' },
  { id: 'ATT-902', memberId: 'MEM-1003', name: 'David Kim', timeIn: '06:30 AM', timeOut: '08:00 AM', duration: '90 mins', status: 'Checked Out', method: 'Biometric Access' },
  { id: 'ATT-903', memberId: 'MEM-1005', name: 'Kavita Menon', timeIn: '07:10 AM', timeOut: '08:20 AM', duration: '70 mins', status: 'Checked Out', method: 'Personal QR Turnstile Pass' },
  { id: 'ATT-904', memberId: 'MEM-1008', name: 'Zack Snyder', timeIn: '08:00 AM', timeOut: '--', duration: 'Active Floor', status: 'Checked In', method: 'Personal QR Turnstile Pass' },
  { id: 'ATT-905', memberId: 'MEM-1010', name: 'Deepak Verma', timeIn: '08:15 AM', timeOut: '--', duration: 'Active Floor', status: 'Checked In', method: 'RFID Card' }
];

const sampleCompetitions = [
  { id: 'COMP-101', title: 'South India Powerlifting Open', date: '2026-10-15', participants: 42, prizePool: 150000, status: 'Registration Open' },
  { id: 'COMP-102', title: 'Metro CrossFit Throwdown', date: '2026-11-05', participants: 28, prizePool: 80000, status: 'Upcoming' },
  { id: 'COMP-103', title: 'Gym360 Bench Press Championship', date: '2026-09-02', participants: 55, prizePool: 50000, status: 'Completed' }
];

const ReportsManagement = ({
  initialSubReport = 'member-reports',
  members = [],
  attendance = [],
  invoices = []
}) => {
  const [reportType, setReportType] = useState(initialSubReport);

  // Global Date Range Filter States
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (initialSubReport) {
      setReportType(initialSubReport);
    }
  }, [initialSubReport]);

  const handleDateChange = (start, end) => {
    setStartDate(start);
    setEndDate(end);
  };

  const totalMemberDue = 145000;
  const totalSupplierDue = 62500;

  // Combine attendance logs
  const allCheckinLogs = useMemo(() => {
    const dynamicCheckins = (attendance || []).map((att) => ({
      id: att.id,
      memberId: att.memberId,
      name: att.memberName || 'Member',
      timeIn: att.checkInTime || att.time || '06:00 AM',
      timeOut: att.checkOutTime || '--',
      duration: att.checkOutTime ? 'Completed' : 'Active Floor',
      status: att.checkOutTime ? 'Checked Out' : 'Checked In',
      method: att.method || 'Personal QR Turnstile Pass'
    }));
    return [...dynamicCheckins, ...sampleCheckinLogs];
  }, [attendance]);

  // Export Handlers
  const handleExportCSV = () => {
    const periodTag = startDate ? `${startDate}_to_${endDate || 'today'}` : 'all_time';

    if (reportType === 'member-reports') {
      exportToCSV(
        `gym360-member-reports-${periodTag}.csv`,
        ['Member ID', 'Full Name', 'Plan Type', 'Start Date', 'Valid Until', 'Payment Status'],
        members.map((m) => [m.id, m.fullName, m.membershipType, m.startDate, m.endDate, m.paymentStatus])
      );
    } else if (reportType === 'stock-reports') {
      exportToCSV(
        `gym360-stock-reports-${periodTag}.csv`,
        ['Product Name', 'Category', 'Current Stock', 'Unit Cost (₹)', 'Retail Price (₹)', 'Stock Valuation (₹)'],
        sampleStockItems.map((p) => [p.name, p.cat, p.stock, p.cost, p.price, p.stock * p.cost])
      );
    } else if (reportType === 'member-outstanding') {
      exportToCSV(
        `gym360-member-outstanding-${periodTag}.csv`,
        ['Member ID', 'Name', 'Phone', 'Plan', 'Due Date', 'Days Overdue', 'Outstanding Amount (₹)'],
        sampleMemberOutstanding.map((m) => [m.id, m.name, m.phone, m.plan, m.dueDate, m.daysOverdue, m.dueAmount])
      );
    } else if (reportType === 'supplier-outstanding') {
      exportToCSV(
        `gym360-supplier-outstanding-${periodTag}.csv`,
        ['Supplier ID', 'Supplier Name', 'Contact', 'Invoice No', 'Total Bill (₹)', 'Paid (₹)', 'Balance Due (₹)', 'Due Date'],
        sampleSupplierOutstanding.map((s) => [s.id, s.name, s.contact, s.invoiceNo, s.totalBill, s.paidAmount, s.balanceDue, s.dueDate])
      );
    } else if (reportType === 'checkin-checkout-reports') {
      exportToCSV(
        `gym360-checkin-activity-log-${periodTag}.csv`,
        ['Log ID', 'Member ID', 'Member Name', 'Access Method', 'Time In', 'Time Out', 'Duration', 'Status'],
        allCheckinLogs.map((c) => [c.id, c.memberId, c.name, c.method, c.timeIn, c.timeOut, c.duration, c.status])
      );
    } else if (reportType === 'competitions-reports') {
      exportToCSV(
        `gym360-competitions-reports-${periodTag}.csv`,
        ['Competition ID', 'Title', 'Event Date', 'Registered Athletes', 'Prize Pool (₹)', 'Status'],
        sampleCompetitions.map((c) => [c.id, c.title, c.date, c.participants, c.prizePool, c.status])
      );
    } else {
      exportToCSV(
        `gym360-operational-audit.csv`,
        ['Metric Category', 'Measured Value'],
        [
          ['Total Active Members', members.length || 1240],
          ['Member Outstanding Dues', `₹${totalMemberDue}`],
          ['Supplier Outstanding Dues', `₹${totalSupplierDue}`],
          ['Today Facility Check-ins', allCheckinLogs.length]
        ]
      );
    }
  };

  const handleExportPDF = () => {
    const meta = {
      'Date Range Filter': startDate ? `${startDate} to ${endDate || 'Today'}` : 'Comprehensive Period',
      'Generated Date': new Date().toLocaleString()
    };

    if (reportType === 'member-reports') {
      exportToPDF(
        'Gym360 - Member Enrollment & Audit Report',
        ['Member ID', 'Full Name', 'Membership Plan', 'Start Date', 'Expiry Date', 'Status'],
        members.slice(0, 20).map((m) => [m.id, m.fullName, m.membershipType, m.startDate, m.endDate, m.paymentStatus]),
        { ...meta, 'Total Members Audited': members.length || 1240 }
      );
    } else if (reportType === 'stock-reports') {
      exportToPDF(
        'Gym360 - Inventory Stock & Asset Valuation Report',
        ['Product Name', 'Category', 'Stock Units', 'Unit Cost (₹)', 'Retail Price (₹)', 'Total Valuation (₹)'],
        sampleStockItems.map((p) => [p.name, p.cat, `${p.stock} units`, `₹${p.cost.toLocaleString()}`, `₹${p.price.toLocaleString()}`, `₹${(p.stock * p.cost).toLocaleString()}`]),
        { ...meta, 'Total SKU Count': sampleStockItems.length }
      );
    } else if (reportType === 'member-outstanding') {
      exportToPDF(
        'Gym360 - Member Outstanding Receivables Ledger',
        ['Member ID', 'Member Name', 'Plan', 'Due Date', 'Aging', 'Amount Due (₹)'],
        sampleMemberOutstanding.map((m) => [m.id, m.name, m.plan, m.dueDate, `${m.daysOverdue} Days`, `₹${m.dueAmount.toLocaleString()}`]),
        { ...meta, 'Total Receivables Pending': `₹${totalMemberDue.toLocaleString()}` }
      );
    } else if (reportType === 'supplier-outstanding') {
      exportToPDF(
        'Gym360 - Vendor & Supplier Outstanding Payables',
        ['Supplier Name', 'Invoice Ref', 'Bill Amount', 'Settled Amount', 'Balance Due (₹)', 'Due Date'],
        sampleSupplierOutstanding.map((s) => [s.name, s.invoiceNo, `₹${s.totalBill.toLocaleString()}`, `₹${s.paidAmount.toLocaleString()}`, `₹${s.balanceDue.toLocaleString()}`, s.dueDate]),
        { ...meta, 'Total Vendor Payables': `₹${totalSupplierDue.toLocaleString()}` }
      );
    } else if (reportType === 'checkin-checkout-reports') {
      exportToPDF(
        'Gym360 - Facility Check-in & Member Activity Logs',
        ['Log ID', 'Member Name', 'Access Method', 'Time In', 'Time Out', 'Status'],
        allCheckinLogs.map((c) => [c.id, `${c.name} (${c.memberId || ''})`, c.method, c.timeIn, c.timeOut, c.status]),
        { ...meta, 'Total Logged Entries': allCheckinLogs.length }
      );
    } else if (reportType === 'competitions-reports') {
      exportToPDF(
        'Gym360 - Athletic Competitions & Tournaments Summary',
        ['Tournament Title', 'Date', 'Registered Athletes', 'Prize Pool (₹)', 'Status'],
        sampleCompetitions.map((c) => [c.title, c.date, c.participants, `₹${c.prizePool.toLocaleString()}`, c.status]),
        { ...meta, 'Total Events': sampleCompetitions.length }
      );
    } else {
      window.print();
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-lime-600 font-black text-xl">📈</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Executive & Operational Reports
            </h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Real-time audit statements, outstanding payables/receivables ledgers, and check-in throughput.
          </p>
        </div>

        <div className="flex items-center space-x-2 no-print">
          <button
            onClick={handleExportPDF}
            className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 flex items-center space-x-2 active:scale-95 cursor-pointer"
          >
            <span>📄 Export PDF</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="bg-slate-900 text-white px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-slate-800 transition-all shadow-xs active:scale-95 cursor-pointer"
          >
            <span>📊 Export CSV</span>
          </button>
        </div>
      </header>

      {/* Global Date Range Filter Bar with Quick Presets */}
      <DateRangeFilter
        startDate={startDate}
        endDate={endDate}
        onDateChange={handleDateChange}
        onExportCSV={handleExportCSV}
        onExportPDF={handleExportPDF}
        exportLabel={reportType.replace(/-/g, ' ').toUpperCase()}
      />

      {/* Report Content Container */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 md:p-8 shadow-xs space-y-6">
        {/* Verification Watermark Header */}
        <div className="border-b border-slate-100 pb-4 flex justify-between items-end">
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase">
              Gym360 Operations & Financial Audit
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Report: <span className="font-bold text-slate-800">{reportType.toUpperCase()}</span> · Generated: {new Date().toLocaleString()}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-lime-800 bg-lime-100 px-3 py-1 rounded-full border border-lime-200">
              Verified Executive Statement ✓
            </span>
          </div>
        </div>

        {/* 1. MEMBER REPORTS */}
        {reportType === 'member-reports' && (
          <div className="space-y-4">
            {/* Auto360-Style Distinct Soft-Colored Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div className="p-5 bg-blue-50 border border-blue-200 text-blue-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Total Enrolled</span>
                <span className="text-2xl font-black text-blue-900 block mt-1">1,240 Members</span>
                <span className="text-[11px] text-blue-600 block mt-0.5">All Branches</span>
              </div>
              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Active Members</span>
                <span className="text-2xl font-black text-emerald-900 block mt-1">890 Active</span>
                <span className="text-[11px] text-emerald-600 block mt-0.5">Valid Passes</span>
              </div>
              <div className="p-5 bg-amber-50 border border-amber-200 text-amber-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Expiring (7 Days)</span>
                <span className="text-2xl font-black text-amber-900 block mt-1">42 Members</span>
                <span className="text-[11px] text-amber-700 block mt-0.5">Renewal Priority</span>
              </div>
              <div className="p-5 bg-purple-50 border border-purple-200 text-purple-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Annual Retention</span>
                <span className="text-2xl font-black text-purple-900 block mt-1">94.8%</span>
                <span className="text-[11px] text-purple-600 block mt-0.5">High Loyalty Index</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/50">
                    <th className="px-4 py-3">Member ID</th>
                    <th className="px-4 py-3">Full Name</th>
                    <th className="px-4 py-3">Plan Type</th>
                    <th className="px-4 py-3">Start Date</th>
                    <th className="px-4 py-3">Valid Until</th>
                    <th className="px-4 py-3 text-right">Fee Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {members.slice(0, 10).map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-mono font-bold text-slate-700">{m.id}</td>
                      <td className="px-4 py-3 font-black text-slate-900">{m.fullName}</td>
                      <td className="px-4 py-3 text-slate-700 font-medium">{m.membershipType}</td>
                      <td className="px-4 py-3 text-slate-500">{m.startDate}</td>
                      <td className="px-4 py-3 text-slate-500">{m.endDate}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          m.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {m.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. STOCK REPORTS */}
        {reportType === 'stock-reports' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-5 bg-blue-50 border border-blue-200 text-blue-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Total SKU Items</span>
                <span className="text-2xl font-black text-blue-900 block mt-1">28 Products</span>
              </div>
              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Stock Asset Value</span>
                <span className="text-2xl font-black text-emerald-900 block mt-1">₹3,45,000</span>
              </div>
              <div className="p-5 bg-rose-50 border border-rose-200 text-rose-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Low Stock Warnings</span>
                <span className="text-2xl font-black text-rose-900 block mt-1">3 Items Low</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/50">
                    <th className="px-4 py-3">Product Name</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Current Stock</th>
                    <th className="px-4 py-3">Unit Cost</th>
                    <th className="px-4 py-3">Retail Price</th>
                    <th className="px-4 py-3 text-right">Stock Valuation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {sampleStockItems.map((p, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-black text-slate-900">{p.name}</td>
                      <td className="px-4 py-3 text-slate-600">{p.cat}</td>
                      <td className="px-4 py-3 font-bold text-slate-800">
                        {p.stock} units {p.stock <= 5 && <span className="text-[10px] text-red-600 bg-red-50 px-1.5 py-0.5 rounded font-bold ml-1">LOW</span>}
                      </td>
                      <td className="px-4 py-3 font-mono">₹{p.cost.toLocaleString()}</td>
                      <td className="px-4 py-3 font-mono font-bold">₹{p.price.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-black text-slate-900">₹{(p.stock * p.cost).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. MEMBER OUTSTANDING (₹1,45,000) */}
        {reportType === 'member-outstanding' && (
          <div className="space-y-4">
            <div className="p-5 bg-amber-50 border border-amber-200 text-amber-700 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 shadow-xs">
              <div>
                <span className="text-xs font-black uppercase text-amber-800 block">Total Member Receivables Outstanding</span>
                <p className="text-xs text-amber-700">Pending renewal invoices and uncollected membership dues</p>
              </div>
              <span className="text-3xl font-black text-amber-950 font-mono">₹{totalMemberDue.toLocaleString()}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/50">
                    <th className="px-4 py-3">Member ID</th>
                    <th className="px-4 py-3">Member Name</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Enrolled Plan</th>
                    <th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3">Aging</th>
                    <th className="px-4 py-3 text-right">Outstanding Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {sampleMemberOutstanding.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-mono font-bold text-slate-700">{m.id}</td>
                      <td className="px-4 py-3 font-black text-slate-900">{m.name}</td>
                      <td className="px-4 py-3 text-slate-600">{m.phone}</td>
                      <td className="px-4 py-3 font-medium text-slate-700">{m.plan}</td>
                      <td className="px-4 py-3 text-slate-500">{m.dueDate}</td>
                      <td className="px-4 py-3 font-bold text-amber-700">{m.daysOverdue} Days</td>
                      <td className="px-4 py-3 text-right font-black text-red-600">₹{m.dueAmount.toLocaleString()}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-900 text-white font-black text-xs">
                    <td colSpan="6" className="px-4 py-3 uppercase">Total Outstanding Sum</td>
                    <td className="px-4 py-3 text-right font-mono text-lime-400">₹{totalMemberDue.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. SUPPLIER OUTSTANDING (₹62,500) */}
        {reportType === 'supplier-outstanding' && (
          <div className="space-y-4">
            <div className="p-5 bg-rose-50 border border-rose-200 text-rose-700 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 shadow-xs">
              <div>
                <span className="text-xs font-black uppercase text-rose-800 block">Total Supplier Payables Outstanding</span>
                <p className="text-xs text-rose-600">Vendor purchase bills pending settlement</p>
              </div>
              <span className="text-3xl font-black text-rose-950 font-mono">₹{totalSupplierDue.toLocaleString()}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/50">
                    <th className="px-4 py-3">Supplier ID</th>
                    <th className="px-4 py-3">Supplier Name</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Invoice Ref</th>
                    <th className="px-4 py-3">Total Bill</th>
                    <th className="px-4 py-3">Amount Paid</th>
                    <th className="px-4 py-3 text-right">Balance Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {sampleSupplierOutstanding.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-mono font-bold text-slate-700">{s.id}</td>
                      <td className="px-4 py-3 font-black text-slate-900">{s.name}</td>
                      <td className="px-4 py-3 text-slate-600">{s.contact}</td>
                      <td className="px-4 py-3 font-mono text-slate-500">{s.invoiceNo}</td>
                      <td className="px-4 py-3 font-mono">₹{s.totalBill.toLocaleString()}</td>
                      <td className="px-4 py-3 font-mono text-emerald-600">₹{s.paidAmount.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-black text-red-600">₹{s.balanceDue.toLocaleString()}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-900 text-white font-black text-xs">
                    <td colSpan="6" className="px-4 py-3 uppercase">Total Payable Liability</td>
                    <td className="px-4 py-3 text-right font-mono text-lime-400">₹{totalSupplierDue.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. COMPETITIONS REPORTS */}
        {reportType === 'competitions-reports' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-5 bg-purple-50 border border-purple-200 text-purple-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Competitions Organized</span>
                <span className="text-2xl font-black text-purple-900 block mt-1">3 Championships</span>
              </div>
              <div className="p-5 bg-blue-50 border border-blue-200 text-blue-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Total Athlete Registrations</span>
                <span className="text-2xl font-black text-blue-900 block mt-1">125 Competitors</span>
              </div>
              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Cumulative Prize Purse</span>
                <span className="text-2xl font-black text-emerald-900 block mt-1">₹2,80,000</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/50">
                    <th className="px-4 py-3">Event ID</th>
                    <th className="px-4 py-3">Tournament Name</th>
                    <th className="px-4 py-3">Event Date</th>
                    <th className="px-4 py-3">Competitors</th>
                    <th className="px-4 py-3">Prize Pool</th>
                    <th className="px-4 py-3 text-right">Event Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {sampleCompetitions.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-mono font-bold text-slate-700">{c.id}</td>
                      <td className="px-4 py-3 font-black text-slate-900">{c.title}</td>
                      <td className="px-4 py-3 text-slate-600">{c.date}</td>
                      <td className="px-4 py-3 font-bold text-slate-800">{c.participants} Registered</td>
                      <td className="px-4 py-3 font-mono font-black text-emerald-700">₹{c.prizePool.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-800">
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. CHECK-IN / CHECK-OUT ACTIVITY REPORTS */}
        {reportType === 'checkin-checkout-reports' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-5 bg-teal-50 border border-teal-200 text-teal-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Today's Recorded Check-Ins</span>
                <span className="text-2xl font-black text-teal-950 font-mono block mt-1">312 Athletes</span>
              </div>
              <div className="p-5 bg-sky-50 border border-sky-200 text-sky-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Completed Workouts (Exits)</span>
                <span className="text-2xl font-black text-sky-950 font-mono block mt-1">245 Athletes</span>
              </div>
              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Active on Gym Floor</span>
                <span className="text-2xl font-black text-emerald-950 font-mono block mt-1">67 Athletes</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-[11px] font-black uppercase tracking-wider bg-slate-50/50">
                    <th className="px-4 py-3">Log ID</th>
                    <th className="px-4 py-3">Member</th>
                    <th className="px-4 py-3">Access Method</th>
                    <th className="px-4 py-3">Time In</th>
                    <th className="px-4 py-3">Time Out</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3 text-right">Floor Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {allCheckinLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-mono font-bold text-slate-600">{log.id}</td>
                      <td className="px-4 py-3 font-black text-slate-900">
                        {log.name}
                        {log.memberId && <span className="text-[10px] text-slate-400 font-mono block">{log.memberId}</span>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
                          log.method?.includes('QR')
                            ? 'bg-lime-100 text-lime-900 border border-lime-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {log.method || 'Standard Entry'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-emerald-700 font-bold">{log.timeIn}</td>
                      <td className="px-4 py-3 font-mono text-slate-600">{log.timeOut}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{log.duration}</td>
                      <td className="px-4 py-3 text-right font-bold">
                        <span className={`text-[10px] px-2 py-0.5 rounded-md ${
                          log.status === 'Checked In' ? 'bg-lime-100 text-lime-900' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 7. EMPLOYEE REPORTS */}
        {reportType === 'employee-reports' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-5 bg-blue-50 border border-blue-200 text-blue-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Total Staff Strength</span>
                <span className="text-2xl font-black text-blue-900 block mt-1">14 Coaches & Staff</span>
              </div>
              <div className="p-5 bg-purple-50 border border-purple-200 text-purple-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Monthly Payroll Outlay</span>
                <span className="text-2xl font-black text-purple-900 block mt-1">₹4,20,000</span>
              </div>
              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Attendance Compliance</span>
                <span className="text-2xl font-black text-emerald-900 block mt-1">98.4%</span>
              </div>
            </div>
          </div>
        )}

        {/* 8. WORKOUT LOG REPORTS */}
        {reportType === 'workout-log-reports' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-5 bg-blue-50 border border-blue-200 text-blue-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Logged Training Sessions</span>
                <span className="text-2xl font-black text-blue-900 block mt-1">1,840 Sessions</span>
              </div>
              <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Total Volume Lifted</span>
                <span className="text-2xl font-black text-emerald-900 block mt-1">420,000 kg</span>
              </div>
              <div className="p-5 bg-amber-50 border border-amber-200 text-amber-700 rounded-3xl shadow-xs">
                <span className="font-black uppercase tracking-wider block text-[10px]">Personal Bests Broken</span>
                <span className="text-2xl font-black text-amber-900 block mt-1">142 PRs</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsManagement;
