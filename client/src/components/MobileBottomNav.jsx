import React from 'react';
import { Home, Users, Boxes, Sparkles, MoreHorizontal } from 'lucide-react';

export default function MobileBottomNav({ activeTab, setActiveTab, onOpenMore }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'parties', label: 'Parties', icon: Users },
    { id: 'items', label: 'Items', icon: Boxes },
    { id: 'sales', label: 'For You', icon: Sparkles },
    { id: 'more', label: 'More', icon: MoreHorizontal }
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-14 bg-white border-t border-slate-200 grid grid-cols-5 z-40 shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.id !== 'more' && activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.id === 'more') {
                onOpenMore();
              } else {
                setActiveTab(item.id);
              }
            }}
            className={`flex flex-col items-center justify-center space-y-0.5 transition cursor-pointer ${
              isActive ? 'text-[#4f46e5] font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.2] fill-[#4f46e5]/15' : 'stroke-[1.75]'}`} />
            <span className="text-[10px] leading-none">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
