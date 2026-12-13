import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  ArrowRight,
  Table2,
  Camera,
  Aperture,
  SlidersHorizontal,
  CircleDot,
  Focus,
  Check,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import {
  BACKENDS,
  BackendId,
  CAMERAS,
  CameraModel,
  CONTAX_645_LENSES,
  DigitalBackend,
  LensBoardOption,
  LENSES,
  LensSpec,
  PENTAX_645_LENSES,
  PICO_HASSELBLAD_H_LENSES,
  PICO_M645_LENSES,
} from '../data/equipment';
import { RigCompatibilityReport } from '../utils/opticsEngine';
import type { MobileTabId } from './MobileBottomNav';
import type { MatrixSubTab } from './CameraMatrixSection';
import { RigAssemblyVisualizer } from './RigAssemblyVisualizer';

interface MobileHomeHubProps {
  camera: CameraModel;
  backend: DigitalBackend;
  lens: LensSpec;
  board: LensBoardOption;
  report: RigCompatibilityReport;
  totalWeightGrams: number;
  selectedBackendId: BackendId;
  onSelectBackend: (id: BackendId) => void;
  onNavigateTab: (tab: MobileTabId) => void;
  onOpenCatalogSubTab: (subTab: MatrixSubTab, chartCameraId?: string) => void;
  onOpenRigSubView: (view: 'configurator' | 'radar') => void;
  onOpenOpticsSubView: (view: 'simulator' | 'dof' | 'perspective') => void;
  onLoadScenario: (
    camId: string,
    backendId: BackendId,
    lensId: string,
    boardId: string
  ) => void;
  onSelectLensAndOpenOptics: (lensId: string) => void;
}

interface QuickSearchResult {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  badge?: string;
  action: () => void;
}

const QUICK_SEARCH_CHIPS = ['38 XL', 'Pico', '宾得 645', '康泰时', '蓝圈', 'HC 报价'];

