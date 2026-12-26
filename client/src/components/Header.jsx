import React, { useState, useRef, useEffect } from 'react';
import { 
  Megaphone, 
  Gift, 
  Users, 
  MessageCircle, 
  Monitor,
  Keyboard,
  Menu,
  Smartphone,
  LogIn
} from 'lucide-react';

export default function Header({ 
  title, 
  onOpenInvoiceModal, 
  onSelectTab,
  currentUser,
  onOpenLoginModal,
  onToggleMobileSidebar,
  onOpenInstallModal
}) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const showQuickToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
      {toastMsg && (
        <div className="fixed top-16 right-6 bg-slate-900 text-white text-xs font-medium px-3.5 py-2 rounded-lg shadow-lg z-50 animate-in fade-in duration-150">
          {toastMsg}
        </div>
      )}

      <div className="flex items-center space-x-3">
        {onToggleMobileSidebar && (
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            title="Open Menu"
            className="lg:hidden p-1.5 -ml-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <h1 className="text-[17px] font-semibold text-slate-800 tracking-tight truncate">{title}</h1>
      </div>

      {/* Right Icons matching myBillBook exact order & minimal outline style */}
      <div className="flex items-center space-x-1 sm:space-x-2">
        <button 
          type="button"
          onClick={onOpenInstallModal}
          title="Install Desktop App"
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition cursor-pointer"
        >
          <Monitor className="w-[18px] h-[18px] stroke-[1.75]" />
        </button>

        <button 
          type="button"
          onClick={() => showQuickToast('All systems active • Lifetime Plan Enabled')}
          title="Announcements" 
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition cursor-pointer"
        >
          <Megaphone className="w-[18px] h-[18px] stroke-[1.75]" />
        </button>

        <a 
          href="./vsrm-shop.apk?v=2"
          download="VSRM-Shop.apk"
          title="Download Android App (APK)" 
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition cursor-pointer"
        >
          <Gift className="w-[18px] h-[18px] stroke-[1.75]" />
        </a>

        <div className="relative" ref={userMenuRef}>
          <button 
            type="button"
            title="Staff & User Account" 
            onClick={() => setUserMenuOpen(prev => !prev)}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition cursor-pointer"
          >
            <Users className="w-[18px] h-[18px] stroke-[1.75]" />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs animate-in fade-in duration-150">
              <div className="px-3 py-1.5 border-b border-slate-100">
                <div className="font-semibold text-slate-900 truncate">{currentUser?.name || 'Admin (Owner)'}</div>
                <div className="text-[11px] text-slate-500">
                  {currentUser?.is_admin ? 'Owner / Admin' : `${currentUser?.role || 'Staff'} • ${currentUser?.commission_rate || 0}%`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  if (onSelectTab) onSelectTab('staff');
                }}
                className="w-full text-left px-3 py-2 hover:bg-slate-50 text-slate-700 flex items-center space-x-2 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-slate-500" />
                <span>Manage Staff & Users</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  if (onOpenLoginModal) onOpenLoginModal();
                }}
                className="w-full text-left px-3 py-2 hover:bg-slate-50 text-slate-700 flex items-center space-x-2 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-indigo-600" />
                <span>Switch Staff / Login</span>
              </button>
              <a
                href="./vsrm-shop.apk?v=2"
                download="VSRM-Shop.apk"
                onClick={() => setUserMenuOpen(false)}
                className="w-full text-left px-3 py-2 hover:bg-slate-50 text-emerald-700 flex items-center space-x-2"
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Download Android APK</span>
              </a>
            </div>
          )}
        </div>

        <button 
          type="button"
          onClick={() => onSelectTab && onSelectTab('parties')}
          title="WhatsApp Reminders & Parties" 
          className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
        >
          <MessageCircle className="w-[18px] h-[18px] stroke-[1.75]" />
        </button>

        <button 
          type="button"
          onClick={() => onOpenInvoiceModal ? onOpenInvoiceModal('Sales Invoices') : showQuickToast('Shortcuts: Alt+S Sales, Alt+Q Quotation, Alt+P Purchase')}
          title="Keyboard Shortcuts & Quick Invoice" 
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition cursor-pointer"
        >
          <Keyboard className="w-[18px] h-[18px] stroke-[1.75]" />
        </button>
      </div>
    </header>
  );
}
