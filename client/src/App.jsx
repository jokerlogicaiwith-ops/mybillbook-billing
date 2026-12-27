import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import CreateInvoiceModal from './components/CreateInvoiceModal';
import InvoicePrintModal from './components/InvoicePrintModal';
import PartiesView from './components/PartiesView';
import ItemsView from './components/ItemsView';
import SalesView from './components/SalesView';
import SalesInvoicesView from './components/SalesInvoicesView';
import PurchasesView from './components/PurchasesView';
import SettingsView from './components/SettingsView';
import CustomerBillView from './components/CustomerBillView';
import StaffView from './components/StaffView';
import StaffPortalView from './components/StaffPortalView';
import StaffLoginModal from './components/StaffLoginModal';
import DesktopInstallModal from './components/DesktopInstallModal';
import MobileBottomNav from './components/MobileBottomNav';
import { Building2, Sparkles, ScanLine, FileSpreadsheet, ShieldAlert } from 'lucide-react';

export default function App() {
  // Check if opening public customer bill link (e.g. /bill/:id or ?bill=:id)
  const pathname = window.location.pathname.replace(/^\/shop/, '');
  const searchParams = new URLSearchParams(window.location.search);
  const customerBillId = searchParams.get('bill') || (pathname.startsWith('/bill/') ? decodeURIComponent(pathname.replace('/bill/', '')) : null);

  if (customerBillId) {
    return <CustomerBillView identifier={customerBillId} onBackToApp={() => window.location.href = window.location.pathname.startsWith('/shop') ? '/shop/' : '/'} />;
  }

  const urlAction = searchParams.get('action');
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'dashboard');
  const [salesSubTab, setSalesSubTab] = useState('invoices');
  const [itemsSubTab, setItemsSubTab] = useState('inventory');
  const [purchasesSubTab, setPurchasesSubTab] = useState(urlAction === 'create' ? 'create' : (searchParams.get('sub') || 'invoices'));
  const [company, setCompany] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // User / Staff Authentication State
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('mybillbook_current_user');
      return saved ? JSON.parse(saved) : { id: 0, name: 'Admin (Owner)', role: 'Admin', staff_code: 'ADMIN', is_admin: true };
    } catch (e) {
      return { id: 0, name: 'Admin (Owner)', role: 'Admin', staff_code: 'ADMIN', is_admin: true };
    }
  });
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Modals
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceModalType, setInvoiceModalType] = useState('Sales Invoices');
  const [invoiceModalPartyId, setInvoiceModalPartyId] = useState(null);
  const [editingTxnId, setEditingTxnId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [selectedTxnId, setSelectedTxnId] = useState(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    try {
      if (localStorage.getItem('mybillbook_apoorv_default_set_v1') !== 'true') {
        localStorage.setItem('mybillbook_active_company_id', '2');
        localStorage.setItem('mybillbook_apoorv_default_set_v1', 'true');
      }
    } catch (e) {}
    fetchCompany();
    fetchDashboard();

    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleDirectInstall = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User installed VSRM Shop PWA');
        }
        setDeferredPrompt(null);
      });
    } else {
      setIsInstallModalOpen(true);
    }
  };

  const fetchCompany = async () => {
    try {
      const res = await fetch('/api/company');
      const data = await res.json();
      if (data && data.id) {
        setCompany(data);
        try {
          localStorage.setItem('mybillbook_active_company_id', String(data.id));
        } catch (e) {}
      }
    } catch (err) {
      console.error('Failed to load company profile', err);
    }
  };

  const handleCompanySwitch = async (newCompanyId) => {
    if (newCompanyId) {
      try {
        localStorage.setItem('mybillbook_active_company_id', String(newCompanyId));
      } catch (e) {}
    }
    await fetchCompany();
    await fetchDashboard();
  };

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard');
      const data = await res.json();
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenInvoiceModal = (type = 'Sales Invoices', partyId = null) => {
    setEditingTxnId(null);
    setInvoiceModalPartyId(partyId || null);
    if (type === 'Purchase Bills' || type === 'Purchase Invoices' || type === 'Purchase Orders' || type === 'Payment Out' || type === 'Purchase Return' || type === 'Debit Note') {
      setActiveTab('purchases');
      setPurchasesSubTab('create');
      return;
    }
    setInvoiceModalType(type);
    setIsInvoiceModalOpen(true);
  };

  const handleEditInvoice = (txnId) => {
    setEditingTxnId(txnId);
    setIsInvoiceModalOpen(true);
  };

  const handleViewInvoice = (txnId) => {
    setSelectedTxnId(txnId);
    setIsPrintModalOpen(true);
  };

  const handleInvoiceSuccess = (newTxnId) => {
    fetchDashboard();
    setRefreshKey(prev => prev + 1);
    setEditingTxnId(null);
    setSelectedTxnId(newTxnId);
    setIsPrintModalOpen(true);
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('mybillbook_current_user', JSON.stringify(user));
    } catch (e) {}
    if (!user.is_admin) {
      setActiveTab('staff-portal');
    }
  };

  const handleSwitchUser = (staff) => {
    const user = {
      id: staff.id,
      name: staff.name,
      staff_code: staff.staff_code,
      phone: staff.phone,
      role: staff.role || 'Sales Executive',
      commission_rate: parseFloat(staff.commission_rate) || 0,
      is_admin: false
    };
    handleLoginSuccess(user);
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard';
      case 'parties': return 'Parties (Customers & Vendors)';
      case 'staff': 
      case 'manage-users':
      case 'staff-payroll':
        return 'Staff & Users Management (स्टाफ व कमीशन)';
      case 'staff-portal':
        return 'Staff Portal & Commission (मेरा खाता व कमीशन)';
      case 'items': return 'Items & Inventory';
      case 'sales': return 'Sales Transactions';
      case 'purchases': return 'Purchase Bills & Vendors';
      case 'reports': return 'Business Reports & GST';
      case 'cash-bank': return 'Cash & Bank Accounts';
      case 'e-invoicing': return 'E-Invoicing & E-Way Bills';
      case 'mycashflo': return 'MyCashFlo';
      case 'pos-billing': return 'Point of Sale (POS) Billing';
      case 'ai-collections': return 'Payment Reminders & AI Collections';
      case 'settings': return 'Business Settings';
      default: return 'Dashboard';
    }
  };

  if (activeTab === 'settings') {
    return (
      <div className="min-h-screen bg-slate-50">
        <SettingsView 
          key={`settings-page-${company?.id || 1}`}
          company={company} 
          onSaveCompany={() => {
            fetchCompany();
            fetchDashboard();
          }}
          onBackToDashboard={() => setActiveTab('dashboard')}
          onNavigateTab={(tab) => setActiveTab(tab)}
        />

        {/* Invoice Generator Modal */}
        <CreateInvoiceModal 
          isOpen={isInvoiceModalOpen}
          initialType={invoiceModalType}
          initialPartyId={invoiceModalPartyId}
          onClose={() => {
            setIsInvoiceModalOpen(false);
            setInvoiceModalPartyId(null);
          }}
          onSuccess={handleInvoiceSuccess}
          currentUser={currentUser}
          company={company}
        />

        {/* Printable Invoice / PDF Modal */}
        <InvoicePrintModal 
          isOpen={isPrintModalOpen}
          txnId={selectedTxnId}
          onClose={() => setIsPrintModalOpen(false)}
        />

        {/* Staff & Accountant Login Modal */}
        <StaffLoginModal 
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
          currentLoggedInUser={currentUser}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex w-full max-w-full overflow-x-hidden">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        salesSubTab={salesSubTab}
        setSalesSubTab={setSalesSubTab}
        itemsSubTab={itemsSubTab}
        setItemsSubTab={setItemsSubTab}
        purchasesSubTab={purchasesSubTab}
        setPurchasesSubTab={setPurchasesSubTab}
        onOpenInvoiceModal={handleOpenInvoiceModal}
        company={company}
        onRefreshCompany={fetchCompany}
        onRefreshDashboard={fetchDashboard}
        onSwitchCompany={handleCompanySwitch}
        currentUser={currentUser}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        isMobileOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 ml-0 lg:ml-60 flex flex-col min-h-screen w-full max-w-full overflow-x-hidden">
        {activeTab !== 'sales' && activeTab !== 'items' && activeTab !== 'purchases' && (
          <div className={activeTab === 'dashboard' ? 'hidden md:block' : ''}>
            <Header 
              title={getPageTitle()} 
              onRefresh={fetchDashboard}
              isRefreshing={loading}
              onOpenInvoiceModal={handleOpenInvoiceModal}
              onSelectTab={setActiveTab}
              currentUser={currentUser}
              onOpenLoginModal={() => setIsLoginModalOpen(true)}
              onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
              onOpenInstallModal={() => setIsInstallModalOpen(true)}
            />
          </div>
        )}

        <main className={`flex-1 ${activeTab === 'sales' || activeTab === 'items' || activeTab === 'purchases' ? 'p-0 pb-16 md:pb-0' : 'pb-20 md:pb-16'}`}>
          {activeTab === 'dashboard' && (
            <Dashboard 
              key={`dash-${company?.id || 1}`}
              dashboardData={dashboardData}
              loading={loading}
              onRefresh={fetchDashboard}
              onOpenInvoiceModal={handleOpenInvoiceModal}
              onViewInvoice={handleViewInvoice}
              setActiveTab={setActiveTab}
              company={company}
              onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
              onOpenLoginModal={() => setIsLoginModalOpen(true)}
            />
          )}

          {activeTab === 'parties' && (
            <PartiesView 
              key={`parties-${company?.id || 1}`}
              onOpenInvoiceModal={handleOpenInvoiceModal}
            />
          )}

          {(activeTab === 'staff' || activeTab === 'manage-users' || activeTab === 'staff-payroll') && (
            <StaffView 
              key={`staff-${company?.id || 1}`}
              onOpenInvoiceModal={handleOpenInvoiceModal}
              onViewInvoice={handleViewInvoice}
              onSwitchUser={handleSwitchUser}
            />
          )}

          {activeTab === 'staff-portal' && (
            <StaffPortalView 
              key={`portal-${company?.id || 1}`}
              currentUser={currentUser}
              onOpenInvoiceModal={handleOpenInvoiceModal}
              onViewInvoice={handleViewInvoice}
              onOpenLoginModal={() => setIsLoginModalOpen(true)}
            />
          )}

          {activeTab === 'items' && (
            <ItemsView 
              key={`items-${company?.id || 1}`}
              subTab={itemsSubTab}
              onSelectSubTab={setItemsSubTab}
              onOpenInvoiceModal={handleOpenInvoiceModal}
              onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
            />
          )}

          {activeTab === 'sales' && (
            <SalesInvoicesView 
              key={`sales-${company?.id || 1}-${refreshKey}`}
              subTab={salesSubTab}
              onSelectSubTab={setSalesSubTab}
              onOpenInvoiceModal={handleOpenInvoiceModal}
              onViewInvoice={handleViewInvoice}
              onEditInvoice={handleEditInvoice}
              onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
            />
          )}

          {activeTab === 'purchases' && (
            <PurchasesView 
              key={`purchases-${company?.id || 1}-${refreshKey}`}
              subTab={purchasesSubTab}
              onSelectSubTab={setPurchasesSubTab}
              onOpenInvoiceModal={handleOpenInvoiceModal}
              onViewInvoice={handleViewInvoice}
              onEditInvoice={handleEditInvoice}
              onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
            />
          )}

          {(activeTab === 'cash-bank' || activeTab === 'mycashflo') && (
            <div className="p-6 max-w-5xl mx-auto space-y-6">
              <h2 className="text-xl font-bold text-slate-900">
                {activeTab === 'mycashflo' ? 'MyCashFlo — Cashflow & Liquidity' : 'Cash & Bank Accounts'} ({company?.name || 'Active Business'})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border rounded-xl p-5 shadow-2xs">
                  <span className="text-xs font-bold text-slate-500 uppercase">Available Liquid Balance</span>
                  <div className="text-2xl font-black text-emerald-600 mt-2">
                    ₹{(dashboardData?.totalBank || 0).toLocaleString('en-IN')}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Cash in hand & Bank accounts for {company?.name}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="p-6 max-w-5xl mx-auto space-y-6">
              <h2 className="text-xl font-bold text-slate-900">Business Reports ({company?.name || 'Active Business'})</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-xl border">
                  <span className="text-xs font-bold text-slate-500 uppercase">Total Receivables (To Collect)</span>
                  <div className="text-xl font-black text-emerald-600 mt-2">
                    ₹{(dashboardData?.toCollect || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="bg-white p-5 rounded-xl border">
                  <span className="text-xs font-bold text-slate-500 uppercase">Total Payables (To Pay)</span>
                  <div className="text-xl font-black text-red-500 mt-2">
                    ₹{(dashboardData?.toPay || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="bg-white p-5 rounded-xl border">
                  <span className="text-xs font-bold text-slate-500 uppercase">Cash & Bank Balance</span>
                  <div className="text-xl font-black text-slate-900 mt-2">
                    ₹{(dashboardData?.totalBank || 0).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <SettingsView 
              key={`settings-${company?.id || 1}`}
              onSaveCompany={fetchCompany} 
            />
          )}


          {/* Fallback for other modules */}
          {['e-invoicing', 'automated-bills', 'expenses', 'pos-billing', 'ai-collections'].includes(activeTab) && (
            <div className="p-12 max-w-xl mx-auto text-center space-y-4">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl mx-auto flex items-center justify-center">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 capitalize">
                {activeTab.replace('-', ' ')}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                This feature is fully integrated with your local SQLite database. You can generate custom invoices, bills, and ledgers anytime without any license limits.
              </p>
              <button
                onClick={() => handleOpenInvoiceModal('Sales Invoices')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition"
              >
                + Create Sales Invoice
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Invoice Generator Modal */}
      <CreateInvoiceModal 
        isOpen={isInvoiceModalOpen}
        initialType={invoiceModalType}
        initialPartyId={invoiceModalPartyId}
        editTxnId={editingTxnId}
        onClose={() => {
          setIsInvoiceModalOpen(false);
          setInvoiceModalPartyId(null);
          setEditingTxnId(null);
        }}
        onSuccess={handleInvoiceSuccess}
        currentUser={currentUser}
        company={company}
      />

      {/* Printable Invoice / PDF Modal */}
      <InvoicePrintModal 
        isOpen={isPrintModalOpen}
        txnId={selectedTxnId}
        onClose={() => setIsPrintModalOpen(false)}
      />

      {/* Staff & Accountant Login Modal */}
      <StaffLoginModal 
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        currentLoggedInUser={currentUser}
      />

      {/* Desktop PC Install & Shortcut Guide Modal */}
      <DesktopInstallModal 
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        onDirectInstall={handleDirectInstall}
        hasDeferredPrompt={!!deferredPrompt}
      />

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenMore={() => setIsMobileSidebarOpen(true)}
      />
    </div>
  );
}