export const MobileHomeHub: React.FC<MobileHomeHubProps> = ({
  camera,
  backend,
  lens,
  board,
  report,
  totalWeightGrams,
  selectedBackendId,
  onSelectBackend,
  onOpenCatalogSubTab,
  onOpenRigSubView,
  onOpenOpticsSubView,
  onLoadScenario,
  onSelectLensAndOpenOptics,
}) => {
  const [query, setQuery] = useState('');

  const searchResults = useMemo<QuickSearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const results: QuickSearchResult[] = [];

    // 1. Match 12 Cameras
    for (const cam of CAMERAS) {
      const hay = `${cam.brand} ${cam.name} ${cam.architectureLabel} ${cam.nativeBoardStandard} ${cam.releaseYear} ${cam.architecturalRole}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: `cam-${cam.id}`,
          category: '技术相机 · 官方镜头清单',
          title: cam.name,
          subtitle: `${cam.releaseYear} · ${cam.weightGrams}g · 竖移 +${cam.maxRiseMm}mm · ${cam.architectureLabel}`,
          badge: cam.supportedBackends.includes('x2d100c') ? 'CFV / X2D' : '仅 CFV',
          action: () => onOpenCatalogSubTab('official-charts', cam.id),
        });
      }
    }

    // 2. Match 8 Core Architectural Lenses
    for (const l of LENSES) {
      const hay = `${l.brand} ${l.name} ${l.shortName} ${l.focalLengthMm}mm 像场 ${l.imageCircleMm} ${l.shutterLabel} 闲鱼 报价 ${l.xianyuPriceLabel}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: `lens-${l.id}`,
          category: '核心建筑镜头 · 测像场',
          title: l.name,
          subtitle: `像场 Ø${l.imageCircleMm}mm · FFD ${l.flangeFocalDistanceMm}mm · 闲鱼 ${l.xianyuPriceLabel}`,
          badge: l.xianyuPriceLabel,
          action: () => onSelectLensAndOpenOptics(l.id),
        });
      }
    }

    // 3. Match 12 Pico Hasselblad HC / HCD
    for (const h of PICO_HASSELBLAD_H_LENSES) {
      const hay = `pico 哈苏 hasselblad hc hcd 报价 闲鱼 010909 010500 ${h.model} ${h.focalLengthLabel} ${h.xianyuPriceLabel}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: `hc-${h.id}`,
          category: 'Pico · 哈苏 HC/HCD 报价',
          title: h.model,
          subtitle: `像场 ${h.approxImageCircleMm} · ${h.weightGrams}g · ${h.xianyuPriceNote}`,
          badge: h.xianyuPriceLabel,
          action: () => onOpenCatalogSubTab('pico-hc-hcd'),
        });
      }
    }

    // 4. Match 22 Pico Phase One / Mamiya 645
    for (const m of PICO_M645_LENSES) {
      const hay = `pico 飞思 玛米亚 phase one mamiya m645 蓝圈 银圈 010915 010500 成像圈 闲鱼 报价 ${m.model} ${m.seriesLabel} ${m.focalLengthLabel} ${m.imageCircleMm} ${m.xianyuPriceLabel}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: `m645-${m.id}`,
          category: 'Pico · 飞思/玛米亚 M645',
          title: m.model,
          subtitle: `${m.imageCircleLabel} · ${m.weightGrams}g · 移轴 ${m.safeShift4433Label}`,
          badge: m.xianyuPriceLabel,
          action: () => onOpenCatalogSubTab('pico-m645'),
        });
      }
    }

    // 5. Match 9 Contax 645 Carl Zeiss T*
    for (const c of CONTAX_645_LENSES) {
      const hay = `康泰时 contax 645 c645 蔡司 carl zeiss distagon planar sonnar apotessar vario 成像圈 重量 闲鱼 报价 ${c.model} ${c.categoryLabel} ${c.focalLengthLabel} ${c.imageCircleMm} ${c.weightGrams}g ${c.xianyuPriceLabel}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: `c645-${c.id}`,
          category: '康泰时 645 蔡司 T*',
          title: c.model,
          subtitle: `${c.imageCircleLabel} · ${c.weightGrams}g · 44×33 移轴 ${c.safeShift4433Label}`,
          badge: c.xianyuPriceLabel,
          action: () => onOpenCatalogSubTab('contax-645'),
        });
      }
    }

    // 6. Match 32 Pentax 645 Full-Line Lenses (A / FA / D FA / DA)
    for (const p of PENTAX_645_LENSES) {
      const hay = `宾得 pentax 645 p645 010912 acb-p645 smc hd dfa da fa a ls 镜间快门 金星 成像圈 重量 闲鱼 报价 ${p.model} ${p.seriesLabel} ${p.focalLengthLabel} ${p.imageCircleMm} ${p.weightGrams}g ${p.xianyuPriceLabel}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: `p645-${p.id}`,
          category: '宾得 Pentax 645 全系',
          title: p.model,
          subtitle: `${p.imageCircleLabel} · ${p.weightGrams}g · ${p.apertureControlLabel}`,
          badge: p.xianyuPriceLabel,
          action: () => onOpenCatalogSubTab('pentax-645'),
        });
      }
    }

    return results.slice(0, 12);
  }, [query, onOpenCatalogSubTab, onSelectLensAndOpenOptics]);

  const statusLabel =
    report.interferenceWarning?.active || report.status === 'incompatible'
      ? { text: '存在干涉/不兼容', cls: 'text-[#B91C1C]' }
      : report.status === 'conditional'
      ? { text: '条件适配', cls: 'text-[#B45309]' }
      : { text: '全兼容通过', cls: 'text-[#15803D]' };

  return (
    <div className="md:hidden bg-[#F8F9FA] pb-24">
      <div className="px-4 pt-4 pb-6 space-y-5">
        {/* 1. Instant Global Search Bar */}
        <div className="space-y-2.5">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#525866] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜相机、镜头、接板、SKU（如 38 XL、蓝圈、010915）"
              aria-label="全局快速搜索相机与镜头"
              className="w-full h-11 pl-10 pr-10 text-sm bg-white text-[#111315] placeholder:text-[#868E96] border border-[#DEE2E6] focus:border-[#111315] rounded-[3px] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="清空搜索"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#525866]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Search Chips */}
          {!query && (
            <div className="flex items-center gap-1.5 overflow-x-auto touch-scroll-x pb-0.5">
              <span className="text-[11px] text-[#525866] shrink-0 mr-0.5">热搜：</span>
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuery(chip)}
                  className="px-2.5 py-1 text-[11px] font-medium bg-white text-[#111315] border border-[#DEE2E6] active:border-[#111315] rounded-[2px] whitespace-nowrap shrink-0"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Live Search Results Panel */}
          {query.trim().length > 0 && (
            <div className="bg-white border border-[#111315] divide-y divide-[#DEE2E6]">
              {searchResults.length === 0 ? (
                <div className="p-4 text-xs text-[#525866] text-center">
                  未找到包含 “{query}” 的机身或镜头，可尝试输入焦段数字（如 38、47、120）或品牌名。
                </div>
              ) : (
                searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={res.action}
                    className="w-full text-left px-3.5 py-3 flex items-center justify-between gap-3 active:bg-[#F1F3F5] min-h-[56px]"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-medium text-[#525866]">{res.category}</div>
                      <div className="text-xs font-semibold text-[#111315] truncate mt-0.5">
                        {res.title}
                      </div>
                      <div className="text-[11px] text-[#525866] truncate mt-0.5">
                        {res.subtitle}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {res.badge && (
                        <span className="text-[11px] font-bold tabular-nums-mono text-[#1D4ED8]">
                          {res.badge}
                        </span>
                      )}
                      <ArrowRight className="w-3.5 h-3.5 text-[#525866]" aria-hidden="true" />
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* 2. Global Backend Quick Switcher (CFV 100C vs X2D 100C) */}
        <div className="bg-white border border-[#DEE2E6] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#111315]">全局哈苏数字后端</span>
            <span className="tabular-nums-mono text-[11px] text-[#525866]">43.8×32.9mm · 100MP</span>
          </div>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="切换全局哈苏后端">
            {BACKENDS.map((b) => {
              const isActive = selectedBackendId === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() => onSelectBackend(b.id)}
                  className={`min-h-[48px] px-3 py-2 text-left border rounded-[2px] transition-colors ${
                    isActive
                      ? 'bg-[#111315] text-white border-[#111315]'
                      : 'bg-[#F8F9FA] text-[#111315] border-[#DEE2E6]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold">{b.shortName}</span>
                    {b.id === 'cfv100c' ? (
                      <Check
                        className={`w-3.5 h-3.5 ${isActive ? 'text-[#4ADE80]' : 'text-[#15803D]'}`}
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className={`w-3.5 h-3.5 ${isActive ? 'text-[#FBBF24]' : 'text-[#B45309]'}`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div
                    className={`text-[10px] mt-0.5 tabular-nums-mono ${
                      isActive ? 'text-white/75' : 'text-[#525866]'
                    }`}
                  >
                    {b.id === 'cfv100c' ? '适配 12/12 机型' : '适配 8/12 机型'} · {b.weightGrams}g
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Active Rig Snapshot Card with Live Camera + Lens Paired Image */}
        <div className="bg-white border border-[#DEE2E6] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#525866]">当前工作台装机方案</span>
            <span className={`text-xs font-bold ${statusLabel.cls}`}>{statusLabel.text}</span>
          </div>
          <RigAssemblyVisualizer
            camera={camera}
            backend={backend}
            lens={lens}
            board={board}
            hasInterference={Boolean(report.interferenceWarning?.active)}
            interferenceBadge={report.interferenceWarning?.shortBadge}
            totalWeightGrams={totalWeightGrams}
            compact
          />
          <div>
            <p className="text-sm font-bold text-[#111315]">
              {camera.name} + {lens.shortName}
            </p>
            <p className="text-xs text-[#525866] mt-0.5 tabular-nums-mono">
              {backend.shortName} · {board.shortName} · 总重 {(totalWeightGrams / 1000).toFixed(2)} kg
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => onOpenRigSubView('configurator')}
              className="min-h-[44px] px-3 py-2 text-xs font-semibold bg-[#C8281E] text-white active:bg-[#A61E16] rounded-[3px] flex items-center justify-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>法兰距校验</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenOpticsSubView('simulator')}
              className="min-h-[44px] px-3 py-2 text-xs font-semibold bg-[#F8F9FA] text-[#111315] border border-[#DEE2E6] active:border-[#111315] rounded-[3px] flex items-center justify-center gap-1.5"
            >
              <CircleDot className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
              <span>测像场余量</span>
            </button>
          </div>
        </div>

        {/* 4. 6 Direct Content Directory Cards (Clear PWA Feature Map) */}
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xs font-bold text-[#111315]">全部核心功能直达</h2>
            <span className="text-[11px] text-[#525866]">点击即开，无需长页翻找</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onOpenCatalogSubTab('official-charts')}
              className="text-left p-3.5 bg-white border border-[#DEE2E6] active:border-[#111315] rounded-[3px] space-y-1.5 min-h-[92px]"
            >
              <div className="flex items-center justify-between">
                <Table2 className="w-4 h-4 text-[#111315]" aria-hidden="true" />
                <span className="text-[10px] tabular-nums-mono text-[#15803D] font-semibold">12 机型</span>
              </div>
              <div className="text-xs font-bold text-[#111315]">官方镜头适配清单</div>
              <p className="text-[11px] text-[#525866] leading-snug">
                ALPA / Cambo / Arca / Linhof 逐镜核验
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenCatalogSubTab('pico-m645')}
              className="text-left p-3.5 bg-white border border-[#DEE2E6] active:border-[#111315] rounded-[3px] space-y-1.5 min-h-[92px]"
            >
              <div className="flex items-center justify-between">
                <Aperture className="w-4 h-4 text-[#C8281E]" aria-hidden="true" />
                <span className="text-[10px] tabular-nums-mono text-[#C8281E] font-semibold">22 支</span>
              </div>
              <div className="text-xs font-bold text-[#111315]">Pico · 飞思/玛米亚</div>
              <p className="text-[11px] text-[#525866] leading-snug">
                蓝圈 LS / M645 成像圈标尺与移轴余量
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenCatalogSubTab('pico-hc-hcd')}
              className="text-left p-3.5 bg-white border border-[#DEE2E6] active:border-[#111315] rounded-[3px] space-y-1.5 min-h-[92px]"
            >
              <div className="flex items-center justify-between">
                <Camera className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                <span className="text-[10px] tabular-nums-mono text-[#1D4ED8] font-semibold">12 支</span>
              </div>
              <div className="text-xs font-bold text-[#111315]">Pico · 哈苏 HC/HCD</div>
              <p className="text-[11px] text-[#525866] leading-snug">
                010909 适配明细与闲鱼二手实时价区
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenCatalogSubTab('contax-645')}
              className="text-left p-3.5 bg-white border border-[#DEE2E6] active:border-[#111315] rounded-[3px] space-y-1.5 min-h-[92px]"
            >
              <div className="flex items-center justify-between">
                <Aperture className="w-4 h-4 text-[#926B1F]" aria-hidden="true" />
                <span className="text-[10px] tabular-nums-mono text-[#926B1F] font-semibold">9 支</span>
              </div>
              <div className="text-xs font-bold text-[#111315]">康泰时 645 蔡司</div>
              <p className="text-[11px] text-[#525866] leading-snug">
                全系参数、Ø72–90mm 成像圈、重量与闲鱼价
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenCatalogSubTab('pentax-645')}
              className="text-left p-3.5 bg-white border border-[#DEE2E6] active:border-[#111315] rounded-[3px] space-y-1.5 min-h-[92px]"
            >
              <div className="flex items-center justify-between">
                <Aperture className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                <span className="text-[10px] tabular-nums-mono text-[#15803D] font-semibold">32 支</span>
              </div>
              <div className="text-xs font-bold text-[#111315]">宾得 Pentax 645</div>
              <p className="text-[11px] text-[#525866] leading-snug">
                A/FA/D FA/DA 全系 · 010912 免供电直装
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenCatalogSubTab('pentax-645')}
              className="text-left p-3.5 bg-white border border-[#DEE2E6] active:border-[#111315] rounded-[3px] space-y-1.5 min-h-[92px]"
            >
              <div className="flex items-center justify-between">
                <Aperture className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                <span className="text-[10px] tabular-nums-mono text-[#15803D] font-semibold">32 支</span>
              </div>
              <div className="text-xs font-bold text-[#111315]">宾得 Pentax 645</div>
              <p className="text-[11px] text-[#525866] leading-snug">
                A/FA/D FA/DA 全系 · 010912 免供电直装
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenCatalogSubTab('cameras')}
              className="text-left p-3.5 bg-white border border-[#DEE2E6] active:border-[#111315] rounded-[3px] space-y-1.5 min-h-[92px]"
            >
              <div className="flex items-center justify-between">
                <SlidersHorizontal className="w-4 h-4 text-[#111315]" aria-hidden="true" />
                <span className="text-[10px] tabular-nums-mono text-[#525866] font-semibold">4 品牌</span>
              </div>
              <div className="text-xs font-bold text-[#111315]">12 款机身 & 7 大接板</div>
              <p className="text-[11px] text-[#525866] leading-snug">
                重量、移轴行程、上市年份与接板互通
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenOpticsSubView('dof')}
              className="text-left p-3.5 bg-white border border-[#DEE2E6] active:border-[#111315] rounded-[3px] space-y-1.5 min-h-[92px]"
            >
              <div className="flex items-center justify-between">
                <Focus className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                <span className="text-[10px] tabular-nums-mono text-[#15803D] font-semibold">100MP</span>
              </div>
              <div className="text-xs font-bold text-[#111315]">景深与沙姆俯仰</div>
              <p className="text-[11px] text-[#525866] leading-snug">
                超焦距、3.76µm 衍射校验与 Tilt 楔形区
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenRigSubView('radar')}
              className="text-left p-3.5 bg-white border border-[#DEE2E6] active:border-[#111315] rounded-[3px] space-y-1.5 min-h-[92px]"
            >
              <div className="flex items-center justify-between">
                <Sparkles className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
                <span className="text-[10px] tabular-nums-mono text-[#B45309] font-semibold">4 维度</span>
              </div>
              <div className="text-xs font-bold text-[#111315]">技术参数雷达对比</div>
              <p className="text-[11px] text-[#525866] leading-snug">
                重量、移轴、法兰距兼容性与便携性同图对照
              </p>
            </button>
          </div>
        </div>

        {/* 5. Popular 1-Tap Architectural Rig Presets */}
        <div className="space-y-2">
          <h2 className="text-xs font-bold text-[#111315]">常用建筑实战组合（一键装机校验）</h2>
          <div className="bg-white border border-[#DEE2E6] divide-y divide-[#DEE2E6]">
            {[
              {
                label: 'Arca-Swiss Pico + X2D 100C + 47mm XL',
                meta: '官方 OK* · 010905 10mm 凹板 · 套装自带 10/15cm 轨',
                camId: 'arca-pico',
                be: 'x2d100c' as BackendId,
                lensId: 'schneider-47-xl',
                boardId: 'arca-b-rec10',
              },
              {
                label: 'Linhof Techno + CFV 100C + 35mm XL',
                meta: '001015 12mm 舒适凹板 · 广角袋式皮腔',
                camId: 'linhof-techno',
                be: 'cfv100c' as BackendId,
                lensId: 'schneider-35-xl',
                boardId: 'linhof-rec12',
              },
              {
                label: 'ALPA 12 MAX + CFV 100C + 安古龙 38mm XL',
                meta: 'Ø137mm 巨幅像场 · 跑满全向机械移轴',
                camId: 'alpa-12-max',
                be: 'cfv100c' as BackendId,
                lensId: 'schneider-38-xl',
                boardId: 'alpa-sb17',
              },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  onLoadScenario(preset.camId, preset.be, preset.lensId, preset.boardId);
                  onOpenRigSubView('configurator');
                }}
                className="w-full text-left px-3.5 py-3 flex items-center justify-between gap-3 active:bg-[#F1F3F5] min-h-[56px]"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#111315] truncate">{preset.label}</div>
                  <div className="text-[11px] text-[#525866] truncate mt-0.5">{preset.meta}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#525866] shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
