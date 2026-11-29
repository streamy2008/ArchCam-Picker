import React from 'react';
import {
  Compass,
  Library,
  SlidersHorizontal,
  CircleDot,
} from 'lucide-react';

export type MobileTabId = 'home' | 'catalog' | 'rig' | 'optics';

interface MobileBottomNavProps {
  activeTab: MobileTabId;
  onSelectTab: (tab: MobileTabId) => void;
}

const MOBILE_TABS: {
  id: MobileTabId;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}[] = [
  { id: 'home', label: '速查首页', icon: Compass },
  { id: 'catalog', label: '机型镜头库', icon: Library },
  { id: 'rig', label: '装机与雷达', icon: SlidersHorizontal },
  { id: 'optics', label: '光学工具', icon: CircleDot },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  return (
    <nav
      aria-label="移动端主导航"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DEE2E6] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-14">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-medium transition-colors duration-150 ${
                isActive ? 'text-[#C8281E]' : 'text-[#525866] active:text-[#111315]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-4 h-[2px] bg-[#C8281E]"
                />
              )}
              <Icon className="w-[19px] h-[19px] shrink-0" aria-hidden={true} />
              <span className="leading-none tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
