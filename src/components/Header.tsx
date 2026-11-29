import React from 'react';
import { Layers } from 'lucide-react';

interface HeaderProps {
  savedCount: number;
  onOpenComparison: () => void;
}

const NAV_ITEMS = [
  { href: '#overview', label: '系统总览' },
  { href: '#matrix', label: '机身与接板' },
  { href: '#configurator', label: '装机与校验' },
  { href: '#radar-compare', label: '参数雷达' },
  { href: '#simulator', label: '像场与余量' },
  { href: '#dof-preview', label: '景深与沙姆' },
  { href: '#perspective', label: '透视与便携' },
];

export const Header: React.FC<HeaderProps> = ({ savedCount, onOpenComparison }) => {
  return (
    <header className="sticky top-0 z-40 bg-[#F8F9FA]/95 backdrop-blur-sm border-b border-[#DEE2E6]">
      <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#overview"
          className="text-lg font-bold tracking-tight text-[#111315] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
        >
          ArchTech Optics
        </a>

        {/* Zone 2: Concise single-line text nav links */}
        <nav
          aria-label="主导航"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-[#525866]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="py-1 hover:text-[#111315] border-b border-transparent hover:border-[#111315] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA button */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenComparison}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#111315] text-white hover:bg-[#C8281E] transition-colors duration-150 rounded-[3px] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8281E]"
          >
            <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>方案对比</span>
            <span className="tabular-nums-mono text-white/80">({savedCount}/4)</span>
          </button>
        </div>
      </div>
    </header>
  );
};
