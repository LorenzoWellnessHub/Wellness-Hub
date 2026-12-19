import React from 'react';
import { Home, Sparkles, Scale, PartyPopper, Presentation, BarChart3 } from 'lucide-react';

export type AppTabId = 'dashboard' | 'viso' | 'corpo' | 'shakeparty' | 'hom' | 'resoconto';

interface MobileBottomNavProps {
  activeTab: AppTabId;
  onSelectTab: (tab: AppTabId) => void;
  isAdminMode: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  isAdminMode,
}) => {
  const items: Array<{ id: AppTabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'viso', label: 'Viso', icon: Sparkles },
    { id: 'corpo', label: 'Corpo', icon: Scale },
    { id: 'shakeparty', label: 'Shake', icon: PartyPopper },
    { id: 'hom', label: 'HOM', icon: Presentation },
    ...(isAdminMode ? [{ id: 'resoconto' as AppTabId, label: 'Report', icon: BarChart3 }] : []),
  ];

  const handleSelect = (tab: AppTabId) => {
    onSelectTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      aria-label="Navigazione principale mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] safe-area-bottom"
    >
      <div className="flex items-stretch justify-around px-1 pt-1.5 pb-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all active:scale-95 cursor-pointer ${
                isActive
                  ? 'text-emerald-700'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <span
                className={`flex items-center justify-center w-9 h-6 rounded-full transition-colors ${
                  isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span className={`text-[10px] leading-tight truncate max-w-full ${isActive ? 'font-extrabold' : 'font-semibold'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
