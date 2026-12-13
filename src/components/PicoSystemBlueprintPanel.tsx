import React, { useState } from 'react';
import { ExternalLink, SlidersHorizontal, ArrowRight } from 'lucide-react';
import { BackendId, PICO_OFFICIAL_SYSTEM_CATALOG } from '../data/equipment';

type BlueprintTab = 'specs-calibration' | 'native-rodenstock' | 'boards-13' | 'sets-10' | 'vs-tse';

interface PicoSystemBlueprintPanelProps {
  selectedBackendId: BackendId;
  onJumpToSubTab?: (tab: 'pico-hc-hcd' | 'pico-m645' | 'contax-645' | 'pentax-645') => void;
}

export const PicoSystemBlueprintPanel: React.FC<PicoSystemBlueprintPanelProps> = ({
  selectedBackendId,
  onJumpToSubTab,
}) => {
  const [activeTab, setActiveTab] = useState<BlueprintTab>('specs-calibration');

  const catalog = PICO_OFFICIAL_SYSTEM_CATALOG;
  const activeHasselbladSet =
    selectedBackendId === 'x2d100c'
      ? catalog.cameraSets.find((s) => s.setSku === '010015')
      : catalog.cameraSets.find((s) => s.setSku === '010029');

  return (
    <div className="border border-[#DEE2E6] bg-white">
      {/* Top Swiss Drafting Strip */}
      <div className="px-4 sm:px-5 py-3.5 bg-[#F8F9FA] border-b border-[#DEE2E6] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#525866]">
            <span className="font-semibold text-[#111315]">ARCA-SWISS PICO 官方模块化架构档案</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums-mono">法国贝桑松（Besançon）精密制造</span>
            <span aria-hidden="true">·</span>
            <a
              href={catalog.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium"
            >
              <span>对照法国官方原页 d105_Chambre_Pico</span>
              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
            </a>
          </div>
          <p className="text-xs text-[#525866]">
            当前选定后端对应官方编号：
            {activeHasselbladSet && (
              <strong className="text-[#111315] tabular-nums-mono ml-1">
                整机套装 {activeHasselbladSet.setSku} · 独立后组接环 {activeHasselbladSet.adapterSku} · 磁吸皮腔 {activeHasselbladSet.bellowsSku}
              </strong>
            )}
            <span className="ml-2 text-[#525866]">（电子光圈需配 010500，经前组 HDMI 传输）</span>
          </p>
        </div>

        {/* Interactive Blueprint Sub-Tabs */}
        <div
          className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px] self-start lg:self-auto"
          role="tablist"
          aria-label="Arca-Swiss Pico 官方模块化蓝图分类"
        >
          {(
            [
              { id: 'specs-calibration', label: '机械规格与校准' },
              { id: 'native-rodenstock', label: '原厂镜 & Rodenstock (11)' },
              { id: 'boards-13', label: '13 款 B-Mount 接板' },
              { id: 'sets-10', label: '10 款套装与皮腔' },
              { id: 'vs-tse', label: 'Pico vs 移轴镜' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                activeTab === t.id
                  ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                  : 'text-[#525866] hover:text-[#111315] border border-transparent'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Core Mechanical Specs + Floating Rear Element Calibration + 010500 HDMI Architecture */}
      {activeTab === 'specs-calibration' && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* 6-Cell Precision Mechanical Spec Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border border-[#DEE2E6] divide-y sm:divide-y-0 sm:grid-flow-row bg-[#F8F9FA]">
            {catalog.coreEngineeringSpecs.map((spec, idx) => (
              <div
                key={spec.label}
                className={`p-4 bg-white space-y-1.5 ${
                  idx % 3 !== 2 ? 'lg:border-r lg:border-[#DEE2E6]' : ''
                } ${idx % 2 === 0 ? 'sm:border-r sm:border-[#DEE2E6] lg:border-r' : ''} ${
                  idx < 3 ? 'lg:border-b lg:border-[#DEE2E6]' : ''
                } ${idx < 4 ? 'sm:border-b sm:border-[#DEE2E6] lg:border-b' : ''}`}
              >
                <div className="text-[11px] text-[#525866]">{spec.label}</div>
                <div className="text-base font-bold tabular-nums-mono text-[#111315]">
                  {spec.value}
                </div>
                <p className="text-xs text-[#525866] leading-relaxed">{spec.detail}</p>
              </div>
            ))}
          </div>

          {/* Floating Rear Element Calibration (3 Steps) + 010500 HDMI E-Module */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 border border-[#DEE2E6] bg-[#F8F9FA] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#DEE2E6] pb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#111315]">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                  <span>浮动后镜组三步校准法（Cliquet 可编程止点）</span>
                </div>
                <span className="text-[11px] text-[#525866] tabular-nums-mono">
                  ARCA 24/30/50 · Rodenstock float
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {catalog.floatingElementCalibrationSteps.map((s) => (
                  <div key={s.step} className="bg-white border border-[#DEE2E6] p-3 space-y-1.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xs font-bold tabular-nums-mono text-[#C8281E]">
                        {s.step}
                      </span>
                      <span className="text-xs font-semibold text-[#111315]">{s.title}</span>
                    </div>
                    <p className="text-[11px] text-[#525866] leading-relaxed">{s.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 border border-[#DEE2E6] bg-[#F8F9FA] p-4 space-y-2.5 text-xs">
              <div className="flex items-baseline justify-between gap-2 border-b border-[#DEE2E6] pb-2">
                <span className="font-bold text-[#111315]">{catalog.eModule.name}</span>
                <span className="tabular-nums-mono font-bold text-[#15803D]">
                  SKU {catalog.eModule.sku}
                </span>
              </div>
              <p className="text-[#525866] leading-relaxed">
                <strong className="text-[#111315]">硬件接口：</strong>
                {catalog.eModule.interfaceDetail}
              </p>
              <p className="text-[#525866] leading-relaxed">
                <strong className="text-[#111315]">必配场景：</strong>
                {catalog.eModule.requiredFor}
              </p>
              <p className="text-[#1D4ED8] leading-relaxed bg-white border border-[#1D4ED8]/25 px-3 py-2">
                <strong>2026 固件升级：</strong>
                {catalog.eModule.firmwareNote}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Arca-Swiss Native B-Mount Lenses + Rodenstock B-Mount 3-Version Catalog */}
      {activeTab === 'native-rodenstock' && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* 3 Native Arca-Swiss B-Mount Lenses */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h5 className="text-xs font-bold text-[#111315]">
                Arca-Swiss 原厂 B-Mount 专用镜头（3 支 · 全系必配 010500 光圈控制盒）
              </h5>
              <span className="text-[11px] text-[#525866]">
                均含浮动后镜组，配机身校准止点合焦
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {catalog.nativeArcaLenses.map((lens) => (
                <div
                  key={lens.sku}
                  className={`border p-4 space-y-2 ${
                    lens.isNew2026
                      ? 'border-[#C8281E]/60 bg-[#C8281E]/[0.02]'
                      : 'border-[#DEE2E6] bg-[#F8F9FA]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="tabular-nums-mono font-bold text-[#111315]">
                      SKU {lens.sku}
                    </span>
                    <span
                      className={`tabular-nums-mono font-semibold ${
                        lens.isNew2026 ? 'text-[#C8281E]' : 'text-[#1D4ED8]'
                      }`}
                    >
                      像场 Ø{lens.imageCircleMm} mm
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#111315]">{lens.model}</div>
                  <div className="text-[11px] tabular-nums-mono text-[#525866] flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>滤镜 Ø{lens.filterThread}</span>
                    {lens.weightGrams && <span>重量 {lens.weightGrams} g</span>}
                    {lens.launchPriceNote && (
                      <span className="text-[#C8281E] font-semibold">{lens.launchPriceNote}</span>
                    )}
                  </div>
                  <p className="text-xs text-[#525866] leading-relaxed">{lens.notes}</p>
                  {lens.conversionSku && (
                    <p className="text-[11px] text-[#15803D] font-medium pt-1 border-t border-[#DEE2E6]">
                      改口服务：{lens.conversionSku}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Rodenstock B-Mount 8 Lenses × 3 Shutter Configurations */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h5 className="text-xs font-bold text-[#111315]">
                Rodenstock HR 原厂预装 B-Mount 编号对照表（突破 Ø67.2mm 像场上限）
              </h5>
              <span className="text-[11px] text-[#525866]">
                电子快门（CFV/X2D）首选 Aperture Only 纯光圈版
              </span>
            </div>

            <div className="border border-[#DEE2E6] overflow-x-auto touch-scroll-x">
              <table className="w-full text-left border-collapse min-w-[760px] text-xs">
                <thead>
                  <tr className="bg-[#F1F3F5] border-b border-[#DEE2E6] text-[11px] font-medium text-[#525866]">
                    <th className="py-2.5 px-3.5">Rodenstock 镜头型号（B-Mount）</th>
                    <th className="py-2.5 px-3">像场直径</th>
                    <th className="py-2.5 px-3 text-[#15803D]">Aperture Only 纯光圈 SKU</th>
                    <th className="py-2.5 px-3 text-[#1D4ED8]">X-Shutter 电子快门 SKU</th>
                    <th className="py-2.5 px-3">Copal #0 客供快门 SKU</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DEE2E6]">
                  {catalog.rodenstockBMountCatalog.map((row) => (
                    <tr key={row.apertureOnlySku} className="hover:bg-[#F8F9FA]">
                      <td className="py-2.5 px-3.5 font-semibold text-[#111315]">
                        {row.model}
                        {row.hasFloatingElement && (
                          <span className="ml-2 text-[10px] font-medium text-[#1D4ED8]">
                            · 浮动镜组
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums-mono text-[#525866]">
                        {row.imageCircleNote}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums-mono font-semibold text-[#15803D]">
                        {row.apertureOnlySku}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums-mono text-[#1D4ED8]">
                        {row.xShutterSku ?? '—'}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums-mono text-[#525866]">
                        {row.copal0Sku ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Complete 13 Official B-Mount Lens Boards */}
      {activeTab === 'boards-13' && (
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#111315]">
              Arca-Swiss Pico 官方 13 款 B-Mount 镜头接板与跨机双向互通矩阵
            </span>
            {onJumpToSubTab && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onJumpToSubTab('pico-hc-hcd')}
                  className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium"
                >
                  <span>010909 哈苏 H 列表</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToSubTab('pico-m645')}
                  className="inline-flex items-center gap-1 text-[#C8281E] hover:underline font-medium"
                >
                  <span>010915 飞思/M645 列表</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToSubTab('contax-645')}
                  className="inline-flex items-center gap-1 text-[#926B1F] hover:underline font-medium"
                >
                  <span>010914 康泰时 645 列表</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToSubTab('pentax-645')}
                  className="inline-flex items-center gap-1 text-[#15803D] hover:underline font-medium"
                >
                  <span>010912 宾得 645 列表</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="border border-[#DEE2E6] overflow-x-auto touch-scroll-x">
            <table className="w-full text-left border-collapse min-w-[760px] text-xs">
              <thead>
                <tr className="bg-[#F1F3F5] border-b border-[#DEE2E6] text-[11px] font-medium text-[#525866]">
                  <th className="py-2.5 px-3.5 w-[92px]">官方 SKU</th>
                  <th className="py-2.5 px-3.5 w-[240px]">接板名称</th>
                  <th className="py-2.5 px-3 w-[135px]">适配卡口</th>
                  <th className="py-2.5 px-3 w-[125px]">010500 光圈盒</th>
                  <th className="py-2.5 px-3.5">工程用途与跨机互通说明</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DEE2E6]">
                {catalog.lensBoards.map((b) => (
                  <tr
                    key={b.sku}
                    className={
                      b.direction === 'pico-to-large'
                        ? 'bg-[#1D4ED8]/[0.04]'
                        : b.requires010500
                        ? 'bg-[#15803D]/[0.03]'
                        : 'hover:bg-[#F8F9FA]'
                    }
                  >
                    <td className="py-2.5 px-3.5 tabular-nums-mono font-bold text-[#111315]">
                      {b.sku}
                    </td>
                    <td className="py-2.5 px-3.5 font-semibold text-[#111315]">{b.name}</td>
                    <td className="py-2.5 px-3 tabular-nums-mono text-[#525866]">
                      {b.targetMount}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {b.requires010500 ? (
                        <span className="font-semibold text-[#15803D]">必配 010500</span>
                      ) : b.direction === 'pico-to-large' ? (
                        <span className="font-semibold text-[#1D4ED8]">反向复用板</span>
                      ) : (
                        <span className="text-[#525866]">纯机械直装</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3.5 text-[#525866] leading-relaxed">{b.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: 10 Camera Sets + Rear Adapters + 2 Magnetic Leather Bellows */}
      {activeTab === 'sets-10' && (
        <div className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {catalog.bellowsSkus.map((bel) => (
              <div key={bel.sku} className="border border-[#DEE2E6] bg-[#F8F9FA] p-3.5 space-y-1">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-bold text-[#111315]">{bel.name}</span>
                  <span className="tabular-nums-mono font-bold text-[#1D4ED8]">SKU {bel.sku}</span>
                </div>
                <p className="text-xs text-[#525866] leading-relaxed">{bel.detail}</p>
              </div>
            ))}
          </div>

          <div className="border border-[#DEE2E6] overflow-x-auto touch-scroll-x">
            <table className="w-full text-left border-collapse min-w-[720px] text-xs">
              <thead>
                <tr className="bg-[#F1F3F5] border-b border-[#DEE2E6] text-[11px] font-medium text-[#525866]">
                  <th className="py-2.5 px-3.5">相机 / 数字后背系统</th>
                  <th className="py-2.5 px-3">分类</th>
                  <th className="py-2.5 px-3">整机套装 SKU</th>
                  <th className="py-2.5 px-3">独立后组接环 SKU</th>
                  <th className="py-2.5 px-3">对应磁吸皮腔 SKU</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DEE2E6]">
                {catalog.cameraSets.map((s) => {
                  const isCurrentSelected =
                    (selectedBackendId === 'cfv100c' && s.setSku === '010029') ||
                    (selectedBackendId === 'x2d100c' && s.setSku === '010015');
                  return (
                    <tr
                      key={s.setSku}
                      className={
                        isCurrentSelected
                          ? 'bg-[#C8281E]/[0.05]'
                          : s.highlightForHasselblad
                          ? 'bg-[#1D4ED8]/[0.03]'
                          : 'hover:bg-[#F8F9FA]'
                      }
                    >
                      <td className="py-2.5 px-3.5 font-semibold text-[#111315]">
                        {s.systemName}
                        {isCurrentSelected && (
                          <span className="ml-2 text-[11px] font-bold text-[#C8281E]">
                            · 当前选定后端
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-[#525866]">
                        {s.category === 'digital-back' ? '中画幅数字后背' : '无反 / 旁轴机身'}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums-mono font-bold text-[#111315]">
                        {s.setSku}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums-mono font-semibold text-[#1D4ED8]">
                        {s.adapterSku}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums-mono text-[#525866]">
                        {s.bellowsSku}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[#525866]">
            注：所有整机套装均含 10 cm 短轨 + 15 cm 长轨、对应皮腔、后组旋转接环与 Classic / monoball®Fix 双云台快装板；未来从无反升级至中画幅数字后背，仅需增购对应独立后组接环与 010720 皮腔即可无缝沿用全套镜头。
          </p>
        </div>
      )}

      {/* Tab 5: Pico vs Traditional Mirrorless Tilt-Shift Lens (Official Engineering Comparison) */}
      {activeTab === 'vs-tse' && (
        <div className="p-4 sm:p-5 space-y-3">
          <div className="text-xs text-[#525866] leading-relaxed">
            <strong className="text-[#111315]">官方工程论证：</strong>
            同样使用无反机身（如 X2D / GFX / Sony / Canon R），相比直接购买一枚传统移轴镜头（如 Canon TS-E），采用 Arca-Swiss Pico 平台可获得四大结构级跃升：
          </div>
          <div className="border border-[#DEE2E6] overflow-x-auto touch-scroll-x">
            <table className="w-full text-left border-collapse min-w-[680px] text-xs">
              <thead>
                <tr className="bg-[#F1F3F5] border-b border-[#DEE2E6] text-[11px] font-medium text-[#525866]">
                  <th className="py-2.5 px-3.5 w-[150px]">光学 / 机械维度</th>
                  <th className="py-2.5 px-3.5 w-[240px]">传统单镜头移轴（如 Canon TS-E）</th>
                  <th className="py-2.5 px-3.5 text-[#111315]">Arca-Swiss Pico 技术机平台</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DEE2E6]">
                {catalog.picoVsTiltShiftAdvantages.map((row) => (
                  <tr key={row.dimension} className="hover:bg-[#F8F9FA]">
                    <td className="py-3 px-3.5 font-semibold text-[#111315]">{row.dimension}</td>
                    <td className="py-3 px-3.5 text-[#525866] leading-relaxed">{row.tsLens}</td>
                    <td className="py-3 px-3.5 font-medium text-[#15803D] leading-relaxed">
                      {row.picoAdvantage}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
