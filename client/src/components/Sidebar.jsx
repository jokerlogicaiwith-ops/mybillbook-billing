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
  FileSpreadsheet,
  Repeat,
  ScanLine,
  Users2,
  Check,
  Smartphone,
  Monitor,
  RefreshCw,
  ArrowDown,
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
  const [salesExpanded, setSalesExpanded] = useState(activeTab === 'sales');
  const [itemsExpanded, setItemsExpanded] = useState(activeTab === 'items');
  const [purchasesExpanded, setPurchasesExpanded] = useState(activeTab === 'purchases');
  const [showMoreAccounting, setShowMoreAccounting] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    if (activeTab === 'sales') setSalesExpanded(true);
    if (activeTab === 'items') setItemsExpanded(true);
    if (activeTab === 'purchases') setPurchasesExpanded(true);
  }, [activeTab]);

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

    <aside className={`w-60 bg-[#121625] text-slate-300 flex flex-col h-screen fixed left-0 top-0 select-none z-50 font-sans transition-transform duration-300 ease-in-out ${isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}`}>
      {/* 1. Business Header matching myBillBook */}
      <div className="px-4 pt-3.5 pb-2 relative">
        <div className="flex items-center justify-between gap-2">
          <div 
            onClick={() => {
              fetchCompanies();
              setCompanyDropdownOpen(!companyDropdownOpen);
            }}
            className="flex items-center space-x-3 min-w-0 flex-1 cursor-pointer group py-1 rounded-lg hover:bg-white/5 transition"
            title="Click to switch business"
          >
            {company?.logo_url ? (
              <img 
                src={company.logo_url} 
                alt="Logo" 
                className="w-9 h-9 rounded-full object-cover shrink-0" 
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#0095d9] text-white font-semibold flex items-center justify-center text-base shrink-0">
                {company?.name ? company.name.charAt(0).toUpperCase() : 'A'}
              </div>
            )}
            <div className="overflow-hidden min-w-0 flex-1">
              <div className="flex items-center space-x-1">
                <h2 className="font-semibold text-white text-[13px] tracking-wide truncate group-hover:text-sky-200 uppercase">
                  {company?.name || 'APOORV'}
                </h2>
              </div>
              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                {company?.phone || ''}
              </p>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              title="Close Menu"
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700/80 shrink-0 cursor-pointer"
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
                        title="Business & Invoice Settings"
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

      {/* 2. Main Action Button: + Create Sales Invoice ▾ matching myBillBook */}
      <div className="px-3.5 py-2 relative">
        <div className="flex rounded-md overflow-hidden bg-[#f1efff] hover:bg-white transition-colors shadow-xs">
          <button 
            onClick={() => onOpenInvoiceModal('Sales Invoices')}
            className="flex-1 py-2 px-3 text-[#26204d] font-semibold text-[12px] flex items-center justify-center space-x-1.5 hover:bg-white/80 transition border-r border-[#dcd7f7] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#3730a3] stroke-[2.2]" />
            <span>Create Sales Invoice</span>
          </button>
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="px-2.5 text-[#3730a3] hover:bg-white/80 flex items-center justify-center transition cursor-pointer"
            title="More create options"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Dropdown Menu */}
        {dropdownOpen && (
          <div className="absolute top-13 left-3.5 right-3.5 bg-white text-slate-800 rounded-lg shadow-xl py-1 z-50 text-xs font-medium border border-slate-200 animate-in fade-in slide-in-from-top-1 duration-150">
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
      <div className="flex-1 overflow-y-auto px-2.5 space-y-5 py-2 custom-scrollbar">
        {/* GENERAL Section */}
        <div>
          <div className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400/80 mb-2">
            GENERAL
          </div>
          <div className="space-y-1">
            {/* Dashboard */}
            <button
              onClick={() => handleNavTab('dashboard')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'bg-[#313358] text-white font-medium' 
                  : 'hover:bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <LayoutDashboard className={`w-4 h-4 ${activeTab === 'dashboard' ? 'text-white' : 'text-slate-400'}`} />
                <span>Dashboard</span>
              </div>
            </button>

            {/* Parties */}
            <button
              onClick={() => handleNavTab('parties')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
                activeTab === 'parties' 
                  ? 'bg-[#313358] text-white font-medium' 
                  : 'hover:bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Users className={`w-4 h-4 ${activeTab === 'parties' ? 'text-white' : 'text-slate-400'}`} />
                <span>Parties</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Items (Accordion with Chevron) */}
            <div>
              <button
                onClick={() => {
                  setItemsExpanded(!itemsExpanded);
                  setActiveTab('items');
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
                  activeTab === 'items'
                    ? 'bg-[#313358] text-white font-medium' 
                    : 'hover:bg-white/5 text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Boxes className={`w-4 h-4 ${activeTab === 'items' ? 'text-white' : 'text-slate-400'}`} />
                  <span>Items</span>
                </div>
                {itemsExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {itemsExpanded && (
                <div className="mt-1 ml-4 pl-3 border-l border-slate-700/60 space-y-0.5 animate-in fade-in duration-150">
                  {itemsSubmenuItems.map((sub) => {
                    const isSelected = activeTab === 'items' && itemsSubTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        onClick={() => handleSelectItemsSubItem(sub.id)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-[#252a48] text-white font-medium'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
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
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
                  activeTab === 'sales'
                    ? 'bg-[#313358] text-white font-medium' 
                    : 'hover:bg-white/5 text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Tag className={`w-4 h-4 ${activeTab === 'sales' ? 'text-white' : 'text-slate-400'}`} />
                  <span>Sales</span>
                </div>
                {salesExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {salesExpanded && (
                <div className="space-y-0.5 my-1">
                  {salesSubmenuItems.map((sub) => {
                    const isSubActive = activeTab === 'sales' && salesSubTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        onClick={() => handleSelectSalesSubItem(sub.id)}
                        className={`w-full flex items-center justify-between pl-9 pr-3 py-1.5 rounded-lg text-xs transition-all ${
                          isSubActive 
                            ? 'bg-[#252a48] text-white font-medium' 
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <span className="truncate">{sub.label}</span>
                        {sub.hasAiBadge && (
                          <span className="inline-flex items-center space-x-0.5 bg-[#ea580c] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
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

            {/* Purchases (Accordion with Chevron) */}
            <div>
              <button
                onClick={() => {
                  setPurchasesExpanded(!purchasesExpanded);
                  setActiveTab('purchases');
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
                  activeTab === 'purchases'
                    ? 'bg-[#313358] text-white font-medium' 
                    : 'hover:bg-white/5 text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <ShoppingBag className={`w-4 h-4 ${activeTab === 'purchases' ? 'text-white' : 'text-slate-400'}`} />
                  <span>Purchases</span>
                </div>
                {purchasesExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {purchasesExpanded && (
                <div className="space-y-0.5 my-1">
                  {purchasesSubmenuItems.map((sub) => {
                    const isSubActive = activeTab === 'purchases' && purchasesSubTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        onClick={() => handleSelectPurchasesSubItem(sub.id)}
                        className={`w-full flex items-center justify-between pl-9 pr-3 py-1.5 rounded-lg text-xs transition-all ${
                          isSubActive 
                            ? 'bg-[#252a48] text-white font-medium' 
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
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
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
                activeTab === 'reports' 
                  ? 'bg-[#313358] text-white font-medium' 
                  : 'hover:bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <BarChart3 className={`w-4 h-4 ${activeTab === 'reports' ? 'text-white' : 'text-slate-400'}`} />
                <span>Reports</span>
              </div>
            </button>
          </div>
        </div>

        {/* ACCOUNTING SOLUTIONS Section */}
        <div>
          <div className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400/80 mb-2">
            ACCOUNTING SOLUTIONS
          </div>
          <div className="space-y-1">
            {/* MyCashFlo */}
            <button
              onClick={() => handleNavTab('mycashflo')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
                activeTab === 'mycashflo' 
                  ? 'bg-[#313358] text-white font-medium' 
                  : 'hover:bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <RefreshCw className={`w-4 h-4 ${activeTab === 'mycashflo' ? 'text-white' : 'text-slate-400'}`} />
                <span>MyCashFlo</span>
              </div>
              <span className="bg-[#f43f5e] text-white text-[10px] font-semibold px-2 py-0.5 rounded-full leading-none">
                New
              </span>
            </button>

            {/* Cash & Bank */}
            <button
              onClick={() => handleNavTab('cash-bank')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
                activeTab === 'cash-bank' 
                  ? 'bg-[#313358] text-white font-medium' 
                  : 'hover:bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Building2 className={`w-4 h-4 ${activeTab === 'cash-bank' ? 'text-white' : 'text-slate-400'}`} />
                <span>Cash & Bank</span>
              </div>
            </button>

            {/* E-Invoicing */}
            <button
              onClick={() => handleNavTab('e-invoicing')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
                activeTab === 'e-invoicing' 
                  ? 'bg-[#313358] text-white font-medium' 
                  : 'hover:bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <FileSpreadsheet className={`w-4 h-4 ${activeTab === 'e-invoicing' ? 'text-white' : 'text-slate-400'}`} />
                <span>E-Invoicing</span>
              </div>
            </button>

            {/* Scroll for more options pill */}
            <div className="pt-2 px-2 flex justify-center">
              <button
                onClick={() => setShowMoreAccounting(!showMoreAccounting)}
                className="py-1.5 px-3.5 rounded-full bg-[#24293d] hover:bg-[#2d334d] text-[11px] font-medium text-slate-200 flex items-center justify-center space-x-1.5 transition cursor-pointer"
              >
                <span>Scroll for more options</span>
                <ArrowDown className={`w-3 h-3 text-slate-300 transition-transform ${showMoreAccounting ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {showMoreAccounting && (
              <div className="space-y-1 pt-2 animate-in fade-in duration-150">
                <button
                  onClick={() => handleNavTab('staff')}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs ${
                    activeTab === 'staff' ? 'bg-[#313358] text-white font-medium' : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Users2 className="w-3.5 h-3.5" />
                    <span>Staff & Users</span>
                  </div>
                </button>
                {currentUser && !currentUser.is_admin && (
                  <button
                    onClick={() => handleNavTab('staff-portal')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs ${
                      activeTab === 'staff-portal' ? 'bg-[#313358] text-white font-medium' : 'text-indigo-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Award className="w-3.5 h-3.5 text-amber-400" />
                      <span>My Commission ({currentUser.commission_rate}%)</span>
                    </div>
                  </button>
                )}
                <button
                  onClick={() => handleNavTab('automated-bills')}
                  className="w-full flex items-center space-x-3 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5"
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span>Automated Bills</span>
                </button>
                <button
                  onClick={() => handleNavTab('pos-billing')}
                  className="w-full flex items-center space-x-3 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5"
                >
                  <ScanLine className="w-3.5 h-3.5" />
                  <span>POS Billing</span>
                </button>
                <a
                  href="./vsrm-shop.apk?v=2"
                  download="VSRM-Shop.apk"
                  className="w-full flex items-center space-x-3 px-3 py-1.5 rounded-lg text-xs text-emerald-400 hover:text-emerald-300 hover:bg-white/5"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Android App (APK)</span>
                </a>
                <button
                  onClick={onOpenInstallModal}
                  className="w-full flex items-center space-x-3 px-3 py-1.5 rounded-lg text-xs text-indigo-300 hover:text-white hover:bg-white/5"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop App (PC)</span>
                </button>
                <button
                  onClick={onOpenLoginModal}
                  className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5"
                >
                  <span className="truncate">User: {currentUser?.name || 'Admin'}</span>
                  <span className="text-[10px] text-indigo-400 font-semibold">Switch</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. Bottom Pinned Items: Settings & Security Badges matching myBillBook */}
      <div className="px-3 py-2.5 border-t border-slate-800/70 bg-[#121625] space-y-2">
        <button
          onClick={() => handleNavTab('settings')}
          className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
            activeTab === 'settings' 
              ? 'bg-[#313358] text-white font-medium' 
              : 'hover:bg-white/5 text-slate-300 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Settings</span>
        </button>

        <div className="flex items-center justify-center space-x-4 text-[10px] text-slate-400 pt-1 pb-0.5">
          <div className="flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            <span>100% Secure</span>
          </div>
          <div className="flex items-center space-x-1">
            <Award className="w-3.5 h-3.5 text-slate-400" />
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
      onUpdated={() => {
        fetchCompanies();
        if (onRefreshCompany) onRefreshCompany();
        if (onRefreshDashboard) onRefreshDashboard();
      }}
    />
    </>
  );
}
