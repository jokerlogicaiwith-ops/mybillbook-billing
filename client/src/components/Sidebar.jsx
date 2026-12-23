import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Boxes, 
  Tag, 
  ShoppingBag, 
  BarChart3, 
  Building2, 
  Settings, 
  Plus, 
  ChevronRight, 
  ChevronDown, 
  ShieldCheck,
  Award,
  Sparkles,
  Receipt,
  FileSpreadsheet,
  Repeat,
  ScanLine,
  Users2,
  Check,
  Pencil,
  Smartphone,
  Download,
  Monitor,
  X
} from 'lucide-react';
import CreateBusinessModal from './CreateBusinessModal';
import EditBusinessModal from './EditBusinessModal';

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  onOpenInvoiceModal, 
  company,
  onRefreshCompany,
  onRefreshDashboard,
  salesSubTab = 'invoices',
  setSalesSubTab,
  itemsSubTab = 'inventory',
  setItemsSubTab,
  purchasesSubTab = 'invoices',
  setPurchasesSubTab,
  currentUser,
  onOpenLoginModal,
  onSwitchCompany,
  isMobileOpen = false,
  onClose,
  onOpenInstallModal
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [companyDropdownOpen, setCompanyDropdownOpen] = useState(false);
  const [companiesList, setCompaniesList] = useState([]);
  const [isCreateBusinessModalOpen, setIsCreateBusinessModalOpen] = useState(false);
  const [isEditBusinessModalOpen, setIsEditBusinessModalOpen] = useState(false);
  const [companyToEdit, setCompanyToEdit] = useState(null);
  const [salesExpanded, setSalesExpanded] = useState(true);
  const [itemsExpanded, setItemsExpanded] = useState(true);
  const [purchasesExpanded, setPurchasesExpanded] = useState(true);
  const [showMoreAccounting, setShowMoreAccounting] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await fetch('/api/companies');
      const data = await res.json();
      if (Array.isArray(data)) {
        const sorted = [...data].sort((a, b) => {
          const isApoorvA = a.name && a.name.toUpperCase().includes('APOORV') ? 1 : 0;
          const isApoorvB = b.name && b.name.toUpperCase().includes('APOORV') ? 1 : 0;
          if (isApoorvA !== isApoorvB) return isApoorvB - isApoorvA;
          return (b.is_active || 0) - (a.is_active || 0);
        });
        setCompaniesList(sorted);
      }
    } catch (err) {
      console.error('Error fetching companies in Sidebar:', err);
    }
  };

  const handleSwitchCompany = async (companyId) => {
    try {
      localStorage.setItem('mybillbook_active_company_id', companyId.toString());
      const res = await fetch(`/api/companies/${companyId}/activate`, {
        method: 'PUT'
      });
      const data = await res.json();
      if (data.success) {
        setCompanyDropdownOpen(false);
        fetchCompanies();
        if (onSwitchCompany) {
          onSwitchCompany(companyId);
        } else {
          if (onRefreshCompany) onRefreshCompany();
          if (onRefreshDashboard) onRefreshDashboard();
        }
      }
    } catch (err) {
      console.error('Error switching company:', err);
    }
  };

  const itemsSubmenuItems = [
    { id: 'inventory', label: 'Inventory' },
    { id: 'godown', label: 'Godown (Warehouse)' }
  ];

  const handleNavTab = (tab) => {
    setActiveTab(tab);
    if (onClose) onClose();
  };

  const handleSelectItemsSubItem = (subId) => {
    setActiveTab('items');
    if (setItemsSubTab) {
      setItemsSubTab(subId);
    }
    if (onClose) onClose();
  };

  const salesSubmenuItems = [
    { id: 'invoices', label: 'Sales Invoices' },
    { id: 'quotation', label: 'Quotation / Estimate' },
    { id: 'payment-in', label: 'Payment In', hasAiBadge: true },
    { id: 'sales-return', label: 'Sales Return' },
    { id: 'credit-note', label: 'Credit Note' },
    { id: 'delivery-challan', label: 'Delivery Challan' },
    { id: 'proforma', label: 'Proforma Invoice' },
  ];

  const handleSelectSalesSubItem = (subId) => {
    setActiveTab('sales');
    if (setSalesSubTab) {
      setSalesSubTab(subId);
    }
    if (onClose) onClose();
  };

  const purchasesSubmenuItems = [
    { id: 'invoices', label: 'Purchase Invoices' },
    { id: 'payment-out', label: 'Payment Out' },
    { id: 'purchase-return', label: 'Purchase Return' },
    { id: 'debit-note', label: 'Debit Note' },
    { id: 'purchase-orders', label: 'Purchase Orders' }
  ];

  const handleSelectPurchasesSubItem = (subId) => {
    setActiveTab('purchases');
    if (setPurchasesSubTab) {
      setPurchasesSubTab(subId);
    }
    if (onClose) onClose();
  };

  return (
    <>
    {/* Mobile Backdrop Overlay */}
    {isMobileOpen && (
      <div 
        onClick={onClose} 
        className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs transition-opacity duration-300"
        aria-hidden="true"
      />
    )}

    <aside className={`w-64 bg-[#111625] text-slate-300 flex flex-col h-screen fixed left-0 top-0 select-none border-r border-slate-800/90 z-50 font-sans transition-transform duration-300 ease-in-out ${isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}`}>
      {/* 1. Business Header matching screenshot with Switcher Dropdown */}
      <div className="p-3 border-b border-slate-800/60 relative">
        <div className="flex items-center justify-between gap-1.5 p-1 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition">
          {/* Company Details (Click to toggle company switcher dropdown) */}
          <div 
            onClick={() => {
              fetchCompanies();
              setCompanyDropdownOpen(!companyDropdownOpen);
            }}
            className="flex items-center space-x-2.5 min-w-0 flex-1 cursor-pointer group p-1 rounded-lg hover:bg-slate-800/50 transition"
            title="Click to switch business"
          >
            {company?.logo_url ? (
              <img 
                src={company.logo_url} 
                alt="Logo" 
                className="w-9 h-9 rounded-full object-cover shadow-sm shrink-0 border border-amber-400/50" 
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#1d4ed8] text-white font-bold flex items-center justify-center text-base shadow-sm shrink-0">
                {company?.name ? company.name.charAt(0).toUpperCase() : 'A'}
              </div>
            )}
            <div className="overflow-hidden min-w-0 flex-1">
              <div className="flex items-center space-x-1">
                <h2 className="font-semibold text-white text-xs tracking-wide truncate group-hover:text-blue-200">
                  {company?.name || 'Business'}
                </h2>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform shrink-0 ${companyDropdownOpen ? 'rotate-180 text-white' : ''}`} />
              </div>
              <p className="text-[11px] text-slate-400 font-mono truncate">
                {company?.phone || ''}
              </p>
            </div>
          </div>

          {/* Settings ⚙️ button matching screenshot */}
          <button
            type="button"
            title="Business & Invoice Settings (सेटिंग्स)"
            onClick={(e) => {
              e.stopPropagation();
              handleNavTab('settings');
            }}
            className={`p-2 rounded-lg border transition shrink-0 cursor-pointer ${
              activeTab === 'settings' 
                ? 'bg-blue-600 text-white border-blue-500 shadow-sm' 
                : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 border-slate-700/80'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Mobile Close (X) button */}
          {onClose && (
            <button
              type="button"
              title="Close Menu"
              onClick={onClose}
              className="lg:hidden p-2 rounded-lg bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-700/80 shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Business Switcher Dropdown */}
        {companyDropdownOpen && (
          <div className="absolute top-16 left-3 right-3 bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-3 py-1.5 border-b border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Your Businesses</span>
              <span className="text-[10px] font-semibold text-slate-500">{companiesList.length} Businesses</span>
            </div>

            <div className="max-h-48 overflow-y-auto py-1">
              {companiesList.map((c) => {
                const isActive = c.is_active === 1 || c.name === company?.name;
                return (
                  <div
                    key={c.id}
                    className={`w-full px-3 py-2 text-xs flex items-center justify-between hover:bg-blue-50/80 transition group ${
                      isActive ? 'bg-blue-50/70 font-bold text-blue-700' : 'text-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSwitchCompany(c.id)}
                      className="flex-1 text-left truncate mr-2 cursor-pointer"
                    >
                      <div className="truncate text-xs font-bold">{c.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{c.phone}</div>
                    </button>

                    <div className="flex items-center space-x-1 shrink-0">
                      {isActive && <Check className="w-3.5 h-3.5 text-blue-600 mr-1" />}
                      <button
                        type="button"
                        title="Business & Invoice Settings (सेटिंग्स)"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSwitchCompany(c.id);
                          setActiveTab('settings');
                          setCompanyDropdownOpen(false);
                        }}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-100 rounded-md transition cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-1.5 border-t border-slate-100 px-2 pb-1">
              <button
                type="button"
                onClick={() => {
                  setCompanyDropdownOpen(false);
                  setIsCreateBusinessModalOpen(true);
                }}
                className="w-full py-2 px-3 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-lg flex items-center justify-center space-x-1.5 transition shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>+ Create New Business</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. Main Action Button: + Create Sales Invoice ▾ matching screenshot */}
      <div className="p-3 relative">
        <div className="flex rounded-lg shadow-xs overflow-hidden bg-[#e2e8f0] hover:bg-white transition-colors">
          <button 
            onClick={() => onOpenInvoiceModal('Sales Invoices')}
            className="flex-1 py-2.5 px-3 bg-[#e2e8f0] text-slate-900 font-bold text-xs flex items-center justify-center space-x-1.5 hover:bg-slate-200 transition border-r border-slate-300"
          >
            <Plus className="w-4 h-4 text-slate-800 stroke-[2.5]" />
            <span>Create Sales Invoice</span>
          </button>
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="px-2 bg-[#e2e8f0] text-slate-700 hover:bg-slate-200 flex items-center justify-center transition"
          >
            <ChevronDown className="w-4 h-4 text-slate-700" />
          </button>
        </div>

        {/* Dropdown Menu */}
        {dropdownOpen && (
          <div className="absolute top-14 left-3 right-3 bg-white text-slate-800 rounded-lg shadow-xl py-1 z-50 text-xs font-medium border border-slate-200 animate-in fade-in slide-in-from-top-1 duration-150">
            <button 
              onClick={() => { onOpenInvoiceModal('Sales Invoices'); setDropdownOpen(false); }}
              className="w-full text-left px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-between"
            >
              <span>Sales Invoice</span>
              <span className="text-[10px] text-slate-400 font-mono">Alt + S</span>
            </button>
            <button 
              onClick={() => { onOpenInvoiceModal('Quotation / Estimate'); setDropdownOpen(false); }}
              className="w-full text-left px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-between"
            >
              <span>Quotation / Estimate</span>
              <span className="text-[10px] text-slate-400 font-mono">Alt + Q</span>
            </button>
            <button 
              onClick={() => { onOpenInvoiceModal('Payment In'); setDropdownOpen(false); }}
              className="w-full text-left px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-between"
            >
              <span>Payment In</span>
              <span className="text-[10px] text-slate-400 font-mono">Alt + R</span>
            </button>
            <button 
              onClick={() => { onOpenInvoiceModal('Purchase Bills'); setDropdownOpen(false); }}
              className="w-full text-left px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-between"
            >
              <span>Purchase Bill</span>
              <span className="text-[10px] text-slate-400 font-mono">Alt + P</span>
            </button>
          </div>
        )}
      </div>

      {/* 3. Navigation List */}
      <div className="flex-1 overflow-y-auto px-2 space-y-4 py-1 custom-scrollbar">
        {/* GENERAL Section */}
        <div>
          <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            GENERAL
          </div>
          <div className="space-y-0.5">
            {/* Dashboard */}
            <button
              onClick={() => handleNavTab('dashboard')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'dashboard' 
                  ? 'bg-[#232f4b] text-white shadow-xs font-semibold' 
                  : 'hover:bg-slate-800/60 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <LayoutDashboard className={`w-4 h-4 ${activeTab === 'dashboard' ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>Dashboard</span>
              </div>
            </button>

            {/* Parties */}
            <button
              onClick={() => handleNavTab('parties')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'parties' 
                  ? 'bg-[#232f4b] text-white shadow-xs font-semibold' 
                  : 'hover:bg-slate-800/60 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Users className={`w-4 h-4 ${activeTab === 'parties' ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>Parties</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {/* Staff & Users */}
            <button
              onClick={() => handleNavTab('staff')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'staff' || activeTab === 'manage-users' || activeTab === 'staff-payroll'
                  ? 'bg-[#232f4b] text-white shadow-xs font-semibold' 
                  : 'hover:bg-slate-800/60 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Users2 className={`w-4 h-4 ${activeTab === 'staff' || activeTab === 'manage-users' ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span>Staff & Users (स्टाफ)</span>
              </div>
              <span className="text-[10px] bg-indigo-900/60 text-indigo-300 font-bold px-1.5 py-0.2 rounded border border-indigo-700/50">
                New
              </span>
            </button>

            {/* My Staff / Accountant Personal Portal */}
            {currentUser && !currentUser.is_admin && (
              <button
                onClick={() => handleNavTab('staff-portal')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  activeTab === 'staff-portal' 
                    ? 'bg-indigo-900/50 text-white shadow-xs font-semibold border border-indigo-700/60' 
                    : 'hover:bg-slate-800/60 text-indigo-300 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Award className={`w-4 h-4 ${activeTab === 'staff-portal' ? 'text-amber-400' : 'text-amber-500'}`} />
                  <span className="font-bold">My Portal (मेरा कमीशन)</span>
                </div>
                <span className="text-[10px] bg-emerald-900/60 text-emerald-300 font-bold px-1.5 py-0.2 rounded border border-emerald-700/50">
                  {currentUser.commission_rate}%
                </span>
              </button>
            )}

            {/* Items (Accordion with Chevron) */}
            <div>
              <button
                onClick={() => {
                  setItemsExpanded(!itemsExpanded);
                  setActiveTab('items');
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  activeTab === 'items'
                    ? 'text-white' 
                    : 'hover:bg-slate-800/60 text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Boxes className={`w-4 h-4 ${activeTab === 'items' ? 'text-blue-400' : 'text-slate-400'}`} />
                  <span className="font-semibold">Items</span>
                </div>
                {itemsExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {/* Items Submenu */}
              {itemsExpanded && (
                <div className="mt-0.5 ml-4 pl-3 border-l border-slate-700/60 space-y-0.5 animate-in fade-in duration-150">
                  {itemsSubmenuItems.map((sub) => {
                    const isSelected = activeTab === 'items' && itemsSubTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        onClick={() => handleSelectItemsSubItem(sub.id)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md text-[11px] transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-[#25324e] text-white font-semibold shadow-xs'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                        }`}
                      >
                        <span className="truncate">{sub.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sales (Accordion with Chevron) */}
            <div>
              <button
                onClick={() => {
                  setSalesExpanded(!salesExpanded);
                  setActiveTab('sales');
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  activeTab === 'sales'
                    ? 'text-white' 
                    : 'hover:bg-slate-800/60 text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Tag className={`w-4 h-4 ${activeTab === 'sales' ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span className="font-semibold">Sales</span>
                </div>
                {salesExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {/* Submenu under Sales matching MyBillBook */}
              {salesExpanded && (
                <div className="space-y-0.5 my-1">
                  {salesSubmenuItems.map((sub) => {
                    const isSubActive = activeTab === 'sales' && salesSubTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        onClick={() => handleSelectSalesSubItem(sub.id)}
                        className={`w-full flex items-center justify-between pl-8 pr-3 py-2 rounded-xl text-xs transition-all ${
                          isSubActive 
                            ? 'bg-[#25324e] text-white font-semibold shadow-xs' 
                            : 'text-slate-300/80 hover:text-white hover:bg-slate-800/50'
                        }`}
                      >
                        <span className="truncate">{sub.label}</span>
                        {sub.hasAiBadge && (
                          <span className="inline-flex items-center space-x-0.5 bg-[#ea580c] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-xs">
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>AI</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Purchases (Accordion with Chevron) matching MyBillBook screenshot */}
            <div>
              <button
                onClick={() => {
                  setPurchasesExpanded(!purchasesExpanded);
                  setActiveTab('purchases');
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  activeTab === 'purchases'
                    ? 'text-white' 
                    : 'hover:bg-slate-800/60 text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <ShoppingBag className={`w-4 h-4 ${activeTab === 'purchases' ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span className="font-semibold">Purchases</span>
                </div>
                {purchasesExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {/* Submenu under Purchases matching MyBillBook screenshot */}
              {purchasesExpanded && (
                <div className="space-y-0.5 my-1">
                  {purchasesSubmenuItems.map((sub) => {
                    const isSubActive = activeTab === 'purchases' && purchasesSubTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        onClick={() => handleSelectPurchasesSubItem(sub.id)}
                        className={`w-full flex items-center justify-between pl-8 pr-3 py-2 rounded-xl text-xs transition-all ${
                          isSubActive 
                            ? 'bg-[#25324e] text-white font-semibold shadow-xs' 
                            : 'text-slate-300/80 hover:text-white hover:bg-slate-800/50'
                        }`}
                      >
                        <span className="truncate">{sub.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Reports */}
            <button
              onClick={() => handleNavTab('reports')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'reports' 
                  ? 'bg-[#232f4b] text-white shadow-xs font-semibold' 
                  : 'hover:bg-slate-800/60 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <BarChart3 className={`w-4 h-4 ${activeTab === 'reports' ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>Reports</span>
              </div>
            </button>
          </div>
        </div>

        {/* ACCOUNTING SOLUTIONS Section matching screenshot */}
        <div>
          <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            ACCOUNTING SOLUTIONS
          </div>
          <div className="space-y-0.5">
            <button
              onClick={() => handleNavTab('cash-bank')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'cash-bank' 
                  ? 'bg-[#232f4b] text-white shadow-xs font-semibold' 
                  : 'hover:bg-slate-800/60 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Building2 className={`w-4 h-4 ${activeTab === 'cash-bank' ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>Cash & Bank</span>
              </div>
            </button>

            {/* Scroll for more options pill matching screenshot */}
            <div className="pt-1.5 px-3">
              <button
                onClick={() => setShowMoreAccounting(!showMoreAccounting)}
                className="w-full py-1 px-2.5 rounded-full bg-[#1e293b]/80 hover:bg-[#1e293b] text-[10px] font-semibold text-slate-300 flex items-center justify-center space-x-1 shadow-2xs border border-slate-700/40 transition"
              >
                <span>Scroll for more options</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${showMoreAccounting ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {showMoreAccounting && (
              <div className="space-y-0.5 pt-1.5 animate-in fade-in duration-150">
                <button
                  onClick={() => handleNavTab('e-invoicing')}
                  className="w-full flex items-center space-x-3 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800/50"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
                  <span>E-Invoicing</span>
                </button>
                <button
                  onClick={() => handleNavTab('automated-bills')}
                  className="w-full flex items-center space-x-3 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800/50"
                >
                  <Repeat className="w-3.5 h-3.5 text-slate-500" />
                  <span>Automated Bills</span>
                </button>
                <button
                  onClick={() => handleNavTab('pos-billing')}
                  className="w-full flex items-center space-x-3 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800/50"
                >
                  <ScanLine className="w-3.5 h-3.5 text-slate-500" />
                  <span>POS Billing</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. Bottom Pinned Items: User Session, Settings & Security Badges */}
      <div className="p-3 border-t border-slate-800/80 bg-[#0d131f] space-y-2">
        {/* User Session Switcher Box */}
        <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between">
          <div className="flex items-center space-x-2 overflow-hidden min-w-0">
            <div className={`w-7 h-7 rounded-lg font-bold flex items-center justify-center text-xs text-white shrink-0 ${
              currentUser?.is_admin 
                ? 'bg-amber-600' 
                : ((currentUser?.role || '').toLowerCase().includes('account') ? 'bg-purple-600' : 'bg-indigo-600')
            }`}>
              {currentUser?.is_admin ? '👑' : (currentUser?.name?.charAt(0).toUpperCase() || 'U')}
            </div>
            <div className="overflow-hidden min-w-0">
              <div className="text-xs font-bold text-white truncate">{currentUser?.name || 'Admin'}</div>
              <div className="text-[10px] text-slate-400 truncate">
                {currentUser?.is_admin ? 'Owner / Admin' : `${currentUser?.role || 'Staff'} • ${currentUser?.staff_code}`}
              </div>
            </div>
          </div>
          <button
            onClick={onOpenLoginModal}
            title="Switch Staff / Login (लॉगिन बदलें)"
            className="p-1 rounded-md bg-indigo-600/30 hover:bg-indigo-600 text-indigo-300 hover:text-white transition text-[10px] font-bold px-1.5 shrink-0"
          >
            स्विच
          </button>
        </div>

        {/* Direct Android App Install Button */}
        <a
          href="/vsrm-shop.apk"
          download="VSRM-Shop.apk"
          title="Direct Download & Install VSRM Shop Android App"
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md text-xs font-bold transition transform hover:scale-[1.02] cursor-pointer"
        >
          <div className="flex items-center space-x-2">
            <Smartphone className="w-4 h-4 text-emerald-200" />
            <div className="text-left leading-tight">
              <div className="flex items-center space-x-1 font-extrabold text-[11px]">
                <span>Android App</span>
                <span className="bg-white/25 text-[8px] px-1 rounded font-black">APK</span>
              </div>
              <div className="text-[9px] text-emerald-100 font-normal">Direct Mobile Install</div>
            </div>
          </div>
          <Download className="w-3.5 h-3.5 text-white" />
        </a>

        {/* Direct Windows Software & Desktop Shortcut Button */}
        <button
          onClick={onOpenInstallModal}
          title="Install Desktop App & Shortcut (कंप्यूटर पर इनस्टॉल करें)"
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-md text-xs font-bold transition transform hover:scale-[1.02] cursor-pointer ring-1 ring-amber-400/50"
        >
          <div className="flex items-center space-x-2">
            <Monitor className="w-4 h-4 text-amber-300" />
            <div className="text-left leading-tight">
              <div className="flex items-center space-x-1 font-extrabold text-[11px]">
                <span className="text-amber-200">Desktop App</span>
                <span className="bg-amber-400 text-slate-900 text-[8px] px-1 rounded font-black">PC Icon</span>
              </div>
              <div className="text-[9px] text-purple-200 font-normal">Install on Windows/PC</div>
            </div>
          </div>
          <Download className="w-3.5 h-3.5 text-white" />
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'settings' 
              ? 'bg-[#232f4b] text-white shadow-xs font-semibold' 
              : 'hover:bg-slate-800/60 text-slate-300 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Settings</span>
        </button>

        <div className="flex items-center justify-center space-x-3 text-[10px] text-slate-400 pt-1">
          <div className="flex items-center space-x-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>100% Secure</span>
          </div>
          <span>•</span>
          <div className="flex items-center space-x-1">
            <Award className="w-3 h-3 text-blue-400" />
            <span>ISO Certified</span>
          </div>
        </div>
      </div>
    </aside>

    {/* Create New Business Modal from Sidebar */}
    <CreateBusinessModal
      isOpen={isCreateBusinessModalOpen}
      onClose={() => setIsCreateBusinessModalOpen(false)}
      onCompanyCreated={(newCompany) => {
        if (newCompany && newCompany.id) {
          try {
            localStorage.setItem('mybillbook_active_company_id', String(newCompany.id));
          } catch (e) {}
        }
        fetchCompanies();
        if (newCompany && newCompany.id && onSwitchCompany) {
          onSwitchCompany(newCompany.id);
        } else {
          if (onRefreshCompany) onRefreshCompany();
          if (onRefreshDashboard) onRefreshDashboard();
        }
      }}
    />

    {/* Edit Business Name & Details Modal from Sidebar */}
    <EditBusinessModal
      isOpen={isEditBusinessModalOpen}
      company={companyToEdit || company}
      onClose={() => setIsEditBusinessModalOpen(false)}
      onUpdated={(updated) => {
        fetchCompanies();
        if (onRefreshCompany) onRefreshCompany();
        if (onRefreshDashboard) onRefreshDashboard();
      }}
    />
    </>
  );
}
