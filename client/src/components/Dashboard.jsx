import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowDown, 
  ArrowUp, 
  ArrowUpRight,
  Building2, 
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle2,
  Sparkles,
  PhoneCall,
  ArrowRight,
  MoreVertical,
  ChevronRight,
  ChevronDown,
  Crown,
  X,
  Plus,
  MessageCircle,
  Settings,
  Users,
  Smartphone,
  LogIn
} from 'lucide-react';

export default function Dashboard({ 
  dashboardData, 
  loading, 
  onRefresh, 
  onOpenInvoiceModal,
  onViewInvoice,
  setActiveTab,
  company,
  onToggleMobileSidebar,
  onOpenLoginModal
}) {
  const [hideAmounts, setHideAmounts] = useState(false);
  const [showMobileBanner, setShowMobileBanner] = useState(true);
  const [showMoreStats, setShowMoreStats] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const formatCurrency = (val) => {
    if (hideAmounts) return '₹ ••••••';
    const num = Math.round(Number(val) || 0);
    return '₹ ' + num.toLocaleString('en-IN');
  };

  const formatCompactINR = (val) => {
    if (hideAmounts) return '₹ •••••';
    const num = Number(val) || 0;
    if (num >= 10000000) {
      return `₹ ${(num / 10000000).toFixed(2)} Cr`;
    }
    if (num >= 100000) {
      return `₹ ${(num / 100000).toFixed(2)} L`;
    }
    return '₹ ' + Math.round(num).toLocaleString('en-IN');
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const currentTimestamp = () => {
    if (dashboardData?.lastUpdated) return dashboardData.lastUpdated;
    const now = new Date();
    return now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }) + ' | ' + now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const shareTransactionOnWhatsApp = (e, txn) => {
    e.stopPropagation();
    const msg = `Namaste ${txn.party_name},\nYour ${txn.type} #${txn.txn_no} for ${formatCurrency(txn.amount)} (${formatDate(txn.date)}) is ready.\nThank you! - ${company?.name || 'APOORV'}`;
    const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {/* ==================== MOBILE APP VIEW (< 768px) ==================== */}
      <div className="md:hidden bg-[#f4f5f9] min-h-screen pb-32 text-slate-900">
        {/* 1. Mobile Top Bar matching myBillBook Android App */}
        <div className="bg-white px-4 py-3 flex items-center justify-between sticky top-0 z-20 border-b border-slate-100">
          <div 
            onClick={onToggleMobileSidebar}
            className="flex items-center space-x-3 cursor-pointer min-w-0"
          >
            <div className="w-9 h-9 rounded-full bg-[#7c3aed] text-white font-semibold flex items-center justify-center text-base shrink-0">
              {company?.name ? company.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <h1 className="text-[17px] font-semibold text-slate-900 tracking-wide uppercase truncate">
              {company?.name || 'APOORV'}
            </h1>
          </div>

          <div className="relative" ref={mobileMenuRef}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="p-1.5 text-slate-600 hover:text-slate-900 rounded-full hover:bg-slate-100 cursor-pointer"
              aria-label="More options"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {mobileMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs">
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); if (onToggleMobileSidebar) onToggleMobileSidebar(); }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 text-slate-700 flex items-center space-x-2.5"
                >
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  <span>Switch Business / Menu</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); setActiveTab('staff'); }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 text-slate-700 flex items-center space-x-2.5"
                >
                  <Users className="w-4 h-4 text-slate-500" />
                  <span>Staff &amp; Users</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); if (onOpenLoginModal) onOpenLoginModal(); }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 text-slate-700 flex items-center space-x-2.5"
                >
                  <LogIn className="w-4 h-4 text-slate-500" />
                  <span>Switch Staff / Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); setActiveTab('settings'); }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 text-slate-700 flex items-center space-x-2.5"
                >
                  <Settings className="w-4 h-4 text-slate-500" />
                  <span>Business Settings</span>
                </button>
                <a
                  href="./vsrm-shop.apk?v=2"
                  download="VSRM-Shop.apk"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 text-emerald-700 flex items-center space-x-2.5"
                >
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                  <span>Download Android APK</span>
                </a>
              </div>
            )}
          </div>
        </div>

        {/* 2. Top White Section: Promo Banner + To Collect / To Pay + More */}
        <div className="bg-white px-4 pt-2 pb-3 space-y-3">
          {showMobileBanner && (
            <div className="relative rounded-xl border border-sky-200/80 bg-gradient-to-r from-[#e5f2ff] via-[#eff7ff] to-[#d9ecff] p-3.5 flex items-center justify-between gap-2 shadow-2xs">
              <button
                type="button"
                onClick={() => setShowMobileBanner(false)}
                className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-600 shadow-xs"
                aria-label="Close banner"
              >
                <X className="w-3 h-3" />
              </button>

              <div className="max-w-[66%] space-y-2">
                <p className="text-[12px] font-bold text-slate-900 leading-snug">
                  Manage staff with attendance &amp; live field activity
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('staff')}
                  className="inline-flex items-center space-x-1 bg-white text-slate-900 text-[11px] font-semibold px-3 py-1 rounded-full shadow-xs"
                >
                  <span>Manage Staff Now</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="w-16 h-16 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 72 72" className="w-full h-full">
                  <rect x="20" y="6" width="32" height="58" rx="5" fill="#1e293b" />
                  <rect x="23" y="10" width="26" height="50" rx="3" fill="#ffffff" />
                  <rect x="23" y="10" width="26" height="8" rx="2" fill="#2563eb" />
                  <rect x="26" y="22" width="20" height="8" rx="1.5" fill="#dbeafe" />
                  <rect x="26" y="33" width="20" height="10" rx="1.5" fill="#f1f5f9" />
                  <rect x="26" y="46" width="20" height="10" rx="1.5" fill="#ecfdf5" />
                </svg>
              </div>
            </div>
          )}

          {/* 2-Column Stat Cards: To Collect & To Pay */}
          <div className="grid grid-cols-2 gap-3">
            <div
              onClick={() => setActiveTab('parties')}
              className="bg-[#eefaf2] border border-[#cdeed8] rounded-xl px-3.5 py-3 flex items-center justify-between cursor-pointer active:scale-[0.99] transition"
            >
              <div className="min-w-0">
                <div className="text-[16px] font-bold text-slate-900 tracking-tight truncate">
                  {formatCompactINR(dashboardData?.toCollect ?? 0)}
                </div>
                <div className="text-[12px] font-medium text-[#16a34a] flex items-center space-x-1 mt-1">
                  <span>To Collect</span>
                  <ArrowDown className="w-3 h-3 stroke-[2.5]" />
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            <div
              onClick={() => setActiveTab('purchases')}
              className="bg-[#fef2f2] border border-[#f9d5d8] rounded-xl px-3.5 py-3 flex items-center justify-between cursor-pointer active:scale-[0.99] transition"
            >
              <div className="min-w-0">
                <div className="text-[16px] font-bold text-slate-900 tracking-tight truncate">
                  {formatCompactINR(dashboardData?.toPay ?? 0)}
                </div>
                <div className="text-[12px] font-medium text-[#dc2626] flex items-center space-x-1 mt-1">
                  <span>To Pay</span>
                  <ArrowUp className="w-3 h-3 stroke-[2.5]" />
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
          </div>

          {showMoreStats && (
            <div
              onClick={() => setActiveTab('cash-bank')}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-3 flex items-center justify-between cursor-pointer"
            >
              <div>
                <div className="text-[15px] font-bold text-slate-900">
                  {formatCurrency(dashboardData?.totalBank ?? 0)}
                </div>
                <div className="text-[11px] font-medium text-slate-600 flex items-center space-x-1 mt-0.5">
                  <Building2 className="w-3 h-3" />
                  <span>Total Cash + Bank Balance</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          )}

          <div className="flex justify-center pt-0.5">
            <button
              type="button"
              onClick={() => setShowMoreStats(prev => !prev)}
              className="inline-flex items-center space-x-1 text-[12px] font-semibold text-slate-700 py-0.5 px-2 cursor-pointer"
            >
              <span>{showMoreStats ? 'Less' : 'More'}</span>
              <ArrowDown className={`w-3.5 h-3.5 transition-transform ${showMoreStats ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* 3. Plan Strip */}
        <div
          onClick={() => setActiveTab('settings')}
          className="mt-2 bg-white px-4 py-3.5 flex items-center justify-between border-y border-slate-200/70 cursor-pointer active:bg-slate-50"
        >
          <div className="flex items-center space-x-3">
            <Crown className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0" />
            <span className="text-[13px] font-semibold text-slate-800">
              VSRM Shop Subscription Plan
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-[#4f46e5]" />
        </div>

        {/* 4. Discover Carousel */}
        <div className="mt-2 bg-white px-4 py-3.5 border-y border-slate-200/70 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-slate-700">Discover</h2>
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className="text-[11px] font-bold text-[#4f46e5] inline-flex items-center space-x-0.5"
            >
              <span>MORE FOR YOU</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex space-x-3 overflow-x-auto pb-1">
            {/* Discover Card 1: Scan & Record */}
            <div
              onClick={() => setActiveTab('purchases')}
              className="min-w-[146px] bg-white border border-slate-200 rounded-xl p-2 shrink-0 shadow-2xs cursor-pointer"
            >
              <div className="h-20 rounded-lg bg-gradient-to-br from-[#e9e3ff] to-[#dcd3ff] flex items-center justify-center relative overflow-hidden">
                <div className="w-12 h-14 bg-white rounded shadow-xs border border-indigo-100 p-1.5 space-y-1">
                  <div className="h-1.5 bg-indigo-200 rounded w-3/4"></div>
                  <div className="h-1 bg-slate-200 rounded w-full"></div>
                  <div className="h-1 bg-slate-200 rounded w-5/6"></div>
                  <div className="h-1 bg-indigo-400 rounded w-full mt-2"></div>
                </div>
              </div>
              <div className="mt-2 px-0.5">
                <div className="text-[13px] font-semibold text-slate-900 truncate">Scan &amp; Record</div>
                <div className="text-[11px] text-slate-500 truncate">10 mins saved / bill</div>
              </div>
            </div>

            {/* Discover Card 2: Online Payments */}
            <div
              onClick={() => setActiveTab('ai-collections')}
              className="min-w-[146px] bg-white border border-slate-200 rounded-xl p-2 shrink-0 shadow-2xs cursor-pointer"
            >
              <div className="h-20 rounded-lg bg-gradient-to-br from-[#e2f6ea] to-[#ccf0db] flex items-center justify-center relative overflow-hidden">
                <div className="flex items-center space-x-1">
                  <span className="bg-white text-[9px] font-bold text-slate-700 px-1.5 py-0.5 rounded shadow-2xs">G Pay</span>
                  <span className="bg-white text-[9px] font-bold text-sky-600 px-1.5 py-0.5 rounded shadow-2xs">UPI</span>
                </div>
              </div>
              <div className="mt-2 px-0.5">
                <div className="text-[13px] font-semibold text-slate-900 truncate">Online Payments</div>
                <div className="text-[11px] text-slate-500 truncate">Collect via any UPI...</div>
              </div>
            </div>

            {/* Discover Card 3: Invoice */}
            <div
              onClick={() => setActiveTab('sales')}
              className="min-w-[146px] bg-white border border-slate-200 rounded-xl p-2 shrink-0 shadow-2xs cursor-pointer"
            >
              <div className="h-20 rounded-lg bg-gradient-to-br from-[#fff0e0] to-[#ffe1c4] flex items-center justify-center relative overflow-hidden">
                <div className="w-12 h-14 bg-white rounded shadow-xs border border-orange-100 p-1.5 space-y-1">
                  <div className="h-2 bg-orange-400 rounded w-full"></div>
                  <div className="h-1 bg-slate-200 rounded w-full"></div>
                  <div className="h-1 bg-slate-200 rounded w-4/5"></div>
                </div>
              </div>
              <div className="mt-2 px-0.5">
                <div className="text-[13px] font-semibold text-slate-900 truncate">Invoice</div>
                <div className="text-[11px] text-slate-500 truncate">8 new designs</div>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Recent Transactions Cards */}
        <div className="mt-2 bg-white px-4 py-3.5 border-t border-slate-200/70 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-slate-700">Recent Transactions</h2>
            <button
              type="button"
              onClick={() => setActiveTab('sales')}
              className="text-[11px] font-bold text-[#4f46e5] inline-flex items-center space-x-0.5"
            >
              <span>VIEW ALL</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {dashboardData?.latestTransactions && dashboardData.latestTransactions.length > 0 ? (
              dashboardData.latestTransactions.slice(0, 6).map((txn) => (
                <div
                  key={txn.id}
                  onClick={() => onViewInvoice(txn.id)}
                  className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs space-y-2 cursor-pointer active:bg-slate-50"
                >
                  <div className="text-[13px] font-semibold text-slate-900 uppercase truncate">
                    {txn.party_name}
                  </div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-slate-500">
                      {txn.type} #{txn.txn_no}
                    </span>
                    <span className="font-bold text-slate-900 text-[13px]">
                      {formatCurrency(txn.amount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">{formatDate(txn.date)}</span>
                    <span className="border border-slate-200 text-slate-500 px-2 py-0.5 rounded text-[10px]">
                      {txn.status || 'Open'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={(e) => shareTransactionOnWhatsApp(e, txn)}
                      className="inline-flex items-center space-x-1.5 text-[12px] font-semibold text-[#059669]"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Share Payment Link</span>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                No recent transactions yet. Tap &quot;+ Bill / Invoice&quot; below!
              </div>
            )}
          </div>
        </div>

        {/* 6. Floating Action Buttons above Mobile Bottom Nav */}
        <div className="fixed bottom-16 left-0 right-0 px-3 flex items-center justify-between gap-2 z-30 pointer-events-none">
          <button
            type="button"
            onClick={() => onOpenInvoiceModal('Payment In')}
            className="pointer-events-auto bg-[#282b44] hover:bg-[#1e2136] text-white text-[12px] font-semibold px-4 py-2.5 rounded-full shadow-lg cursor-pointer"
          >
            Received Payment
          </button>

          <button
            type="button"
            onClick={() => onOpenInvoiceModal('Sales Invoices')}
            aria-label="Quick Create"
            className="pointer-events-auto w-11 h-11 rounded-full bg-[#6cb87e] hover:bg-[#5aa76c] text-white flex items-center justify-center shadow-lg cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>

          <button
            type="button"
            onClick={() => onOpenInvoiceModal('Sales Invoices')}
            className="pointer-events-auto bg-[#4f46e5] hover:bg-[#4338ca] text-white text-[12px] font-semibold px-4 py-2.5 rounded-full shadow-lg cursor-pointer"
          >
            + Bill / Invoice
          </button>
        </div>
      </div>

      {/* ==================== DESKTOP WEB VIEW (>= 768px) ==================== */}
      <div className="hidden md:block p-4 sm:p-5 space-y-4 max-w-[1400px] mx-auto w-full overflow-x-hidden">
        {/* 1. Top Slim Status Banner matching myBillBook layout */}
        <div className="bg-gradient-to-r from-[#0f766e] to-[#0d9488] text-white rounded-lg px-5 py-3 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
            <span className="font-semibold text-[13px] tracking-wide">
              Lifetime Free Plan Active &bull; GST Billing, Inventory &amp; Accounts Ready!
            </span>
          </div>
          <button 
            type="button"
            onClick={() => onOpenInvoiceModal('Sales Invoices')}
            className="px-5 py-1.5 bg-white text-slate-900 font-semibold rounded-md text-xs hover:bg-slate-50 transition shadow-xs whitespace-nowrap cursor-pointer"
          >
            + Create Sales Invoice
          </button>
        </div>

        {/* 2. Three Feature Promo Cards matching myBillBook */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Unable to manage inventory? */}
          <div 
            onClick={() => setActiveTab('purchases')}
            className="bg-gradient-to-br from-[#fef7ee] via-[#fffaf3] to-white border border-[#f5e6d3] rounded-lg p-4 flex items-center justify-between gap-3 hover:shadow-sm transition cursor-pointer overflow-hidden relative min-h-[126px]"
          >
            <div className="flex flex-col justify-between h-full z-10 max-w-[65%]">
              <div>
                <h4 className="font-semibold text-slate-800 text-[13px] leading-snug">
                  Unable to manage inventory?
                </h4>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                  Scan bills now. Convert them to purchases anytime later.
                </p>
              </div>
              <div className="mt-3 inline-flex items-center space-x-1 text-[12px] font-semibold text-[#c2410c]">
                <span>Scan and Record Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="w-24 h-24 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 96 96" className="w-full h-full">
                <circle cx="48" cy="64" r="28" fill="#f3dfc6" opacity="0.7" />
                <rect x="28" y="54" width="38" height="22" rx="2" fill="#ffffff" stroke="#e2cbb0" strokeWidth="1.2" transform="rotate(-10 47 65)" />
                <line x1="34" y1="60" x2="58" y2="56" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
                <line x1="35" y1="66" x2="54" y2="63" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
                <rect x="44" y="10" width="32" height="54" rx="5" fill="#1e293b" />
                <rect x="46.5" y="14" width="27" height="46" rx="3" fill="#ffffff" />
                <rect x="50" y="19" width="20" height="22" rx="2" fill="#dcfce7" />
                <line x1="48" y1="30" x2="72" y2="30" stroke="#22c55e" strokeWidth="1.5" />
                <rect x="50" y="45" width="20" height="5" rx="1.5" fill="#fb923c" />
              </svg>
            </div>
          </div>

          {/* Card 2: My Number, My Business */}
          <div 
            onClick={() => setActiveTab('parties')}
            className="bg-gradient-to-br from-[#eefbf3] via-[#f6fcf8] to-white border border-[#d6f2e2] rounded-lg p-4 flex items-center justify-between gap-3 hover:shadow-sm transition cursor-pointer overflow-hidden relative min-h-[126px]"
          >
            <div className="flex flex-col justify-between h-full z-10 max-w-[65%]">
              <div>
                <h4 className="font-semibold text-slate-800 text-[13px] leading-snug">
                  My Number, My Business
                </h4>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                  Send Invoices, reminders &amp; receipt from your own WhatsApp
                </p>
              </div>
              <div className="mt-3 inline-flex items-center space-x-1 text-[12px] font-semibold text-[#047857]">
                <span>Send Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="w-24 h-24 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 96 96" className="w-full h-full">
                <rect x="38" y="10" width="40" height="72" rx="6" fill="#0f172a" />
                <rect x="41" y="15" width="34" height="62" rx="3" fill="#ecfdf5" />
                <rect x="41" y="15" width="34" height="11" rx="2" fill="#065f46" />
                <circle cx="47" cy="20.5" r="3" fill="#34d399" />
                <rect x="52" y="19" width="16" height="3" rx="1" fill="#ffffff" opacity="0.8" />
                <rect x="45" y="31" width="24" height="14" rx="2" fill="#ffffff" stroke="#a7f3d0" strokeWidth="1" />
                <rect x="49" y="50" width="22" height="12" rx="2" fill="#d1fae5" />
                <circle cx="24" cy="48" r="10" fill="#22c55e" />
                <path d="M20 48c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5-2 4.5-4.5 4.5l-3.5 1 1-3.2c-.6-.7-1-1.5-1-2.3z" fill="#ffffff" />
              </svg>
            </div>
          </div>

          {/* Card 3: Manage Staff Smarter */}
          <div 
            onClick={() => setActiveTab('staff')}
            className="bg-gradient-to-br from-[#edf6ff] via-[#f5faff] to-white border border-[#d6e8fd] rounded-lg p-4 flex items-center justify-between gap-3 hover:shadow-sm transition cursor-pointer overflow-hidden relative min-h-[126px]"
          >
            <div className="flex flex-col justify-between h-full z-10 max-w-[65%]">
              <div>
                <h4 className="font-semibold text-slate-800 text-[13px] leading-snug">
                  Manage Staff Smarter
                </h4>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                  Track Staff&apos;s attendance, live location, orders and field activity.
                </p>
              </div>
              <div className="mt-3 inline-flex items-center space-x-1 text-[12px] font-semibold text-[#0284c7]">
                <span>Manage Staff Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="w-24 h-24 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 96 96" className="w-full h-full">
                <rect x="36" y="10" width="40" height="72" rx="6" fill="#1e293b" />
                <rect x="39" y="15" width="34" height="62" rx="3" fill="#ffffff" />
                <rect x="39" y="15" width="34" height="10" rx="2" fill="#2563eb" />
                <rect x="43" y="30" width="12" height="12" rx="2" fill="#eff6ff" />
                <rect x="57" y="30" width="12" height="12" rx="2" fill="#eff6ff" />
                <rect x="43" y="45" width="26" height="8" rx="2" fill="#dbeafe" />
                <rect x="43" y="56" width="26" height="14" rx="2" fill="#f1f5f9" />
                <circle cx="24" cy="52" r="9" fill="#ef4444" opacity="0.15" />
                <path d="M24 44a5 5 0 0 0-5 5c0 3.7 5 9 5 9s5-5.3 5-9a5 5 0 0 0-5-5zm0 6.8a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6z" fill="#ef4444" />
              </svg>
            </div>
          </div>
        </div>

        {/* 3. Business Overview Section */}
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <h2 className="text-[15px] font-semibold text-slate-700">Business Overview</h2>
              <button
                type="button"
                onClick={() => setHideAmounts(!hideAmounts)}
                title={hideAmounts ? 'Show amounts' : 'Hide amounts'}
                className="p-1 text-slate-400 hover:text-slate-600 rounded transition cursor-pointer"
              >
                {hideAmounts ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center space-x-2">
              <span className="bg-slate-100 text-slate-500 text-[11px] px-2.5 py-1 rounded-md">
                Last updated: {currentTimestamp()}
              </span>
              <button 
                type="button"
                onClick={onRefresh}
                className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-md transition cursor-pointer"
                title="Refresh Stats"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div 
              onClick={() => setActiveTab('parties')}
              className="bg-gradient-to-r from-[#eaf8ef] via-[#f4fcf7] to-white border border-[#dcfce7] rounded-lg px-5 py-4 hover:shadow-xs cursor-pointer transition group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-[12px] font-medium text-[#16a34a]">
                  <ArrowDown className="w-3.5 h-3.5 stroke-[2.2]" />
                  <span>To Collect</span>
                </div>
                <div className="w-6 h-6 rounded-full bg-slate-100/90 group-hover:bg-emerald-100 flex items-center justify-center text-slate-400 group-hover:text-emerald-600 transition">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-3 text-[22px] font-bold text-slate-900 tracking-tight">
                {formatCurrency(dashboardData?.toCollect ?? 0)}
              </div>
            </div>

            <div 
              onClick={() => setActiveTab('purchases')}
              className="bg-gradient-to-r from-[#fef1f2] via-[#fff7f7] to-white border border-[#ffe4e6] rounded-lg px-5 py-4 hover:shadow-xs cursor-pointer transition group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-[12px] font-medium text-[#dc2626]">
                  <ArrowUp className="w-3.5 h-3.5 stroke-[2.2]" />
                  <span>To Pay</span>
                </div>
                <div className="w-6 h-6 rounded-full bg-slate-100/90 group-hover:bg-rose-100 flex items-center justify-center text-slate-400 group-hover:text-rose-600 transition">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-3 text-[22px] font-bold text-slate-900 tracking-tight">
                {formatCurrency(dashboardData?.toPay ?? 0)}
              </div>
            </div>

            <div 
              onClick={() => setActiveTab('cash-bank')}
              className="bg-gradient-to-r from-[#f8fafc] to-white border border-slate-200 rounded-lg px-5 py-4 hover:shadow-xs cursor-pointer transition group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-[12px] font-medium text-slate-600">
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Total Cash + Bank Balance</span>
                </div>
                <div className="w-6 h-6 rounded-full bg-slate-100/90 group-hover:bg-blue-100 flex items-center justify-center text-slate-400 group-hover:text-blue-600 transition">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-3 text-[22px] font-bold text-slate-900 tracking-tight">
                {formatCurrency(dashboardData?.totalBank ?? 0)}
              </div>
            </div>
          </div>
        </div>

        {/* 4. Bottom 2-Column Layout: Latest Transactions + AI Calling Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between">
            <div>
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-semibold text-slate-700 text-[13px]">Latest Transactions</h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f8f9fb] text-slate-500 font-semibold uppercase tracking-wide text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4">Date</th>
                      <th className="py-2.5 px-4">Type</th>
                      <th className="py-2.5 px-4">Txn No</th>
                      <th className="py-2.5 px-4">Party Name</th>
                      <th className="py-2.5 px-4">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {dashboardData?.latestTransactions && dashboardData.latestTransactions.length > 0 ? (
                      dashboardData.latestTransactions.slice(0, 6).map((txn) => (
                        <tr 
                          key={txn.id} 
                          onClick={() => onViewInvoice(txn.id)}
                          className="hover:bg-slate-50/90 transition cursor-pointer"
                        >
                          <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                            {formatDate(txn.date)}
                          </td>
                          <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                            {txn.type}
                          </td>
                          <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                            {txn.txn_no}
                          </td>
                          <td className="py-3 px-4 text-slate-800 font-medium max-w-[200px] truncate uppercase">
                            {txn.party_name}
                          </td>
                          <td className="py-3 px-4 text-slate-800 font-medium whitespace-nowrap">
                            {formatCurrency(txn.amount)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="py-10 text-center text-slate-400">
                          No transactions found. Click &quot;+ Create Sales Invoice&quot; to add your first bill!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="py-2.5 bg-white border-t border-slate-100 text-center">
              <button 
                type="button"
                onClick={() => setActiveTab('sales')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 inline-flex items-center space-x-1 cursor-pointer"
              >
                <span>See All Transactions</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between relative">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <PhoneCall className="w-4 h-4 text-emerald-600" />
                <h3 className="font-semibold text-slate-800 text-[13px]">AI Calling For Pending Dues</h3>
              </div>
              <span className="bg-[#dcfce7] text-[#15803d] text-[10px] font-semibold px-2 py-0.5 rounded">
                New
              </span>
            </div>

            <div className="m-3 rounded-lg bg-gradient-to-b from-[#effaf3] to-[#d9f3e3] p-4 flex-1 flex flex-col justify-between relative overflow-hidden min-h-[210px]">
              <div className="bg-[#c8f1d9] text-[#065f46] text-[11px] font-semibold px-3 py-1.5 rounded-md text-center">
                Shares bank details and invoice on WhatsApp
              </div>

              <div className="mt-3 flex items-end justify-between gap-2 relative">
                <div className="bg-white rounded-xl border border-emerald-200 shadow-xs p-3 w-full max-w-[210px] ml-auto space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5">
                      <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-700">
                        P
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-slate-800 leading-none">Party</div>
                        <div className="text-[8px] text-emerald-600">WhatsApp</div>
                      </div>
                    </div>
                    <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-bold">
                      ✓
                    </div>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2 space-y-1 border border-slate-100">
                    <div className="flex items-center justify-between text-[9px] text-slate-600">
                      <span>Bank details</span>
                      <span className="font-semibold text-slate-800">****4321</span>
                    </div>
                    <div className="flex items-center justify-between text-[9px] text-slate-600">
                      <span>Invoice PDF</span>
                      <span className="text-emerald-600 font-semibold">Attached</span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('ai-collections')}
                className="mt-3 self-end bg-gradient-to-r from-[#7c3aed] to-[#6366f1] hover:from-[#6d28d9] hover:to-[#4f46e5] text-white text-xs font-semibold px-3.5 py-2 rounded-full shadow-lg flex items-center space-x-1.5 transition transform hover:scale-[1.02] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                <span>New: Online Payments</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
