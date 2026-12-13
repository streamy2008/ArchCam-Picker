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
              <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight leading-[1.16] text-[#111315] [text-wrap:balance]">
                ALPA、Cambo、Arca-Swiss 与 Linhof 建筑技术相机精密对比
              </h1>
              <p className="text-[15px] leading-relaxed text-[#525866] max-w-[60ch]">
                围绕 <strong className="font-semibold text-[#111315]">43.8×32.9mm 一亿像素传感器</strong>，一站式核验四大品牌 12 款平板与皮腔机身（含 Arca-Swiss Pico 法国官方全系 SKU 与 13 款 B-Mount 接板）、大画幅数字头与宾得 645 / 康泰时 645 / 飞思 M645 / 哈苏 H 镜头群的真实法兰距余量、移轴像场与沙姆景深。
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
                <span>ARCA-SWISS PICO · HASSELBLAD CFV</span>
                <span>OFFICIAL STUDIO VIEW · 950 G</span>
              </div>

              <div className="relative flex-1 bg-white min-h-[300px] lg:min-h-[360px]">
                {!imgFailed ? (
                  <img
                    src={GENERATED_IMAGES.heroCamera}
                    alt="Arca-Swiss Pico 官方实拍图：搭载哈苏 CFV 数字后背、圆形皮腔、Micro-Orbix 俯仰机构与罗敦司得 70mm 镜头"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-contain object-center p-2 sm:p-4 lg:absolute lg:inset-0"
                  />
                ) : (
                  <div className="w-full h-full min-h-[260px] drafting-grid flex flex-col items-center justify-center p-6 text-center">
                    <Aperture className="w-10 h-10 text-[#525866] mb-3" />
                    <p className="text-sm font-medium text-[#111315]">Arca-Swiss Pico 建筑技术相机光路基准</p>
                    <p className="text-xs text-[#525866] mt-1">ALPA · Cambo · Arca-Swiss · Linhof</p>
                  </div>
                )}
              </div>

              {/* Clean Swiss museum-grade editorial caption footer below official product photo */}
              <div className="px-4 py-3 border-t border-[#DEE2E6] bg-white flex items-center justify-between gap-4">
                <div className="text-xs leading-snug">
                  <p className="font-semibold text-[#111315]">Arca-Swiss Pico × 哈苏数字后背（官方实拍）</p>
                  <p className="text-[#525866] mt-0.5">
                    圆形皮腔单轨系统 · Micro-Orbix® 轴心俯仰 · 罗敦司得 HR 70mm
                  </p>
                </div>
                <span className="tabular-nums-mono text-[11px] font-medium text-[#111315] whitespace-nowrap shrink-0">
                  PICO · ±20 MM / ±10°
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
            <p className="text-xs text-[#525866] mt-1.5">ALPA 3 · Cambo 2 · Arca 3（含 Pico 全 SKU）· Linhof 4</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#525866] mb-1">官方镜头与中画幅目录</p>
            <p className="text-2xl font-semibold tabular-nums-mono text-[#111315]">
              17–600<span className="text-xs font-normal text-[#525866] ml-1.5">mm · 全焦段</span>
            </p>
            <p className="text-xs text-[#525866] mt-1.5">ARCA 24/30/50 · 施耐德/罗敦 · P645/C645/M645/HC</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#525866] mb-1">镜头接板与双向互通</p>
            <p className="text-2xl font-semibold tabular-nums-mono text-[#111315]">
              7<span className="text-xs font-normal text-[#525866] ml-1.5">大体系 · 13 款 B-Mount</span>
            </p>
            <p className="text-xs text-[#525866] mt-1.5">Linhof · Arca B/R/110 (010907/091015) · ACB/ALPA</p>
          </div>
        </div>
      </div>
    </section>
  );
};
