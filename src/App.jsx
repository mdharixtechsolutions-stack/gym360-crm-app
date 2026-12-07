import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import MemberManagement from './components/MemberManagement';
import MemberDetailView from './components/MemberDetailView';
import MemberWorkoutLog from './components/MemberWorkoutLog';
import TrainerManagement from './components/TrainerManagement';
import PackageManagement from './components/PackageManagement';
import BillingManagement from './components/BillingManagement';
import QuickBilling from './components/QuickBilling';
import CompetitionsEntry from './components/CompetitionsEntry';
import InventoryManagement from './components/InventoryManagement';
import AttendanceManagement from './components/AttendanceManagement';
import SupplierManagement from './components/SupplierManagement';
import PurchaseManagement from './components/PurchaseManagement';
import ProductBilling from './components/ProductBilling';
import AccountManagement from './components/AccountManagement';
import ReportsManagement from './components/ReportsManagement';
import EmployeeManagement, { initialEmployees } from './components/EmployeeManagement';
import MemberFitnessDashboard from './components/MemberFitnessDashboard';
import TrainerDashboard from './components/TrainerDashboard';
import MemberBillingAndCheckIn from './components/MemberBillingAndCheckIn';
import AutomatedBilling from './components/AutomatedBilling';
import WorkoutRecommendationEngine from './components/WorkoutRecommendationEngine';
import SettingsManagement from './components/SettingsManagement';
import MemberProgress from './components/MemberProgress';
import LoginPage from './components/LoginPage';
import {
  initialMembers,
  initialTrainers,
  initialPackages,
  initialSuppliers,
  initialInventory,
  initialInvoices,
  initialProductSales,
  initialPurchases,
  initialAttendanceRecords,
  initialVouchersData,
  initialTrainingSchedules,
  initialWorkoutProgressLogs,
  initialMemberProgressRecords
} from './data/mockData';
import {
  memberService,
  trainerService,
  packageService,
  billingService,
  attendanceService,
  inventoryService,
  supplierService,
  purchaseService,
  productSaleService,
  accountService
} from './services/api';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  // Application Data States pre-populated with comprehensive realistic mock data
  const [employees, setEmployees] = useState(initialEmployees);
  const [currentUser, setCurrentUser] = useState(initialEmployees[0]);
  const [members, setMembers] = useState(initialMembers);
  const [trainers, setTrainers] = useState(initialTrainers);
  const [packages, setPackages] = useState(initialPackages);
  const [invoices, setInvoices] = useState(initialInvoices);
  const [inventory, setInventory] = useState(initialInventory);
  const [attendance, setAttendance] = useState(initialAttendanceRecords);
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [purchases, setPurchases] = useState(initialPurchases);
  const [productSales, setProductSales] = useState(initialProductSales);
  const [vouchers, setVouchers] = useState(initialVouchersData);
  const [progressLogs, setProgressLogs] = useState(initialMemberProgressRecords);

  // Fetch initial data from Express backend APIs
  useEffect(() => {
    const loadAllData = async () => {
      try {
        const [
          membersData,
          trainersData,
          packagesData,
          invoicesData,
          attendanceData,
          inventoryData,
          suppliersData,
          purchasesData,
          salesData,
          vouchersData
        ] = await Promise.all([
          memberService.getAll(),
          trainerService.getAll(),
          packageService.getAll(),
          billingService.getAll(),
          attendanceService.getAll(),
          inventoryService.getAll(),
          supplierService.getAll(),
          purchaseService.getAll(),
          productSaleService.getAll(),
          accountService.getVouchers()
        ]);

        if (membersData?.length) setMembers(membersData);
        if (trainersData?.length) setTrainers(trainersData);
        if (packagesData?.length) setPackages(packagesData);
        if (invoicesData?.length) setInvoices(invoicesData);
        if (attendanceData?.length) setAttendance(attendanceData);
        if (inventoryData?.length) setInventory(inventoryData);
        if (suppliersData?.length) setSuppliers(suppliersData);
        if (purchasesData?.length) setPurchases(purchasesData);
        if (salesData?.length) setProductSales(salesData);
        if (vouchersData?.length) setVouchers(vouchersData);
      } catch (err) {
        console.warn('Backend API sync notice:', err);
      }
    };

    loadAllData();
  }, []);

  // 1. Members Management
  const handleAddMember = async (item) => {
    setMembers((prev) => [item, ...prev]);
    try {
      await memberService.create(item);
    } catch (e) {}
  };

  const handleUpdateMember = async (item) => {
    setMembers((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    if (selectedMember?.id === item.id) setSelectedMember(item);
    try {
      await memberService.update(item.id, item);
    } catch (e) {}
  };

  const handleDeleteMember = async (id) => {
    setMembers((prev) => prev.filter((i) => i.id !== id));
    try {
      await memberService.delete(id);
    } catch (e) {}
  };

  // 1b. Member Progress & Measurements Logs
  const handleAddProgressLog = (item) => {
    setProgressLogs((prev) => [item, ...prev]);
  };

  const handleUpdateProgressLog = (item) => {
    setProgressLogs((prev) => prev.map((l) => (l.id === item.id ? item : l)));
  };

  const handleDeleteProgressLog = (id) => {
    setProgressLogs((prev) => prev.filter((l) => l.id !== id));
  };

  // 2. Trainers Management
  const handleAddTrainer = async (item) => {
    setTrainers((prev) => [item, ...prev]);
    try {
      await trainerService.create(item);
    } catch (e) {}
  };

  const handleUpdateTrainer = async (item) => {
    setTrainers((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    try {
      await trainerService.update(item.id, item);
    } catch (e) {}
  };

  const handleDeleteTrainer = async (id) => {
    setTrainers((prev) => prev.filter((i) => i.id !== id));
    try {
      await trainerService.delete(id);
    } catch (e) {}
  };

  // 3. Packages Management
  const handleAddPackage = async (item) => {
    setPackages((prev) => [item, ...prev]);
    try {
      await packageService.create(item);
    } catch (e) {}
  };

  const handleUpdatePackage = async (item) => {
    setPackages((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    try {
      await packageService.update(item.id, item);
    } catch (e) {}
  };

  const handleDeletePackage = async (id) => {
    setPackages((prev) => prev.filter((i) => i.id !== id));
    try {
      await packageService.delete(id);
    } catch (e) {}
  };

  // 4. Invoices & Billing
  const handleAddInvoice = async (item) => {
    setInvoices((prev) => [item, ...prev]);
    try {
      await billingService.create(item);
    } catch (e) {}
  };

  const handleDeleteInvoice = async (id) => {
    setInvoices((prev) => prev.filter((i) => i.id !== id));
    try {
      await billingService.delete(id);
    } catch (e) {}
  };

  // 5. Attendance Management
  const handleAddAttendance = async (item) => {
    setAttendance((prev) => [item, ...prev]);
    try {
      await attendanceService.create(item);
    } catch (e) {}
  };

  const handleDeleteAttendance = async (id) => {
    setAttendance((prev) => prev.filter((i) => i.id !== id));
    try {
      await attendanceService.delete(id);
    } catch (e) {}
  };

  // 6. Inventory Management
  const handleAddInventory = async (item) => {
    setInventory((prev) => [item, ...prev]);
    try {
      await inventoryService.create(item);
    } catch (e) {}
  };

  const handleUpdateInventory = async (item) => {
    setInventory((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    try {
      await inventoryService.update(item.id, item);
    } catch (e) {}
  };

  const handleDeleteInventory = async (id) => {
    setInventory((prev) => prev.filter((i) => i.id !== id));
    try {
      await inventoryService.delete(id);
    } catch (e) {}
  };

  // 7. Suppliers Management
  const handleAddSupplier = async (item) => {
    setSuppliers((prev) => [item, ...prev]);
    try {
      await supplierService.create(item);
    } catch (e) {}
  };

  const handleUpdateSupplier = async (item) => {
    setSuppliers((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    try {
      await supplierService.update(item.id, item);
    } catch (e) {}
  };

  const handleDeleteSupplier = async (id) => {
    setSuppliers((prev) => prev.filter((i) => i.id !== id));
    try {
      await supplierService.delete(id);
    } catch (e) {}
  };

  // 8. Purchases Management (Syncs with Inventory Stock & Accounts)
  const handleAddPurchase = async (item) => {
    setPurchases((prev) => [item, ...prev]);
    // Increase stock for the purchased inventory item
    setInventory((prev) =>
      prev.map((inv) =>
        inv.name.toLowerCase() === (item.itemName || '').toLowerCase()
          ? { ...inv, stock: Number(inv.stock) + (Number(item.quantity) || 1) }
          : inv
      )
    );
    try {
      await purchaseService.create(item);
    } catch (e) {}
  };

  const handleDeletePurchase = async (id) => {
    setPurchases((prev) => prev.filter((i) => i.id !== id));
    try {
      await purchaseService.delete(id);
    } catch (e) {}
  };

  // 9. Product Sales Management (Syncs with Inventory Stock & Accounts)
  const handleAddSale = async (item) => {
    setProductSales((prev) => [item, ...prev]);
    // Decrement inventory stock
    setInventory((prev) =>
      prev.map((inv) =>
        inv.id === item.productId || inv.name.toLowerCase() === (item.productName || '').toLowerCase()
          ? { ...inv, stock: Math.max(0, Number(inv.stock) - (Number(item.quantity) || 1)) }
          : inv
      )
    );
    try {
      await productSaleService.create(item);
    } catch (e) {}
  };

  const handleDeleteSale = async (id) => {
    setProductSales((prev) => prev.filter((i) => i.id !== id));
    try {
      await productSaleService.delete(id);
    } catch (e) {}
  };

  // 10. Accounts Vouchers
  const handleAddVoucher = async (item) => {
    setVouchers((prev) => [item, ...prev]);
    try {
      await accountService.createVoucher(item);
    } catch (e) {}
  };

  const handleLogin = (authPayload) => {
    if (authPayload?.user) {
      setCurrentUser(authPayload.user);
    }
    if (authPayload?.redirectView) {
      setCurrentView(authPayload.redirectView);
    }
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentView('dashboard');
    setIsSidebarOpen(false);
    setSelectedMember(null);
  };

  const changeView = (view) => {
    setCurrentView(view);
    setIsSidebarOpen(false);
    if (view !== 'member-detail') setSelectedMember(null);
  };

  const handleViewMember = (member) => {
    setSelectedMember(member);
    setCurrentView('member-detail');
  };

  const getViewModule = (view) => {
    if (['dashboard'].includes(view)) return 'Dashboard';
    if (['packages', 'suppliers'].includes(view)) return 'Master';
    if (['members', 'member-detail', 'member-progress', 'workout-log', 'attendance', 'member-fitness', 'fitness-dashboard', 'workout-recommendations', 'ai-recommendations', 'workout-generator', 'qr-checkin'].includes(view)) return 'Member';
    if (['billing', 'quick-billing', 'product-billing', 'competitions', 'member-billing-checkin', 'automated-billing'].includes(view)) return 'Billing';
    if (['purchases'].includes(view)) return 'Purchases';
    if (['inventory'].includes(view)) return 'Inventory';
    if (['accounts', 'ledger-create', 'voucher', 'day-book', 'cash-book', 'bank-book', 'trial-balance', 'profit-loss', 'balance-sheet'].includes(view)) return 'Accounts';
    if (['reports', 'member-reports', 'stock-reports', 'member-outstanding', 'supplier-outstanding', 'competitions-reports', 'checkin-checkout-reports', 'workout-log-reports'].includes(view)) return 'Reports';
    if (['employee-management', 'employee-reports', 'employee-create', 'employee-attendance', 'salary-slip', 'trainers', 'trainer-dashboard'].includes(view)) return 'Employee';
    if (['settings', 'gym-profile', 'multi-language', 'whatsapp', 'prefix-settings'].includes(view)) return 'Settings';
    return 'Dashboard';
  };

  const renderView = () => {
    const modKey = getViewModule(currentView);

    // Enforce Screen-Level Permission Matrix
    if (
      currentUser?.permissionsMatrix &&
      currentUser.permissionsMatrix[modKey] &&
      !currentUser.permissionsMatrix[modKey].view &&
      currentUser.role !== 'Super Admin'
    ) {
      return (
        <div className="p-8 max-w-lg mx-auto text-center space-y-4 my-16 bg-white border border-slate-200 rounded-3xl shadow-sm animate-in fade-in">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto text-2xl font-black">
            🔒
          </div>
          <h3 className="text-xl font-black text-slate-900">Restricted Module Access</h3>
          <p className="text-xs text-slate-500 font-medium">
            Your user profile (<strong>{currentUser.name}</strong> · {currentUser.role}) does not have view permission for the <strong>{modKey}</strong> screen under your role matrix.
          </p>
          <div className="pt-2">
            <button
              onClick={() => {
                if (currentUser.role === 'Trainer') setCurrentView('workout-log');
                else if (currentUser.role === 'Receptionist') setCurrentView('member-billing-checkin');
                else if (currentUser.role === 'Accountant') setCurrentView('day-book');
                else setCurrentView('dashboard');
              }}
              className="px-5 py-2.5 bg-lime-500 text-slate-950 font-black text-xs uppercase rounded-xl hover:bg-lime-400 cursor-pointer shadow-md shadow-lime-500/25"
            >
              Return to Authorized Workspace
            </button>
          </div>
        </div>
      );
    }

    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            members={members}
            trainers={trainers}
            attendance={attendance}
            invoices={invoices}
            onAddAttendance={handleAddAttendance}
            onNavigate={changeView}
          />
        );

      // Master Module
      case 'members':
        return (
          <MemberManagement
            members={members}
            packages={packages}
            onAdd={handleAddMember}
            onUpdate={handleUpdateMember}
            onDelete={handleDeleteMember}
            onView={handleViewMember}
            onNavigate={changeView}
          />
        );
      case 'member-detail':
        return selectedMember ? (
          <MemberDetailView
            member={selectedMember}
            invoices={invoices}
            progressLogs={progressLogs}
            onBack={() => setCurrentView('members')}
            onUpdateMember={handleUpdateMember}
          />
        ) : (
          <Dashboard members={members} trainers={trainers} attendance={attendance} invoices={invoices} onNavigate={changeView} />
        );
      case 'member-progress':
        return (
          <MemberProgress
            members={members}
            trainers={trainers}
            progressLogs={progressLogs}
            onAddProgressLog={handleAddProgressLog}
            onUpdateProgressLog={handleUpdateProgressLog}
            onDeleteProgressLog={handleDeleteProgressLog}
            onViewMember={handleViewMember}
            onNavigate={changeView}
          />
        );
      case 'workout-log':
        return <MemberWorkoutLog members={members} />;
      case 'workout-recommendations':
      case 'ai-recommendations':
      case 'workout-generator':
        return (
          <WorkoutRecommendationEngine
            members={members}
            onUpdateMember={handleUpdateMember}
            onNavigate={changeView}
          />
        );
      case 'trainer-dashboard':
        return (
          <TrainerDashboard
            trainers={trainers}
            members={members}
            initialSchedules={initialTrainingSchedules}
            initialLogs={initialWorkoutProgressLogs}
            onUpdateMember={handleUpdateMember}
            onNavigate={changeView}
          />
        );
      case 'trainers':
        return (
          <TrainerManagement
            trainers={trainers}
            onAdd={handleAddTrainer}
            onUpdate={handleUpdateTrainer}
            onDelete={handleDeleteTrainer}
            onNavigate={changeView}
          />
        );
      case 'packages':
        return (
          <PackageManagement
            packages={packages}
            onAdd={handleAddPackage}
            onUpdate={handleUpdatePackage}
            onDelete={handleDeletePackage}
          />
        );
      case 'suppliers':
        return (
          <SupplierManagement
            suppliers={suppliers}
            onAdd={handleAddSupplier}
            onUpdate={handleUpdateSupplier}
            onDelete={handleDeleteSupplier}
          />
        );

      // Billing Module
      case 'automated-billing':
        return (
          <AutomatedBilling
            members={members}
            invoices={invoices}
            packages={packages}
            onUpdateMember={handleUpdateMember}
            onAddInvoice={handleAddInvoice}
            onAddVoucher={handleAddVoucher}
            onNavigate={changeView}
          />
        );
      case 'member-billing-checkin':
      case 'qr-checkin':
        return (
          <MemberBillingAndCheckIn
            members={members}
            invoices={invoices}
            onUpdateMember={handleUpdateMember}
            onAddInvoice={handleAddInvoice}
            onAddAttendance={handleAddAttendance}
            onAddVoucher={handleAddVoucher}
            onNavigate={changeView}
          />
        );
      case 'billing':
        return (
          <BillingManagement
            invoices={invoices}
            members={members}
            onAdd={handleAddInvoice}
            onDelete={handleDeleteInvoice}
          />
        );
      case 'quick-billing':
        return (
          <QuickBilling
            members={members}
            packages={packages}
            onAddInvoice={handleAddInvoice}
          />
        );
      case 'product-billing':
        return (
          <ProductBilling
            sales={productSales}
            members={members}
            inventory={inventory}
            onAdd={handleAddSale}
            onDelete={handleDeleteSale}
          />
        );
      case 'competitions':
        return (
          <CompetitionsEntry
            members={members}
            trainers={trainers}
            onAddInvoice={handleAddInvoice}
          />
        );

      // Inventory & Purchases
      case 'inventory':
        return (
          <InventoryManagement
            inventory={inventory}
            onAdd={handleAddInventory}
            onUpdate={handleUpdateInventory}
            onDelete={handleDeleteInventory}
          />
        );
      case 'purchases':
        return (
          <PurchaseManagement
            purchases={purchases}
            suppliers={suppliers}
            onAdd={handleAddPurchase}
            onDelete={handleDeletePurchase}
          />
        );

      // Attendance
      case 'attendance':
        return (
          <AttendanceManagement
            records={attendance}
            members={members}
            onAdd={handleAddAttendance}
            onDelete={handleDeleteAttendance}
            onNavigate={changeView}
          />
        );

      // Accounts Module (All 8 Double-Entry Sub-Views)
      case 'accounts':
      case 'ledger-create':
      case 'voucher':
      case 'day-book':
      case 'cash-book':
      case 'bank-book':
      case 'trial-balance':
      case 'profit-loss':
      case 'balance-sheet':
        return (
          <AccountManagement
            initialTab={currentView === 'accounts' ? 'ledger-create' : currentView}
            vouchers={vouchers}
            invoices={invoices}
            purchases={purchases}
            sales={productSales}
            trainers={trainers}
            onAddVoucher={handleAddVoucher}
          />
        );

      // Reports & Sub-Reports
      case 'reports':
      case 'member-reports':
      case 'stock-reports':
      case 'member-outstanding':
      case 'supplier-outstanding':
      case 'competitions-reports':
      case 'checkin-checkout-reports':
      case 'workout-log-reports':
        return (
          <ReportsManagement
            initialSubReport={currentView === 'reports' ? 'member-reports' : currentView}
            members={members}
            attendance={attendance}
            invoices={invoices}
          />
        );

      // Employee Management
      case 'employee-management':
      case 'employee-reports':
      case 'employee-create':
      case 'employee-attendance':
      case 'salary-slip':
        return (
          <EmployeeManagement
            initialTab={currentView === 'employee-attendance' ? 'attendance' : currentView === 'salary-slip' ? 'salary' : 'employees'}
            employees={employees}
            onUpdateEmployees={setEmployees}
          />
        );

      // Member Fitness Dashboard
      case 'fitness-dashboard':
      case 'member-fitness':
        return (
          <MemberFitnessDashboard
            members={members}
            onNavigate={changeView}
          />
        );

      // Settings Module (All 4 Sub-Views)
      case 'settings':
      case 'gym-profile':
      case 'multi-language':
      case 'whatsapp':
      case 'prefix-settings':
        return (
          <SettingsManagement
            initialTab={currentView === 'settings' ? 'gym-profile' : currentView}
          />
        );

      default:
        return (
          <Dashboard
            members={members}
            trainers={trainers}
            attendance={attendance}
            invoices={invoices}
            onNavigate={changeView}
          />
        );
    }
  };

  if (!isAuthenticated) return <LoginPage onLogin={handleLogin} employees={employees} />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-900 overflow-x-hidden font-sans">
      <Sidebar
        currentView={currentView}
        onViewChange={changeView}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        currentUser={currentUser}
      />

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <Navbar
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onLogout={handleLogout}
          title={currentView.replace('-', ' ')}
        />

        <main className="flex-1">
          <div className="max-w-[1600px] mx-auto pb-12">
            {renderView()}
          </div>
        </main>
      </div>

      {/* Floating Quick Action Button */}
      {currentView !== 'attendance' && currentView !== 'member-detail' && currentView !== 'workout-log' && (
        <button
          className="fixed bottom-6 right-6 md:bottom-8 md:right-8 w-14 h-14 bg-lime-500 rounded-2xl flex items-center justify-center shadow-lg shadow-lime-500/30 hover:bg-lime-400 hover:scale-105 active:scale-95 transition-all z-40 no-print"
          title="Quick Attendance or Workout Log"
          onClick={() => setCurrentView('workout-log')}
        >
          <span className="text-xl">🏋️</span>
        </button>
      )}
    </div>
  );
};

export default App;
