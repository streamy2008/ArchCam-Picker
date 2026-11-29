import React, { useState } from 'react';
import { ArrowDownRight, Check, AlertTriangle, Aperture } from 'lucide-react';
import {
  BACKENDS,
  BackendId,
  CAMERAS,
  GENERATED_IMAGES,
} from '../data/equipment';

interface HeroSectionProps {
  selectedBackendId: BackendId;
  onSelectBackend: (id: BackendId) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  selectedBackendId,
  onSelectBackend,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const cfvCompatibleCount = CAMERAS.filter((c) => c.supportedBackends.includes('cfv100c')).length;
  const x2dCompatibleCount = CAMERAS.filter((c) => c.supportedBackends.includes('x2d100c')).length;

  return (
    <section id="overview" className="border-b border-[#DEE2E6] bg-[#F8F9FA]">
      <div className="max-w-[1360px] mx-auto px-6 py-12 lg:py-16">
        {/* 2-Column Balanced Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Column: Editorial Hierarchy & Backend Switcher */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-[#525866]">
                建筑摄影技术相机选型与光学验证工作台 · Hasselblad 100MP 生态
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight leading-[1.14] text-[#111315]">
                ALPA、Cambo、Arca-Swiss 与 Linhof 建筑技术相机精密对比
              </h1>
              <p className="text-[15px] leading-relaxed text-[#525866] max-w-[60ch]">
                围绕 <strong className="font-semibold text-[#111315]">43.8×32.9mm 1亿像素传感器</strong>，一站式校验四大品牌 12 款平板式与皮腔式机身（含 ALPA 12 PLUS、Arca-Swiss Pico 与 Linhof 全梯队）、8 支佳能 TS-E 与施耐德 Super-Angulon / Apo-Digitar 镜头，以及平接板/凹板/短镜筒的真实法兰距余量与移轴像场覆盖。
              </p>
            </div>

            {/* Interactive Global Backend Selector */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#525866]">
                <span className="font-medium text-[#111315]">选择您的哈苏数字后端（全站校验同步联动）</span>
                <span className="tabular-nums-mono">BSI CMOS · 54.8 mm 对角线</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="哈苏数字后端选择">
                {BACKENDS.map((b) => {
                  const isActive = selectedBackendId === b.id;
                  const compatCount = b.id === 'cfv100c' ? cfvCompatibleCount : x2dCompatibleCount;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => onSelectBackend(b.id)}
                      className={`text-left p-4 border rounded-[3px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                        isActive
                          ? 'bg-white border-[#111315]'
                          : 'bg-[#F1F3F5]/60 border-[#DEE2E6] hover:bg-white hover:border-[#ADB5BD]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-semibold text-sm text-[#111315] whitespace-nowrap">
                          {b.name}
                        </span>
                        <span
                          className={`text-xs tabular-nums-mono font-medium ${
                            isActive ? 'text-[#C8281E]' : 'text-[#525866]'
                          }`}
                        >
                          {isActive ? '当前选用' : '切换'}
                        </span>
                      </div>
                      <p className="text-xs text-[#525866] mb-2.5">
                        {b.formFactorLabel} · <span className="tabular-nums-mono">{b.releaseYear} 年</span>
                      </p>
                      <div className="flex items-center justify-between pt-2.5 border-t border-[#DEE2E6] text-xs">
                        <span className="inline-flex items-center gap-1 font-medium text-[#111315]">
                          {b.id === 'cfv100c' ? (
                            <Check className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-[#B45309]" aria-hidden="true" />
                          )}
                          <span>
                            适配 <span className="tabular-nums-mono">{compatCount}/{CAMERAS.length}</span> 款机身
                          </span>
                        </span>
                        <span className="tabular-nums-mono text-[#525866]">{b.weightGrams} g</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Action Row */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#configurator"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#C8281E] text-white hover:bg-[#A61E16] transition-colors duration-150 rounded-[3px] whitespace-nowrap shrink-0"
              >
                <span>进入四元装机与法兰距校验</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#simulator"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-white text-[#111315] border border-[#DEE2E6] hover:border-[#111315] transition-colors duration-150 rounded-[3px] whitespace-nowrap shrink-0"
              >
                <span>打开 2D 像场移轴模拟器</span>
              </a>
            </div>
          </div>

          {/* Right Column: Precision Studio Photography + Drafting Ruler Frame */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 min-h-[300px] lg:min-h-full border border-[#DEE2E6] bg-white overflow-hidden flex flex-col">
              {/* Top millimeter engineering scale bar */}
              <div className="h-7 px-3 border-b border-[#DEE2E6] bg-[#F1F3F5] flex items-center justify-between text-[11px] tabular-nums-mono text-[#525866]">
                <span>OPTICAL BENCH · 43.8 × 32.9 MM</span>
                <span>SCALE 1:1 · SWISS DRAFTING SPEC</span>
              </div>

              <div className="relative flex-1 bg-[#EAECEF]">
                {!imgFailed ? (
                  <img
                    src={GENERATED_IMAGES.heroCamera}
                    alt="精密瑞士单轨皮腔技术相机配哈苏银黑中画幅数字后背静物摄影"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
                  />
                ) : (
                  <div className="w-full h-full min-h-[260px] drafting-grid flex flex-col items-center justify-center p-6 text-center">
                    <Aperture className="w-10 h-10 text-[#525866] mb-3" />
                    <p className="text-sm font-medium text-[#111315]">建筑技术相机光路基准系统</p>
                    <p className="text-xs text-[#525866] mt-1">ALPA · Cambo · Arca-Swiss · Linhof</p>
                  </div>
                )}
              </div>

              {/* Clean Swiss museum-grade editorial caption footer below still-life photo */}
              <div className="px-4 py-3 border-t border-[#DEE2E6] bg-white flex items-center justify-between gap-4">
                <div className="text-xs leading-snug">
                  <p className="font-semibold text-[#111315]">平板刚性移轴 × 单轨皮腔自由度</p>
                  <p className="text-[#525866] mt-0.5">
                    覆盖 Canon TS-E 17/24mm、Super-Angulon 38 XL 与 Apo-Digitar 35–180mm
                  </p>
                </div>
                <span className="tabular-nums-mono text-[11px] font-medium text-[#111315] whitespace-nowrap shrink-0">
                  FFD 39.4 — 173.2 mm
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column optical benchmark strip below the hero split */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-[#DEE2E6] bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#DEE2E6]">
          <div className="p-5">
            <p className="text-xs text-[#525866] mb-1">传感器光学基准</p>
            <p className="text-2xl font-semibold tabular-nums-mono text-[#111315]">
              100<span className="text-xs font-normal text-[#525866] ml-1.5">MP · 43.8×32.9mm</span>
            </p>
            <p className="text-xs text-[#525866] mt-1.5">CFV 100C / X2D 100C · 对角线 54.8mm</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#525866] mb-1">收录技术相机阵容</p>
            <p className="text-2xl font-semibold tabular-nums-mono text-[#111315]">
              12<span className="text-xs font-normal text-[#525866] ml-1.5">款 · 4 大品牌</span>
            </p>
            <p className="text-xs text-[#525866] mt-1.5">ALPA 3（含 PLUS）· Cambo 2 · Arca 3 · Linhof 4</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#525866] mb-1">指定建筑镜头焦段</p>
            <p className="text-2xl font-semibold tabular-nums-mono text-[#111315]">
              17–180<span className="text-xs font-normal text-[#525866] ml-1.5">mm · 8 支</span>
            </p>
            <p className="text-xs text-[#525866] mt-1.5">等效 13.4–142.2mm · 像场 Ø67.2–137mm</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#525866] mb-1">镜头接板与镜筒体系</p>
            <p className="text-2xl font-semibold tabular-nums-mono text-[#111315]">
              7<span className="text-xs font-normal text-[#525866] ml-1.5">大标准 · 含凹板</span>
            </p>
            <p className="text-xs text-[#525866] mt-1.5">Linhof 96×99 · Arca B/R/110 · ACB/WRS · ALPA</p>
          </div>
        </div>
      </div>
    </section>
  );
};
