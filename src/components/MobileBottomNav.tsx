import React, { useEffect, useState } from 'react';
import {
  Table2,
  SlidersHorizontal,
  Radar,
  CircleDot,
  Focus,
  Compass,
} from 'lucide-react';

interface NavTab {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const MOBILE_TABS: NavTab[] = [
  { id: 'matrix', label: '清单', icon: Table2 },
  { id: 'configurator', label: '装机', icon: SlidersHorizontal },
  { id: 'radar-compare', label: '雷达', icon: Radar },
  { id: 'simulator', label: '像场', icon: CircleDot },
  { id: 'dof-preview', label: '景深', icon: Focus },
  { id: 'perspective', label: '透视', icon: Compass },
];

export const MobileBottomNav: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('matrix');

  useEffect(() => {
    const sections = MOBILE_TABS.map((t) => document.getElementById(t.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleJump = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="移动端快捷导航"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DEE2E6] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-6 h-14">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleJump(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors duration-150 ${
                isActive ? 'text-[#C8281E]' : 'text-[#525866] active:text-[#111315]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-3 h-[2px] bg-[#C8281E]"
                />
              )}
              <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
              <span className="leading-none">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
