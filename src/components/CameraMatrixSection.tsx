import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  AlertTriangle,
  X as XIcon,
  SlidersHorizontal,
  ShieldCheck,
  FileImage,
  Search,
  ExternalLink,
} from 'lucide-react';
import {
  BACKENDS,
  BackendId,
  BOARD_ECOSYSTEMS,
  BrandId,
  CameraArchitecture,
  CAMERAS,
  CameraModel,
  CONTAX_645_LENSES,
  CONTAX_645_SYSTEM_REQ,
  LENSES,
  OFFICIAL_CAMERA_LENS_MATRIX,
  PENTAX_645_LENSES,
  PENTAX_645_SYSTEM_REQ,
  Pentax645SeriesId,
  PICO_CASE_STUDY_LINKS,
  PICO_HASSELBLAD_H_LENSES,
  PICO_HASSELBLAD_H_SYSTEM_REQ,
  PICO_M645_LENSES,
  PICO_M645_SYSTEM_REQ,
} from '../data/equipment';
import {
  ALL_CAMERA_OFFICIAL_LENS_CHARTS,
  ChartCellStatus,
  getOfficialChartLensXianyuPrice,
  OfficialChartLensRow,
} from '../data/officialLensCharts';
import { CustomPreviewLens, RigAssemblyVisualizer } from './RigAssemblyVisualizer';
import { PicoSystemBlueprintPanel } from './PicoSystemBlueprintPanel';

export type MatrixSubTab =
  | 'official-charts'
  | 'official-lenses'
  | 'pico-hc-hcd'
  | 'pico-m645'
  | 'contax-645'
  | 'pentax-645'
  | 'cameras'
  | 'boards';

interface CameraMatrixSectionProps {
  selectedBackendId: BackendId;
  selectedCameraId: string;
  activeSubTab?: MatrixSubTab;
  onChangeSubTab?: (tab: MatrixSubTab) => void;
  selectedChartCameraId?: string;
  onChangeChartCameraId?: (cameraId: string) => void;
  onLoadCameraToRig: (cameraId: string) => void;
  onLoadOfficialRig: (
    cameraId: string,
    backendId: BackendId,
    lensId: string,
    boardId: string
  ) => void;
}

const BRAND_FILTERS: { value: 'ALL' | BrandId; label: string }[] = [
  { value: 'ALL', label: '全部品牌 (12)' },
  { value: 'ALPA', label: 'ALPA (3)' },
  { value: 'Cambo', label: 'Cambo (2)' },
  { value: 'Arca-Swiss', label: 'Arca-Swiss (3)' },
  { value: 'Linhof', label: 'Linhof (4)' },
];

const ARCH_FILTERS: { value: 'ALL' | CameraArchitecture; label: string }[] = [
  { value: 'ALL', label: '全部架构' },
  { value: 'pancake', label: '平板式 Pancake' },
  { value: 'folding-bellows', label: '折叠折床皮腔' },
  { value: 'monorail-bellows', label: '单/双轨皮腔' },
];

const BOARD_STANDARD_NAMES: Record<string, string> = {
  'alpa-mount': 'ALPA SB/LB 专口',
  'cambo-wrs': 'Cambo WRS 调焦板',
  'cambo-acb': 'Cambo ACB 模块板',
  'arca-r-mount': 'Arca R-Mount',
  'arca-b-mount': 'Arca B-Mount 快拆',
  'arca-110': 'Arca 110×110mm',
  'linhof-96x99': 'Linhof 96×99mm',
};

export const CameraMatrixSection: React.FC<CameraMatrixSectionProps> = ({
  selectedBackendId,
  selectedCameraId,
  activeSubTab: controlledSubTab,
  onChangeSubTab,
  selectedChartCameraId: controlledChartCameraId,
  onChangeChartCameraId,
  onLoadCameraToRig,
  onLoadOfficialRig,
}) => {
  const [brandFilter, setBrandFilter] = useState<'ALL' | BrandId>('ALL');
  const [archFilter, setArchFilter] = useState<'ALL' | CameraArchitecture>('ALL');
  const [onlyBackendCompatible, setOnlyBackendCompatible] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'year-desc' | 'year-asc' | 'weight-asc'>('default');
  const [pinnedIds, setPinnedIds] = useState<string[]>([
    'alpa-12-plus',
    'arca-pico',
    'linhof-techno',
  ]);
  const [internalSubTab, setInternalSubTab] = useState<MatrixSubTab>('official-charts');
  const [internalChartCameraId, setInternalChartCameraId] = useState<string>('arca-pico');
  const activeSubTab = controlledSubTab ?? internalSubTab;
  const setActiveSubTab = (tab: MatrixSubTab) => {
    setInternalSubTab(tab);
    onChangeSubTab?.(tab);
  };
  const selectedChartCameraId = controlledChartCameraId ?? internalChartCameraId;
  const setSelectedChartCameraId = (id: string) => {
    setInternalChartCameraId(id);
    onChangeChartCameraId?.(id);
  };
  const [chartGroupFilter, setChartGroupFilter] = useState<string>('ALL');
  const [chartSearchQuery, setChartSearchQuery] = useState<string>('');
  const [showPicoReferenceImg, setShowPicoReferenceImg] = useState<boolean>(false);
  const [picoSeriesFilter, setPicoSeriesFilter] = useState<'ALL' | 'HC' | 'HCD'>('ALL');
  const [picoTypeFilter, setPicoTypeFilter] = useState<'ALL' | 'prime' | 'zoom'>('ALL');
  const [picoPriceSort, setPicoPriceSort] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [m645SeriesFilter, setM645SeriesFilter] = useState<
    'ALL' | 'blue-ring-ls' | 'mamiya-afd' | 'mamiya-mf'
  >('ALL');
  const [m645TypeFilter, setM645TypeFilter] = useState<'ALL' | 'prime' | 'zoom'>('ALL');
  const [m645Sort, setM645Sort] = useState<
    'default' | 'ic-desc' | 'price-asc' | 'price-desc' | 'weight-asc'
  >('default');
  const [contaxCategoryFilter, setContaxCategoryFilter] = useState<
    'ALL' | 'wide' | 'standard-macro' | 'tele' | 'zoom'
  >('ALL');
  const [contaxSort, setContaxSort] = useState<
    'default' | 'ic-desc' | 'weight-asc' | 'price-asc' | 'price-desc'
  >('default');
  const [pentaxSeriesFilter, setPentaxSeriesFilter] = useState<'ALL' | Pentax645SeriesId>('ALL');
  const [pentaxTypeFilter, setPentaxTypeFilter] = useState<'ALL' | 'prime' | 'zoom'>('ALL');
  const [pentaxOnlyMechRing, setPentaxOnlyMechRing] = useState<boolean>(false);
  const [pentaxSort, setPentaxSort] = useState<
    'default' | 'ic-desc' | 'weight-asc' | 'price-asc' | 'price-desc'
  >('default');
  const [officialBackendView, setOfficialBackendView] = useState<BackendId>(selectedBackendId);
  const [inspectedCell, setInspectedCell] = useState<{ cameraId: string; lensId: string }>({
    cameraId: 'arca-pico',
    lensId: 'schneider-47-xl',
  });

  const [chartPreviewRow, setChartPreviewRow] = useState<OfficialChartLensRow | null>(null);
  const [selectedHcPreviewId, setSelectedHcPreviewId] = useState<string>(
    PICO_HASSELBLAD_H_LENSES[0]?.id ?? ''
  );
  const [selectedM645PreviewId, setSelectedM645PreviewId] = useState<string>(
    PICO_M645_LENSES[2]?.id ?? PICO_M645_LENSES[0]?.id ?? ''
  );
  const [selectedContaxPreviewId, setSelectedContaxPreviewId] = useState<string>(
    CONTAX_645_LENSES[1]?.id ?? CONTAX_645_LENSES[0]?.id ?? ''
  );
  const [selectedPentaxPreviewId, setSelectedPentaxPreviewId] = useState<string>(
    PENTAX_645_LENSES.find((l) => l.id === 'p645-fa-35')?.id ?? PENTAX_645_LENSES[0]?.id ?? ''
  );

  const activeOfficialChart = useMemo(
    () =>
      ALL_CAMERA_OFFICIAL_LENS_CHARTS.find((c) => c.cameraId === selectedChartCameraId) ??
      ALL_CAMERA_OFFICIAL_LENS_CHARTS[0],
    [selectedChartCameraId]
  );

  const activeChartCamera = useMemo(
    () => CAMERAS.find((c) => c.id === activeOfficialChart.cameraId) ?? CAMERAS[0],
    [activeOfficialChart.cameraId]
  );

  const activeBackendObj = useMemo(
    () => BACKENDS.find((b) => b.id === selectedBackendId) ?? BACKENDS[0],
    [selectedBackendId]
  );

  const picoCameraObj = useMemo(
    () => CAMERAS.find((c) => c.id === 'arca-pico') ?? CAMERAS[0],
    []
  );

  const buildCustomPreviewFromChartRow = (row: OfficialChartLensRow | null): CustomPreviewLens | null => {
    if (!row) return null;
    if (row.configuratorLensId) {
      const matched = LENSES.find((l) => l.id === row.configuratorLensId);
      if (matched) {
        return {
          id: matched.id,
          name: matched.name,
          shortName: matched.shortName,
          focalLengthMm: matched.focalLengthMm,
          flangeFocalDistanceMm: matched.flangeFocalDistanceMm,
          imageCircleMm: matched.imageCircleMm,
          mountStyle: matched.brand === 'Canon' ? 'canon-tse' : 'copal0',
          isBulbous: matched.id === 'canon-tse-17',
          isFlaredWide: matched.id === 'schneider-38-xl' || matched.id === 'schneider-35-xl',
        };
      }
    }
    const focalMatch = row.lensName.match(/(\d+(?:\.\d+)?)\s*mm/i) ?? row.lensName.match(/\b(\d{2,3})\b/);
    const focal = focalMatch ? Math.round(parseFloat(focalMatch[1])) : 50;
    const lower = `${row.lensGroup} ${row.lensName}`.toLowerCase();
    const isCanon = lower.includes('canon') || lower.includes('ts-e');
    const isPhase = lower.includes('phase') || lower.includes('mamiya') || lower.includes('蓝圈');
    const isHc = lower.includes('hasselblad') || lower.includes('hc');
    const isContax = lower.includes('contax') || lower.includes('zeiss');
    const isPentax = lower.includes('pentax');
    const isArca30 = lower.includes('arca 30mm') || lower.includes('010530');
    return {
      id: `chart-${row.lensName}`,
      name: row.lensName,
      shortName: row.lensName,
      focalLengthMm: focal,
      flangeFocalDistanceMm: isCanon
        ? 44
        : isPentax
        ? 70.87
        : isContax
        ? 64.0
        : isPhase
        ? 63.3
        : isHc
        ? 61.6
        : Math.max(40, Math.round(focal * 0.95)),
      imageCircleMm: isArca30 ? 90 : isCanon ? 67.2 : isPentax ? 76 : isContax ? 76 : focal <= 40 ? 90 : 100,
      mountStyle: isCanon
        ? 'canon-tse'
        : isPentax
        ? 'pentax-645'
        : isContax
        ? 'contax-645'
        : isPhase
        ? 'phaseone-m645'
        : isHc
        ? 'hasselblad-hc'
        : 'copal0',
      isBulbous: isCanon && focal <= 17,
      isFlaredWide: !isCanon && !isContax && !isPentax && focal <= 38,
    };
  };

  const chartLensGroups = useMemo(() => {
    const groups = Array.from(new Set(activeOfficialChart.rows.map((r) => r.lensGroup)));
    return groups;
  }, [activeOfficialChart]);

  const renderChartBadge = (status: ChartCellStatus) => {
    if (status === 'OK') {
      return (
        <span className="inline-block px-2 py-0.5 text-[11px] font-bold tabular-nums-mono bg-[#15803D]/10 text-[#15803D] rounded-[2px]">
          OK
        </span>
      );
    }
    if (status === 'OK*') {
      return (
        <span className="inline-block px-2 py-0.5 text-[11px] font-bold tabular-nums-mono bg-[#1D4ED8]/10 text-[#1D4ED8] rounded-[2px]">
          OK*
        </span>
      );
    }
    if (status === 'NO TILT*') {
      return (
        <span className="inline-block px-2 py-0.5 text-[11px] font-bold tabular-nums-mono bg-[#B45309]/10 text-[#B45309] rounded-[2px]">
          NO TILT*
        </span>
      );
    }
    if (status === 'NO MOVEMENT*') {
      return (
        <span className="inline-block px-2 py-0.5 text-[11px] font-bold tabular-nums-mono bg-[#B45309]/12 text-[#B45309] rounded-[2px]">
          NO MOVEMENT*
        </span>
      );
    }
    return (
      <span className="inline-block px-2 py-0.5 text-[11px] font-bold tabular-nums-mono bg-[#C8281E]/10 text-[#B91C1C] rounded-[2px]">
        X
      </span>
    );
  };

  const renderPicoCaseLinksBlock = (
    tabKey: 'arca-pico' | 'contax-645' | 'pentax-645' | 'pico-m645' | 'pico-hc-hcd'
  ) => {
    const items = PICO_CASE_STUDY_LINKS.filter((link) => link.relevantTabs.includes(tabKey));
    return (
      <div className="border border-[#DEE2E6] bg-[#F8F9FA] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 border-b border-[#DEE2E6] pb-2.5">
          <div>
            <h4 className="text-sm font-bold text-[#111315]">
              Arca-Swiss Pico 镜头实战案例、官方接板与社区参考链接
            </h4>
            <p className="text-[11px] text-[#525866] mt-0.5">
              已核验直链 · 含官方 Pentax 645（010912）/ Contax 645（010914）/ M645（010915）/ 哈苏 H（010909）接板与实测资源
            </p>
          </div>
          <span className="text-[11px] tabular-nums-mono text-[#525866] shrink-0">
            共 {items.length} 条外链（新窗口打开）
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {items.map((item) => {
            const categoryTone =
              item.category === 'official'
                ? 'text-[#15803D]'
                : item.category === 'video'
                ? 'text-[#C8281E]'
                : item.category === 'field-review'
                ? 'text-[#1D4ED8]'
                : 'text-[#926B1F]';
            return (
              <a
                key={`${tabKey}-${item.id}`}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block bg-white border border-[#DEE2E6] hover:border-[#111315] p-3 transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className={`font-bold ${categoryTone}`}>{item.categoryLabel}</span>
                  <span className="inline-flex items-center gap-1 text-[#525866] tabular-nums-mono truncate">
                    <span className="truncate">{item.source}</span>
                    <ExternalLink
                      className="w-3 h-3 shrink-0 group-hover:text-[#111315]"
                      aria-hidden="true"
                    />
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#111315] group-hover:text-[#C8281E] leading-snug transition-colors">
                  {item.title}
                </div>
                <p className="text-[11px] text-[#525866] leading-relaxed">{item.summary}</p>
              </a>
            );
          })}
        </div>
      </div>
    );
  };

  // Sync officialBackendView when user toggles the global backend in Hero
  React.useEffect(() => {
    setOfficialBackendView(selectedBackendId);
  }, [selectedBackendId]);

  const filteredCameras = useMemo(() => {
    const base = CAMERAS.filter((c) => {
      if (brandFilter !== 'ALL' && c.brand !== brandFilter) return false;
      if (archFilter !== 'ALL' && c.architecture !== archFilter) return false;
      if (onlyBackendCompatible && !c.supportedBackends.includes(selectedBackendId)) return false;
      return true;
    });
    if (sortBy === 'year-desc') return [...base].sort((a, b) => b.releaseYear - a.releaseYear);
    if (sortBy === 'year-asc') return [...base].sort((a, b) => a.releaseYear - b.releaseYear);
    if (sortBy === 'weight-asc') return [...base].sort((a, b) => a.weightGrams - b.weightGrams);
    return base;
  }, [brandFilter, archFilter, onlyBackendCompatible, selectedBackendId, sortBy]);

  const pinnedCameras = useMemo(
    () =>
      pinnedIds
        .map((id) => CAMERAS.find((c) => c.id === id))
        .filter((c): c is CameraModel => Boolean(c)),
    [pinnedIds]
  );

  const togglePin = (id: string) => {
    setPinnedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <section id="matrix" className="border-b border-[#DEE2E6] bg-white">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 md:py-14">
        {/* Section Heading + Sub-View Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 sm:pb-8 border-b border-[#DEE2E6]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#525866]">
              01. 机身矩阵与接板生态 · 4 品牌 12 款代表机型（2004–2024）
            </p>
            <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-[#111315]">
              四品牌技术相机参数对比与镜头接板互通图谱
            </h2>
            <p className="text-xs sm:text-sm text-[#525866] leading-relaxed">
              完整覆盖平板刚性体系（ALPA 12 MAX / PLUS / STC、Cambo WRS、Arca Rm3di）、现代紧凑单轨（Arca-Swiss Pico / Cambo Actus）与德系折叠/双轨皮腔（Linhof 全系 4 款），并标注各机型上市年份与接板跨机复用能力。
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:inline-flex md:flex-wrap gap-1 md:gap-0 p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px] shrink-0 self-stretch md:self-auto">
            <button
              type="button"
              onClick={() => setActiveSubTab('official-charts')}
              className={`min-h-[40px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 text-center ${
                activeSubTab === 'official-charts'
                  ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                  : 'text-[#525866] hover:text-[#111315] border border-transparent'
              }`}
            >
              官方镜头清单 (12)
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('pico-m645')}
              className={`min-h-[40px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 text-center ${
                activeSubTab === 'pico-m645'
                  ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                  : 'text-[#525866] hover:text-[#111315] border border-transparent'
              }`}
            >
              Pico · 飞思/玛米亚 (22)
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('pico-hc-hcd')}
              className={`min-h-[40px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 text-center ${
                activeSubTab === 'pico-hc-hcd'
                  ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                  : 'text-[#525866] hover:text-[#111315] border border-transparent'
              }`}
            >
              Pico · 哈苏报价 (12)
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('contax-645')}
              className={`min-h-[40px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 text-center ${
                activeSubTab === 'contax-645'
                  ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                  : 'text-[#525866] hover:text-[#111315] border border-transparent'
              }`}
            >
              康泰时 645 蔡司 (9)
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('pentax-645')}
              className={`min-h-[40px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 text-center ${
                activeSubTab === 'pentax-645'
                  ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                  : 'text-[#525866] hover:text-[#111315] border border-transparent'
              }`}
            >
              宾得 645 全系 (32)
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('official-lenses')}
              className={`min-h-[40px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 text-center ${
                activeSubTab === 'official-lenses'
                  ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                  : 'text-[#525866] hover:text-[#111315] border border-transparent'
              }`}
            >
              12×8 核心对比
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('cameras')}
              className={`min-h-[40px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 text-center ${
                activeSubTab === 'cameras'
                  ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                  : 'text-[#525866] hover:text-[#111315] border border-transparent'
              }`}
            >
              12 款机身参数
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('boards')}
              className={`min-h-[40px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 text-center ${
                activeSubTab === 'boards'
                  ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                  : 'text-[#525866] hover:text-[#111315] border border-transparent'
              }`}
            >
              7 大接板生态
            </button>
          </div>
        </div>

        {activeSubTab === 'official-charts' ? (
          /* Sub-View: Per-Camera Official Lens Identification Charts (All 12 Cameras) */
          <div className="pt-8 space-y-6">
            {/* 12-Camera Selector Grid */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#111315]">
                  选择机身查看对应的官方镜头识别适配清单（统一按 OK / OK* / NO MOVEMENT* / X 标定）：
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[11px]">
                  <span className="text-[#15803D] font-bold">OK 标准直装</span>
                  <span className="text-[#1D4ED8] font-bold">OK* 需凹板/广角皮腔/延伸筒</span>
                  <span className="text-[#B45309] font-bold">NO MOVEMENT* 仅合焦无移轴</span>
                  <span className="text-[#B91C1C] font-bold">X 不支持</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {ALL_CAMERA_OFFICIAL_LENS_CHARTS.map((chart) => {
                  const isActive = chart.cameraId === activeOfficialChart.cameraId;
                  return (
                    <button
                      key={chart.cameraId}
                      type="button"
                      onClick={() => {
                        setSelectedChartCameraId(chart.cameraId);
                        setChartGroupFilter('ALL');
                        setChartPreviewRow(null);
                      }}
                      className={`px-3 py-2 text-left border rounded-[2px] transition-colors duration-150 ${
                        isActive
                          ? 'bg-[#111315] text-white border-[#111315]'
                          : 'bg-[#F8F9FA] text-[#111315] border-[#DEE2E6] hover:border-[#111315]'
                      }`}
                    >
                      <div
                        className={`text-[10px] ${
                          isActive ? 'text-white/70' : 'text-[#525866]'
                        }`}
                      >
                        {chart.brand}
                      </div>
                      <div className="text-xs font-semibold truncate mt-0.5">
                        {chart.cameraName.replace(`${chart.brand} `, '')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Camera Chart Header & Asterisk Rule Banner */}
            <div className="p-5 bg-[#F8F9FA] border border-[#DEE2E6] space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#DEE2E6]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                    <h3 className="text-base font-bold text-[#111315]">
                      {activeOfficialChart.cameraName} · 官方镜头适配清单
                    </h3>
                    <span className="text-xs text-[#525866]">
                      （{activeOfficialChart.rows.length} 条核验条目）
                    </span>
                  </div>
                  <p className="text-xs text-[#525866] mt-1">
                    资料来源：{activeOfficialChart.sourceLabel}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeOfficialChart.referenceImageUrl && (
                    <button
                      type="button"
                      onClick={() => setShowPicoReferenceImg((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-[3px] transition-colors whitespace-nowrap shrink-0 ${
                        showPicoReferenceImg
                          ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                          : 'bg-white text-[#111315] border-[#DEE2E6] hover:border-[#111315]'
                      }`}
                    >
                      <FileImage className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{showPicoReferenceImg ? '收起官方原图' : '展开 Pico 官方原表图片'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onLoadCameraToRig(activeOfficialChart.cameraId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#111315] text-white hover:bg-[#C8281E] rounded-[3px] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>在配置器中测试 {activeOfficialChart.cameraName}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Asterisk Rule Highlight */}
              <div className="px-3.5 py-2.5 bg-white border border-[#1D4ED8]/30 text-xs text-[#111315]">
                <strong className="text-[#1D4ED8]">星号 (*) 硬件规则：</strong>
                {activeOfficialChart.asteriskRule}
              </div>

              {/* System Notes */}
              <ul className="space-y-1 text-xs text-[#525866] leading-relaxed">
                {activeOfficialChart.systemNotes.map((note, idx) => (
                  <li key={idx}>· {note}</li>
                ))}
              </ul>

              {/* Collapsible Official Reference Image for Arca-Swiss Pico */}
              {activeOfficialChart.referenceImageUrl && showPicoReferenceImg && (
                <div className="pt-3 border-t border-[#DEE2E6] space-y-2">
                  <p className="text-xs font-medium text-[#111315]">
                    {activeOfficialChart.referenceImageCaption}
                  </p>
                  <div className="border border-[#DEE2E6] bg-white p-2 overflow-x-auto">
                    <img
                      src={activeOfficialChart.referenceImageUrl}
                      alt={activeOfficialChart.referenceImageCaption ?? activeOfficialChart.cameraName}
                      className="w-full max-w-[1180px] h-auto mx-auto block"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Official Arca-Swiss France Modular System Blueprint & SKU Catalog */}
            {activeOfficialChart.cameraId === 'arca-pico' && (
              <PicoSystemBlueprintPanel
                selectedBackendId={selectedBackendId}
                onJumpToSubTab={(tab) => setActiveSubTab(tab)}
              />
            )}

            {/* Live Paired Camera + Lens Preview for Selected Official Chart Camera */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#111315]">
                  当前选定机身与镜头实时合体预览（点击下方任意镜头行即可实时换镜预览）：
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeOfficialChart.rows.slice(0, 5).map((r, i) => {
                    const isPicked =
                      (chartPreviewRow?.lensName ?? activeOfficialChart.rows[0]?.lensName) ===
                      r.lensName;
                    return (
                      <button
                        key={`quick-prev-${i}`}
                        type="button"
                        onClick={() => setChartPreviewRow(r)}
                        className={`px-2 py-1 text-[11px] border rounded-[2px] transition-colors ${
                          isPicked
                            ? 'bg-[#111315] text-white border-[#111315]'
                            : 'bg-white text-[#525866] border-[#DEE2E6] hover:border-[#111315] hover:text-[#111315]'
                        }`}
                      >
                        {r.lensName}
                      </button>
                    );
                  })}
                </div>
              </div>
              <RigAssemblyVisualizer
                camera={activeChartCamera}
                backend={activeBackendObj}
                lens={LENSES[4]}
                customLens={buildCustomPreviewFromChartRow(
                  chartPreviewRow ?? activeOfficialChart.rows[0] ?? null
                )}
                hasInterference={
                  selectedBackendId === 'x2d100c' &&
                  (chartPreviewRow ?? activeOfficialChart.rows[0])?.hbdX === 'X'
                }
                interferenceBadge="该组合 X2D 100C 官方不支持"
                compact
              />
            </div>

            {/* Lens Group Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                <button
                  type="button"
                  onClick={() => setChartGroupFilter('ALL')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                    chartGroupFilter === 'ALL'
                      ? 'bg-[#111315] text-white'
                      : 'text-[#525866] hover:text-[#111315]'
                  }`}
                >
                  全部镜群 ({activeOfficialChart.rows.length})
                </button>
                {chartLensGroups.map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setChartGroupFilter(group)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                      chartGroupFilter === group
                        ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                        : 'text-[#525866] hover:text-[#111315] border border-transparent'
                    }`}
                  >
                    {group}
                  </button>
                ))}
              </div>

              {activeOfficialChart.cameraId === 'arca-pico' && (
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('pico-hc-hcd')}
                    className="text-xs font-medium text-[#1D4ED8] hover:underline"
                  >
                    Pico 哈苏 HC / HCD (12) →
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('pico-m645')}
                    className="text-xs font-medium text-[#C8281E] hover:underline"
                  >
                    Pico 飞思 / 玛米亚 M645 及成像圈 (22) →
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('contax-645')}
                    className="text-xs font-medium text-[#926B1F] hover:underline"
                  >
                    康泰时 645 蔡司 (9) →
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('pentax-645')}
                    className="text-xs font-medium text-[#15803D] hover:underline"
                  >
                    宾得 645 全系 (32) →
                  </button>
                </div>
              )}
            </div>

            {/* Quick Lens Search inside Active Official Chart */}
            <div className="relative max-w-md">
              <Search
                className="w-3.5 h-3.5 text-[#525866] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={chartSearchQuery}
                onChange={(e) => setChartSearchQuery(e.target.value)}
                placeholder={`筛选 ${activeOfficialChart.cameraName} 清单中的镜头（如 38 / 47 / 90 / HR）`}
                className="w-full h-10 pl-9 pr-3 text-xs bg-white text-[#111315] placeholder:text-[#868E96] border border-[#DEE2E6] focus:border-[#111315] rounded-[3px] focus:outline-none"
              />
            </div>

            {(() => {
              const q = chartSearchQuery.trim().toLowerCase();
              const visibleRows = activeOfficialChart.rows.filter((row) => {
                if (chartGroupFilter !== 'ALL' && row.lensGroup !== chartGroupFilter) return false;
                if (
                  q &&
                  !`${row.lensGroup} ${row.lensName} ${row.boardOrNote}`.toLowerCase().includes(q)
                ) {
                  return false;
                }
                return true;
              });

              return (
                <>
                  {/* Mobile Native Card List (Zero Horizontal Scrolling) */}
                  <div className="md:hidden space-y-2.5">
                    {visibleRows.map((row, idx) => {
                      const isPreviewed =
                        (chartPreviewRow?.lensName ?? activeOfficialChart.rows[0]?.lensName) ===
                        row.lensName;
                      const quote = getOfficialChartLensXianyuPrice(row.lensGroup, row.lensName);
                      return (
                      <div
                        key={`m-${row.lensGroup}-${row.lensName}-${idx}`}
                        onClick={() => setChartPreviewRow(row)}
                        className={`bg-white border p-3.5 space-y-2.5 cursor-pointer transition-colors ${
                          isPreviewed ? 'border-[#1D4ED8] bg-[#1D4ED8]/[0.03]' : 'border-[#DEE2E6]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-medium text-[#525866]">
                              {row.lensGroup}
                            </div>
                            <div className="text-sm font-bold text-[#111315] mt-0.5">
                              {row.lensName}
                            </div>
                          </div>
                        </div>

                        <div className="bg-[#F8F9FA] border border-[#DEE2E6] px-2.5 py-2 space-y-0.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[10px] text-[#525866]">闲鱼二手参考价</span>
                            <span className="text-xs font-bold tabular-nums-mono text-[#C8281E]">
                              {quote.label}
                            </span>
                          </div>
                          <p className="text-[10px] text-[#525866] leading-snug">{quote.note}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div className="bg-[#F8F9FA] border border-[#DEE2E6] px-2.5 py-2 flex items-center justify-between gap-1">
                            <span className="text-[10px] text-[#525866]">CFV (HBD-V)</span>
                            {renderChartBadge(row.hbdV)}
                          </div>
                          <div className="bg-[#F8F9FA] border border-[#DEE2E6] px-2.5 py-2 flex items-center justify-between gap-1">
                            <span className="text-[10px] text-[#525866]">X2D (HBD-X)</span>
                            {renderChartBadge(row.hbdX)}
                          </div>
                        </div>

                        <p className="text-xs text-[#525866] leading-relaxed">{row.boardOrNote}</p>

                        {row.configuratorLensId && (
                          <button
                            type="button"
                            onClick={() => {
                              const useX2d =
                                selectedBackendId === 'x2d100c' && row.hbdX !== 'X';
                              const targetBackend: BackendId = useX2d ? 'x2d100c' : 'cfv100c';
                              const targetBoard =
                                (targetBackend === 'x2d100c'
                                  ? row.recommendedBoardIdX
                                  : row.recommendedBoardIdV) ?? '';
                              onLoadOfficialRig(
                                activeOfficialChart.cameraId,
                                targetBackend,
                                row.configuratorLensId!,
                                targetBoard
                              );
                            }}
                            className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#111315] text-white active:bg-[#C8281E] rounded-[3px]"
                          >
                            <span>载入装机校验</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      );
                    })}
                    {visibleRows.length === 0 && (
                      <div className="bg-white border border-[#DEE2E6] p-6 text-center text-xs text-[#525866]">
                        当前筛选条件下无匹配镜头条目。
                      </div>
                    )}
                  </div>

                  {/* Desktop Official Chart Table */}
                  <div className="hidden md:block border border-[#DEE2E6] overflow-x-auto touch-scroll-x bg-white">
                    <table className="w-full text-left border-collapse min-w-[1140px]">
                      <thead>
                        <tr className="bg-[#F1F3F5] border-b border-[#DEE2E6] text-[11px] font-medium text-[#525866]">
                          <th className="py-3 px-4 w-[145px]">镜头系列</th>
                          <th className="py-3 px-4 w-[225px]">镜头型号</th>
                          <th className="py-3 px-3 text-center w-[155px]">
                            {activeOfficialChart.hbdVLabel}
                          </th>
                          <th className="py-3 px-3 text-center w-[155px]">
                            {activeOfficialChart.hbdXLabel}
                          </th>
                          <th className="py-3 px-4 w-[205px]">闲鱼二手参考价 (RMB)</th>
                          <th className="py-3 px-4">接板型号 / 广角皮腔与实测备注</th>
                          <th className="py-3 px-4 text-right w-[110px]">联动校验</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DEE2E6] text-xs">
                        {visibleRows.map((row, idx) => {
                          const isPreviewed =
                            (chartPreviewRow?.lensName ?? activeOfficialChart.rows[0]?.lensName) ===
                            row.lensName;
                          const quote = getOfficialChartLensXianyuPrice(
                            row.lensGroup,
                            row.lensName
                          );
                          return (
                          <tr
                            key={`${row.lensGroup}-${row.lensName}-${idx}`}
                            onClick={() => setChartPreviewRow(row)}
                            className={`cursor-pointer transition-colors align-top ${
                              isPreviewed ? 'bg-[#1D4ED8]/[0.05]' : 'hover:bg-[#F8F9FA]'
                            }`}
                          >
                            <td className="py-3 px-4 text-[#525866] font-medium whitespace-nowrap">
                              {row.lensGroup}
                            </td>
                            <td className="py-3 px-4 font-semibold text-[#111315] whitespace-nowrap">
                              {row.lensName}
                            </td>
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              {renderChartBadge(row.hbdV)}
                            </td>
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              {renderChartBadge(row.hbdX)}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-bold tabular-nums-mono text-[#C8281E] whitespace-nowrap">
                                {quote.label}
                              </div>
                              <div className="text-[11px] text-[#525866] mt-0.5 leading-snug">
                                {quote.note}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-[#525866] leading-relaxed">
                              {row.boardOrNote}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              {row.configuratorLensId ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const useX2d =
                                      selectedBackendId === 'x2d100c' && row.hbdX !== 'X';
                                    const targetBackend: BackendId = useX2d ? 'x2d100c' : 'cfv100c';
                                    const targetBoard =
                                      (targetBackend === 'x2d100c'
                                        ? row.recommendedBoardIdX
                                        : row.recommendedBoardIdV) ?? '';
                                    onLoadOfficialRig(
                                      activeOfficialChart.cameraId,
                                      targetBackend,
                                      row.configuratorLensId!,
                                      targetBoard
                                    );
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white border border-[#DEE2E6] text-[#111315] hover:border-[#111315] rounded-[2px] transition-colors"
                                >
                                  <span>载入校验</span>
                                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                                </button>
                              ) : (
                                <span className="text-[11px] text-[#868E96]">扩展参考</span>
                              )}
                            </td>
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()}

            {activeOfficialChart.cameraId === 'arca-pico' && renderPicoCaseLinksBlock('arca-pico')}
          </div>
        ) : activeSubTab === 'pico-hc-hcd' ? (
          /* Sub-View: Arca-Swiss Pico Official Hasselblad HC / HCD Compatibility List */
          <div className="pt-8 space-y-6">
            {/* System Hardware Requirement Blueprint Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#DEE2E6] bg-[#F8F9FA] divide-y lg:divide-y-0 lg:divide-x divide-[#DEE2E6]">
              <div className="lg:col-span-5 p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#111315]">
                  <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                  <span>Arca-Swiss Pico 官方哈苏 H 口必配硬件</span>
                </div>
                <dl className="space-y-2 text-xs">
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#DEE2E6]/70 pb-1.5">
                    <dt className="text-[#525866]">专用接板</dt>
                    <dd className="font-semibold text-[#111315] tabular-nums-mono text-right">
                      SKU {PICO_HASSELBLAD_H_SYSTEM_REQ.lensPlateSku} · Pico Hasselblad H Plate
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#DEE2E6]/70 pb-1.5">
                    <dt className="text-[#525866]">电子光圈控制盒</dt>
                    <dd className="font-semibold text-[#111315] tabular-nums-mono text-right">
                      SKU {PICO_HASSELBLAD_H_SYSTEM_REQ.eModuleSku} · Aperture Control E-Module
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#525866]">H 卡口法兰距 / 来源</dt>
                    <dd className="font-semibold text-[#1D4ED8] tabular-nums-mono text-right">
                      {PICO_HASSELBLAD_H_SYSTEM_REQ.flangeFocalDistanceMm} mm · arca-swiss-usa.com / arca-shop.de
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-7 p-5 space-y-2 text-xs text-[#525866] leading-relaxed">
                <p>
                  <strong className="text-[#111315]">电控与快门机制：</strong>
                  {PICO_HASSELBLAD_H_SYSTEM_REQ.shutterControlNote}
                </p>
                <p>
                  <strong className="text-[#111315]">HC 与 HCD 像场及移轴差异：</strong>
                  {PICO_HASSELBLAD_H_SYSTEM_REQ.bellowsClearanceNote}
                </p>
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {[
                    { value: 'ALL', label: '全部 H 系 (12)' },
                    { value: 'HC', label: 'HC 645 全像场 (9)' },
                    { value: 'HCD', label: 'HCD 48×36 数字像场 (3)' },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setPicoSeriesFilter(item.value as 'ALL' | 'HC' | 'HCD')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                        picoSeriesFilter === item.value
                          ? 'bg-[#111315] text-white'
                          : 'text-[#525866] hover:text-[#111315]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {[
                    { value: 'ALL', label: '定焦 + 变焦' },
                    { value: 'prime', label: '定焦镜头 (10)' },
                    { value: 'zoom', label: '变焦镜头 (2)' },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setPicoTypeFilter(item.value as 'ALL' | 'prime' | 'zoom')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                        picoTypeFilter === item.value
                          ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                          : 'text-[#525866] hover:text-[#111315] border border-transparent'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {[
                    { value: 'default', label: '按焦段排序' },
                    { value: 'price-asc', label: '闲鱼价 低→高' },
                    { value: 'price-desc', label: '闲鱼价 高→低' },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() =>
                        setPicoPriceSort(item.value as 'default' | 'price-asc' | 'price-desc')
                      }
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                        picoPriceSort === item.value
                          ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                          : 'text-[#525866] hover:text-[#111315] border border-transparent'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onLoadCameraToRig('arca-pico')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#111315] text-white hover:bg-[#C8281E] rounded-[3px] transition-colors whitespace-nowrap shrink-0"
              >
                <span>在配置器中查看 Arca-Swiss Pico</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Live Paired Arca-Swiss Pico × Hasselblad HC/HCD Preview */}
            {(() => {
              const hcLens =
                PICO_HASSELBLAD_H_LENSES.find((item) => item.id === selectedHcPreviewId) ??
                PICO_HASSELBLAD_H_LENSES[0];
              const focalMatch = hcLens.focalLengthLabel.match(/(\d+)/);
              const focalMm = focalMatch ? parseInt(focalMatch[1], 10) : 80;
              return (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-[#111315] mr-1">
                      点击切换 Pico × 哈苏 HC/HCD 合体预览：
                    </span>
                    {PICO_HASSELBLAD_H_LENSES.map((item) => (
                      <button
                        key={`prev-hc-${item.id}`}
                        type="button"
                        onClick={() => setSelectedHcPreviewId(item.id)}
                        className={`px-2 py-1 text-[11px] border rounded-[2px] transition-colors ${
                          hcLens.id === item.id
                            ? 'bg-[#111315] text-white border-[#111315]'
                            : 'bg-white text-[#525866] border-[#DEE2E6] hover:border-[#111315]'
                        }`}
                      >
                        {item.series} {item.focalLengthLabel}
                      </button>
                    ))}
                  </div>
                  <RigAssemblyVisualizer
                    camera={picoCameraObj}
                    backend={activeBackendObj}
                    lens={LENSES[4]}
                    customLens={{
                      id: hcLens.id,
                      name: hcLens.model,
                      shortName: hcLens.model,
                      focalLengthMm: focalMm,
                      flangeFocalDistanceMm: 61.6,
                      imageCircleMm: 68,
                      mountStyle: 'hasselblad-hc',
                    }}
                    totalWeightGrams={
                      picoCameraObj.weightGrams + activeBackendObj.weightGrams + hcLens.weightGrams
                    }
                    compact
                  />
                </div>
              );
            })()}

            {(() => {
              const filteredHc = PICO_HASSELBLAD_H_LENSES.filter((item) => {
                if (picoSeriesFilter !== 'ALL' && item.series !== picoSeriesFilter) return false;
                if (picoTypeFilter !== 'ALL' && item.type !== picoTypeFilter) return false;
                return true;
              })
                .slice()
                .sort((a, b) => {
                  if (picoPriceSort === 'price-asc') return a.xianyuPriceMinRmb - b.xianyuPriceMinRmb;
                  if (picoPriceSort === 'price-desc') return b.xianyuPriceMaxRmb - a.xianyuPriceMaxRmb;
                  return 0;
                });

              return (
                <>
                  {/* Mobile Native Cards for Hasselblad HC/HCD */}
                  <div className="md:hidden space-y-3">
                    {filteredHc.map((item) => (
                      <div
                        key={`m-hc-${item.id}`}
                        className="bg-white border border-[#DEE2E6] p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 text-[11px]">
                              <span
                                className={`font-bold tabular-nums-mono ${
                                  item.series === 'HC' ? 'text-[#15803D]' : 'text-[#1D4ED8]'
                                }`}
                              >
                                {item.series}
                              </span>
                              <span className="text-[#525866]">·</span>
                              <span className="text-[#525866]">
                                {item.type === 'prime' ? '定焦' : '变焦'}
                              </span>
                              <span className="text-[#525866]">·</span>
                              <span className="tabular-nums-mono text-[#525866]">
                                {item.weightGrams} g
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-[#111315] mt-0.5">
                              {item.model}
                            </h4>
                          </div>
                        </div>

                        <div className="flex items-baseline justify-between gap-2 bg-[#F8F9FA] border border-[#DEE2E6] px-3 py-2">
                          <span className="text-[11px] text-[#525866]">闲鱼二手参考价</span>
                          <span className="text-sm font-bold tabular-nums-mono text-[#C8281E]">
                            {item.xianyuPriceLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#525866] -mt-1.5">{item.xianyuPriceNote}</p>

                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#DEE2E6]/70 text-xs">
                          <div>
                            <div className="text-[10px] text-[#525866]">等效 35mm</div>
                            <div className="font-semibold tabular-nums-mono text-[#111315]">
                              {item.equiv35mmLabel}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#525866]">像场覆盖</div>
                            <div className="font-semibold tabular-nums-mono text-[#111315]">
                              {item.approxImageCircleMm}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#525866]">接板 / FFD</div>
                            <div className="font-semibold tabular-nums-mono text-[#111315]">
                              010909 · 61.6
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-[#525866] leading-relaxed pt-1 border-t border-[#DEE2E6]/70">
                          {item.architecturalNote}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table: 12 Official Hasselblad HC / HCD Lenses */}
                  <div className="hidden md:block border border-[#DEE2E6] overflow-x-auto touch-scroll-x bg-white">
                    <table className="w-full text-left border-collapse min-w-[1220px]">
                      <thead>
                        <tr className="bg-[#F1F3F5] border-b border-[#DEE2E6] text-[11px] font-medium text-[#525866]">
                          <th className="py-3 px-4">官方适配镜头型号</th>
                          <th className="py-3 px-3 text-center">系列 / 类型</th>
                          <th className="py-3 px-3">等效 35mm</th>
                          <th className="py-3 px-3">像场覆盖基准</th>
                          <th className="py-3 px-3">闲鱼二手参考价 (RMB)</th>
                          <th className="py-3 px-3 text-right">镜重</th>
                          <th className="py-3 px-3">CFV / X2D 兼容</th>
                          <th className="py-3 px-4">Pico 建筑实拍与移轴余量说明</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DEE2E6] text-xs">
                        {filteredHc.map((item) => (
                          <tr key={item.id} className="hover:bg-[#F8F9FA] align-top">
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="font-semibold text-sm text-[#111315]">{item.model}</div>
                              <div className="tabular-nums-mono text-[11px] text-[#525866] mt-0.5">
                                H 卡口 FFD {item.flangeFocalDistanceMm} mm · 接板 010909 + 010500
                              </div>
                            </td>
                            <td className="py-3.5 px-3 text-center whitespace-nowrap">
                              <div
                                className={`font-bold tabular-nums-mono ${
                                  item.series === 'HC' ? 'text-[#15803D]' : 'text-[#1D4ED8]'
                                }`}
                              >
                                {item.series}
                              </div>
                              <div className="text-[11px] text-[#525866] mt-0.5">
                                {item.type === 'prime' ? '定焦' : '变焦'}
                              </div>
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap tabular-nums-mono text-[#111315]">
                              <div className="font-medium">{item.equiv35mmLabel}</div>
                              <div className="text-[11px] text-[#525866] mt-0.5">{item.maxAperture}</div>
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap">
                              <div className="font-medium text-[#111315]">{item.approxImageCircleMm}</div>
                              <div
                                className={`text-[11px] mt-0.5 ${
                                  item.movementFreedom === 'full-645'
                                    ? 'text-[#15803D]'
                                    : 'text-[#B45309]'
                                }`}
                              >
                                {item.designCoverage}
                              </div>
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap">
                              <div className="font-bold tabular-nums-mono text-[#C8281E]">
                                {item.xianyuPriceLabel}
                              </div>
                              <div className="text-[11px] text-[#525866] mt-0.5 max-w-[205px] whitespace-normal leading-snug">
                                {item.xianyuPriceNote}
                              </div>
                            </td>
                            <td className="py-3.5 px-3 text-right tabular-nums-mono whitespace-nowrap text-[#111315]">
                              {item.weightGrams.toLocaleString()}{' '}
                              <span className="text-[#525866]">g</span>
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap">
                              <div className="text-[#15803D] font-medium">{item.cfv100cStatus}</div>
                              <div className="text-[#1D4ED8] font-medium mt-0.5">
                                {item.x2d100cStatus}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-[#525866] leading-relaxed max-w-[330px]">
                              {item.architecturalNote}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()}

            {/* Xianyu Secondhand Market Price Drivers & Pico Buying Advisory */}
            <div className="border border-[#DEE2E6] bg-[#F8F9FA] p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#525866] leading-relaxed">
              <div>
                <p className="font-semibold text-[#111315] mb-1">1. 橙标 vs 白标核心价差</p>
                <p>
                  后期带<strong className="text-[#111315]">橙色圆点（Orange Dot）</strong>版本支持 1/2000s 高速镜间快门与百万次标称寿命，通常比早期白标（1/800s）贵 ¥1,500–¥3,500；但<strong className="text-[#111315]">在 Pico 上用电子快门拍摄时，白标光学完全一致</strong>，性价比更高。
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#111315] mb-1">2. 镜间快门与排线验机重点</p>
                <p>
                  闲鱼成交价高度受<strong className="text-[#111315]">快门释放次数</strong>与镜片通透度影响（如 HC 35/50/80 高快门实用成色常落区间下限）；给 Pico 淘货时重点确认<strong className="text-[#111315]">电子光圈叶片开合无报错（Err）</strong>及手动对焦阻尼顺滑。
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#111315] mb-1">3. 价格参考口径</p>
                <p>
                  报价汇总自国内闲鱼及二手摄影器材行常见个人/商家成交区间（不含原厂盒说极品收藏溢价与坏快门/霉雾瑕疵机），实际成交会随成色与快门数浮动。
                </p>
              </div>
            </div>

            {renderPicoCaseLinksBlock('pico-hc-hcd')}
          </div>
        ) : activeSubTab === 'pico-m645' ? (
          /* Sub-View: Arca-Swiss Pico Phase One (Blue/Silver Ring) & Mamiya 645 Compatibility + Image Circle List */
          <div className="pt-8 space-y-6">
            {/* System Hardware Blueprint Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#DEE2E6] bg-[#F8F9FA] divide-y lg:divide-y-0 lg:divide-x divide-[#DEE2E6]">
              <div className="lg:col-span-5 p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#111315]">
                  <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                  <span>Arca-Swiss Pico 官方飞思 / 玛米亚 M645 适配硬件</span>
                </div>
                <dl className="space-y-2 text-xs">
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#DEE2E6]/70 pb-1.5">
                    <dt className="text-[#525866]">专用接板</dt>
                    <dd className="font-semibold text-[#111315] tabular-nums-mono text-right">
                      SKU {PICO_M645_SYSTEM_REQ.lensPlateSku} · Pico M645 Electronic Plate
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#DEE2E6]/70 pb-1.5">
                    <dt className="text-[#525866]">电子光圈控制盒</dt>
                    <dd className="font-semibold text-[#111315] tabular-nums-mono text-right">
                      SKU {PICO_M645_SYSTEM_REQ.eModuleSku} · 蓝圈/AFD 必配（手动头免配）
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#525866]">M645 法兰距 / 来源</dt>
                    <dd className="font-semibold text-[#1D4ED8] tabular-nums-mono text-right">
                      {PICO_M645_SYSTEM_REQ.flangeFocalDistanceMm.toFixed(1)} mm · arca-swiss-usa.com / phaseone.com
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-7 p-5 space-y-2 text-xs text-[#525866] leading-relaxed">
                <p>
                  <strong className="text-[#111315]">电控与手动光圈机制：</strong>
                  {PICO_M645_SYSTEM_REQ.shutterControlNote}
                </p>
                <p>
                  <strong className="text-[#111315]">645 成像圈基准与 44×33mm 移轴余量：</strong>
                  {PICO_M645_SYSTEM_REQ.imageCircleNote}
                </p>
              </div>
            </div>

            {/* Filter & Sort Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {[
                    { value: 'ALL', label: '全部 M645 (22)' },
                    { value: 'blue-ring-ls', label: '飞思蓝圈 LS (12)' },
                    { value: 'mamiya-afd', label: '玛米亚 AF/D (4)' },
                    { value: 'mamiya-mf', label: '玛米亚手动 C/N/A (6)' },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() =>
                        setM645SeriesFilter(
                          item.value as 'ALL' | 'blue-ring-ls' | 'mamiya-afd' | 'mamiya-mf'
                        )
                      }
                      className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                        m645SeriesFilter === item.value
                          ? 'bg-[#111315] text-white'
                          : 'text-[#525866] hover:text-[#111315]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {[
                    { value: 'ALL', label: '定焦 + 变焦' },
                    { value: 'prime', label: '定焦 (20)' },
                    { value: 'zoom', label: '变焦 (2)' },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setM645TypeFilter(item.value as 'ALL' | 'prime' | 'zoom')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                        m645TypeFilter === item.value
                          ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                          : 'text-[#525866] hover:text-[#111315] border border-transparent'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {[
                    { value: 'default', label: '按系列焦段' },
                    { value: 'ic-desc', label: '成像圈 大→小' },
                    { value: 'price-asc', label: '闲鱼价 低→高' },
                    { value: 'price-desc', label: '闲鱼价 高→低' },
                    { value: 'weight-asc', label: '镜重 轻→重' },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() =>
                        setM645Sort(
                          item.value as
                            | 'default'
                            | 'ic-desc'
                            | 'price-asc'
                            | 'price-desc'
                            | 'weight-asc'
                        )
                      }
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                        m645Sort === item.value
                          ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                          : 'text-[#525866] hover:text-[#111315] border border-transparent'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onLoadCameraToRig('arca-pico')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#111315] text-white hover:bg-[#C8281E] rounded-[3px] transition-colors whitespace-nowrap shrink-0"
              >
                <span>在配置器中查看 Arca-Swiss Pico</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Live Paired Arca-Swiss Pico × Phase One / Mamiya M645 Preview */}
            {(() => {
              const mLens =
                PICO_M645_LENSES.find((item) => item.id === selectedM645PreviewId) ??
                PICO_M645_LENSES[0];
              const focalMatch = mLens.focalLengthLabel.match(/(\d+)/);
              const focalMm = focalMatch ? parseInt(focalMatch[1], 10) : 55;
              return (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-[#111315] mr-1">
                      点击切换 Pico × 飞思/玛米亚合体预览：
                    </span>
                    {PICO_M645_LENSES.slice(0, 10).map((item) => (
                      <button
                        key={`prev-m645-${item.id}`}
                        type="button"
                        onClick={() => setSelectedM645PreviewId(item.id)}
                        className={`px-2 py-1 text-[11px] border rounded-[2px] transition-colors ${
                          mLens.id === item.id
                            ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                            : 'bg-white text-[#525866] border-[#DEE2E6] hover:border-[#111315]'
                        }`}
                      >
                        {item.focalLengthLabel}
                      </button>
                    ))}
                  </div>
                  <RigAssemblyVisualizer
                    camera={picoCameraObj}
                    backend={activeBackendObj}
                    lens={LENSES[4]}
                    customLens={{
                      id: mLens.id,
                      name: mLens.model,
                      shortName: mLens.model,
                      focalLengthMm: focalMm,
                      flangeFocalDistanceMm: 63.3,
                      imageCircleMm: mLens.imageCircleMm,
                      mountStyle: 'phaseone-m645',
                    }}
                    totalWeightGrams={
                      picoCameraObj.weightGrams + activeBackendObj.weightGrams + mLens.weightGrams
                    }
                    compact
                  />
                </div>
              );
            })()}

            {(() => {
              const filteredM645 = PICO_M645_LENSES.filter((item) => {
                if (m645SeriesFilter !== 'ALL' && item.series !== m645SeriesFilter) return false;
                if (m645TypeFilter !== 'ALL' && item.type !== m645TypeFilter) return false;
                return true;
              })
                .slice()
                .sort((a, b) => {
                  if (m645Sort === 'ic-desc') return b.imageCircleMm - a.imageCircleMm;
                  if (m645Sort === 'price-asc') return a.xianyuPriceMinRmb - b.xianyuPriceMinRmb;
                  if (m645Sort === 'price-desc') return b.xianyuPriceMaxRmb - a.xianyuPriceMaxRmb;
                  if (m645Sort === 'weight-asc') return a.weightGrams - b.weightGrams;
                  return 0;
                });

              return (
                <>
                  {/* Mobile Native Cards for Phase One / Mamiya M645 */}
                  <div className="md:hidden space-y-3">
                    {filteredM645.map((item) => {
                      const barPct = Math.min(100, Math.round((item.imageCircleMm / 100) * 100));
                      const barColor =
                        item.coverageTier === 'generous-tele'
                          ? 'bg-[#15803D]'
                          : item.coverageTier === 'standard-645'
                          ? 'bg-[#1D4ED8]'
                          : 'bg-[#B45309]';

                      return (
                        <div
                          key={`m-m645-${item.id}`}
                          className="bg-white border border-[#DEE2E6] p-4 space-y-3"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span
                                className={`font-bold ${
                                  item.series === 'blue-ring-ls'
                                    ? 'text-[#1D4ED8]'
                                    : item.series === 'mamiya-afd'
                                    ? 'text-[#111315]'
                                    : 'text-[#15803D]'
                                }`}
                              >
                                {item.seriesLabel} ·{' '}
                                {item.apertureControl === 'electronic-010500'
                                  ? '电子光圈 010915+010500'
                                  : '机械环 010915'}
                              </span>
                              <span className="tabular-nums-mono text-[#525866]">
                                {item.weightGrams} g
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-[#111315] mt-0.5">
                              {item.model}
                            </h4>
                          </div>

                          {/* Xianyu Secondary-Market Price Strip */}
                          <div className="flex items-baseline justify-between gap-2 bg-[#F8F9FA] border border-[#DEE2E6] px-3 py-2">
                            <span className="text-[11px] text-[#525866]">闲鱼二手参考价</span>
                            <span className="text-sm font-bold tabular-nums-mono text-[#C8281E]">
                              {item.xianyuPriceLabel}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#525866] -mt-1.5">{item.xianyuPriceNote}</p>

                          {/* Visual Image Circle Gauge */}
                          <div className="bg-[#F8F9FA] border border-[#DEE2E6] p-2.5 space-y-1.5">
                            <div className="flex items-baseline justify-between gap-2 text-xs">
                              <span className="font-bold tabular-nums-mono text-[#111315]">
                                成像圈 {item.imageCircleLabel}
                              </span>
                              <span
                                className={`font-bold tabular-nums-mono ${
                                  item.coverageTier === 'generous-tele'
                                    ? 'text-[#15803D]'
                                    : item.coverageTier === 'standard-645'
                                    ? 'text-[#1D4ED8]'
                                    : 'text-[#B45309]'
                                }`}
                              >
                                移轴 {item.safeShift4433Label}
                              </span>
                            </div>
                            <div className="relative h-2 bg-white border border-[#DEE2E6] overflow-hidden">
                              <div className={`h-full ${barColor}`} style={{ width: `${barPct}%` }} />
                              <div
                                className="absolute top-0 bottom-0 w-px bg-[#111315]/70"
                                style={{ left: '54.8%' }}
                              />
                              <div
                                className="absolute top-0 bottom-0 w-px bg-[#C8281E]/75"
                                style={{ left: '67.2%' }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[10px] tabular-nums-mono text-[#525866]">
                              <span>44×33 对角 54.8</span>
                              <span>645 对角 67.2</span>
                              <span>等效 {item.equiv35mmLabel}</span>
                            </div>
                          </div>

                          <p className="text-xs text-[#525866] leading-relaxed">
                            {item.architecturalNote}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table: 22 Phase One / Mamiya 645 Lenses & Image Circles */}
                  <div className="hidden md:block border border-[#DEE2E6] overflow-x-auto touch-scroll-x bg-white">
                    <table className="w-full text-left border-collapse min-w-[1440px]">
                      <thead>
                        <tr className="bg-[#F1F3F5] border-b border-[#DEE2E6] text-[11px] font-medium text-[#525866]">
                          <th className="py-3 px-4">飞思 / 玛米亚 M645 适配镜头型号</th>
                          <th className="py-3 px-3 text-center">系列 / 光圈控制</th>
                          <th className="py-3 px-3">等效 35mm (44×33)</th>
                          <th className="py-3 px-3">对应成像圈 (Ø mm)</th>
                          <th className="py-3 px-3">44×33 安全移轴</th>
                          <th className="py-3 px-3">闲鱼二手参考价 (RMB)</th>
                          <th className="py-3 px-3 text-right">镜重</th>
                          <th className="py-3 px-3">CFV / X2D 兼容</th>
                          <th className="py-3 px-4">Pico 建筑实拍与光学点评</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DEE2E6] text-xs">
                        {filteredM645.map((item) => {
                          const barPct = Math.min(100, Math.round((item.imageCircleMm / 100) * 100));
                          const barColor =
                            item.coverageTier === 'generous-tele'
                              ? 'bg-[#15803D]'
                              : item.coverageTier === 'standard-645'
                              ? 'bg-[#1D4ED8]'
                              : 'bg-[#B45309]';

                          return (
                            <tr key={item.id} className="hover:bg-[#F8F9FA] align-top">
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="font-semibold text-sm text-[#111315]">{item.model}</div>
                                <div className="tabular-nums-mono text-[11px] text-[#525866] mt-0.5">
                                  M645 FFD {item.flangeFocalDistanceMm.toFixed(1)} mm ·{' '}
                                  {item.apertureControl === 'electronic-010500'
                                    ? '接板 010915 + 控制盒 010500'
                                    : '接板 010915（直调机械光圈环）'}
                                </div>
                              </td>
                              <td className="py-3.5 px-3 text-center whitespace-nowrap">
                                <div
                                  className={`font-bold ${
                                    item.series === 'blue-ring-ls'
                                      ? 'text-[#1D4ED8]'
                                      : item.series === 'mamiya-afd'
                                      ? 'text-[#111315]'
                                      : 'text-[#15803D]'
                                  }`}
                                >
                                  {item.seriesLabel}
                                </div>
                                <div className="text-[11px] text-[#525866] mt-0.5">
                                  {item.apertureControl === 'electronic-010500'
                                    ? '电子光圈'
                                    : '机械光圈环'}
                                </div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap tabular-nums-mono text-[#111315]">
                                <div className="font-medium">{item.equiv35mmLabel}</div>
                                <div className="text-[11px] text-[#525866] mt-0.5">
                                  {item.maxAperture} · {item.type === 'prime' ? '定焦' : '变焦'}
                                </div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap min-w-[185px]">
                                <div className="font-bold tabular-nums-mono text-[#111315]">
                                  {item.imageCircleLabel}
                                </div>
                                <div className="mt-1.5 relative h-2 bg-[#F1F3F5] border border-[#DEE2E6] overflow-hidden">
                                  <div
                                    className={`h-full ${barColor}`}
                                    style={{ width: `${barPct}%` }}
                                  />
                                  <div
                                    className="absolute top-0 bottom-0 w-px bg-[#111315]/70"
                                    style={{ left: '54.8%' }}
                                    title="44×33mm 传感器对角线 54.8mm"
                                  />
                                  <div
                                    className="absolute top-0 bottom-0 w-px bg-[#C8281E]/75"
                                    style={{ left: '67.2%' }}
                                    title="全幅 645 对角线 67.2mm"
                                  />
                                </div>
                                <div className="flex items-center justify-between text-[10px] tabular-nums-mono text-[#525866] mt-0.5">
                                  <span>44×33: 54.8</span>
                                  <span>645: 67.2</span>
                                  <span>100mm</span>
                                </div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <div
                                  className={`font-bold tabular-nums-mono ${
                                    item.coverageTier === 'generous-tele'
                                      ? 'text-[#15803D]'
                                      : item.coverageTier === 'standard-645'
                                      ? 'text-[#1D4ED8]'
                                      : 'text-[#B45309]'
                                  }`}
                                >
                                  {item.safeShift4433Label}
                                </div>
                                <div className="text-[11px] text-[#525866] mt-0.5">
                                  单向余量 +{((item.imageCircleMm - 54.8) / 2).toFixed(1)} mm
                                </div>
                              </td>
                              <td className="py-3.5 px-3 min-w-[180px]">
                                <div className="font-bold tabular-nums-mono text-[#C8281E] whitespace-nowrap">
                                  {item.xianyuPriceLabel}
                                </div>
                                <div className="text-[11px] text-[#525866] mt-0.5 leading-snug">
                                  {item.xianyuPriceNote}
                                </div>
                              </td>
                              <td className="py-3.5 px-3 text-right tabular-nums-mono whitespace-nowrap text-[#111315]">
                                {item.weightGrams.toLocaleString()}{' '}
                                <span className="text-[#525866]">g</span>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <div className="text-[#15803D] font-medium">{item.cfv100cStatus}</div>
                                <div className="text-[#1D4ED8] font-medium mt-0.5">
                                  {item.x2d100cStatus}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-[#525866] leading-relaxed max-w-[330px]">
                                {item.architecturalNote}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()}

            {/* M645 Optical & System Advisory Footer */}
            <div className="border border-[#DEE2E6] bg-[#F8F9FA] p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#525866] leading-relaxed">
              <div>
                <p className="font-semibold text-[#111315] mb-1">1. 成像圈与安全移轴换算口径</p>
                <p>
                  飞思 / 玛米亚官方未逐支公布毫米级极限像场，此处综合全幅 645（53.7×40.4mm，对角线 <span className="tabular-nums-mono text-[#111315]">67.2mm</span>）设计底线与技术机实测暗角边界标定；在 44×33mm（对角线 <span className="tabular-nums-mono text-[#111315]">54.8mm</span>）上，理论单向半径余量为 <span className="tabular-nums-mono text-[#111315]">(Ø - 54.8) / 2</span>。
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#111315] mb-1">2. 蓝圈 LS 电控 vs 手动环零供电</p>
                <p>
                  <strong className="text-[#111315]">飞思蓝圈 / 银圈 LS 与玛米亚 AF/D</strong> 需配 <span className="tabular-nums-mono text-[#111315]">010915 + 010500</span> 电子控制光圈，解析力可榨干一亿像素；若追求轻便与极简外拍，<strong className="text-[#111315]">玛米亚 Sekor C/N/A 手动头</strong>（如 45/2.8 N、55/2.8 N、120/4 Macro A、200/2.8 APO）自带光圈环可彻底省去外接控制盒。
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#111315] mb-1">3. 与大画幅技术镜头的分工</p>
                <p>
                  M645 镜头凭借 <span className="tabular-nums-mono text-[#111315]">63.3mm</span> 长法兰距完美解决 X2D 100C 广角/中长焦皮腔拥挤与导轨拉伸问题，但 Ø70–88mm 像场仍小于施耐德 XL/罗敦司得 HR（Ø90–137mm）；极限 ±15–20mm 广角立面移轴仍建议首选专业技术镜头。
                </p>
              </div>
            </div>

            {renderPicoCaseLinksBlock('pico-m645')}
          </div>
        ) : activeSubTab === 'contax-645' ? (
          /* Sub-View: Contax 645 Carl Zeiss T* 9 Lenses (Parameters, Image Circle, Weight & Xianyu Price) */
          <div className="pt-8 space-y-6">
            {/* System Banner */}
            <div className="border border-[#DEE2E6] bg-[#F8F9FA] p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#926B1F]">{CONTAX_645_SYSTEM_REQ.mountName}</span>
                    <span className="text-[#DEE2E6]">|</span>
                    <span className="tabular-nums-mono text-[#15803D] font-semibold">
                      Pico 官方接板 SKU {CONTAX_645_SYSTEM_REQ.lensPlateSku} + 控制盒 {CONTAX_645_SYSTEM_REQ.eModuleSku}
                    </span>
                    <span className="text-[#DEE2E6]">|</span>
                    <span className="tabular-nums-mono text-[#111315] font-semibold">
                      法兰距 {CONTAX_645_SYSTEM_REQ.flangeFocalDistanceMm.toFixed(1)} mm · 像场 Ø72–90 mm
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#111315]">
                    康泰时 645 蔡司 T* 全系 9 支镜头参数、成像圈与重量总表
                  </h3>
                  <p className="text-xs text-[#525866] leading-relaxed max-w-4xl">
                    {CONTAX_645_SYSTEM_REQ.adapterNote}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs shrink-0 border-t lg:border-t-0 lg:border-l border-[#DEE2E6] pt-3 lg:pt-0 lg:pl-5">
                  <div>
                    <div className="text-[11px] text-[#525866]">Pico 原厂接板</div>
                    <div className="font-bold tabular-nums-mono text-[#15803D] mt-0.5">
                      {CONTAX_645_SYSTEM_REQ.lensPlateSku} + {CONTAX_645_SYSTEM_REQ.eModuleSku}
                    </div>
                    <div className="text-[11px] text-[#525866]">直控电磁光圈</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#525866]">像场 / 移轴</div>
                    <div className="font-bold tabular-nums-mono text-[#1D4ED8] mt-0.5">Ø72–90mm</div>
                    <div className="text-[11px] text-[#525866]">44×33 ±7–17mm</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#525866]">重量区间</div>
                    <div className="font-bold tabular-nums-mono text-[#926B1F] mt-0.5">485–1680 g</div>
                    <div className="text-[11px] text-[#525866]">64.0mm 零干涉</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-[#DEE2E6] text-xs text-[#525866] leading-relaxed">
                <p>
                  <strong className="text-[#111315]">光圈控制与快门机制：</strong>
                  {CONTAX_645_SYSTEM_REQ.apertureControlNote}
                </p>
                <p>
                  <strong className="text-[#111315]">成像圈与轻量化优势：</strong>
                  {CONTAX_645_SYSTEM_REQ.imageCircleNote}
                </p>
              </div>
            </div>

            {/* Filter & Sort Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {[
                    { value: 'ALL' as const, label: `全部 (${CONTAX_645_LENSES.length})` },
                    { value: 'wide' as const, label: '广角 Distagon (3)' },
                    { value: 'standard-macro' as const, label: '标头/微距 Planar (2)' },
                    { value: 'tele' as const, label: '长焦 Sonnar·APO (3)' },
                    { value: 'zoom' as const, label: '变焦 (1)' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setContaxCategoryFilter(opt.value)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                        contaxCategoryFilter === opt.value
                          ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                          : 'text-[#525866] hover:text-[#111315] border border-transparent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {[
                    { value: 'default' as const, label: '按焦段默认' },
                    { value: 'ic-desc' as const, label: '成像圈 大→小' },
                    { value: 'weight-asc' as const, label: '重量 轻→重' },
                    { value: 'price-asc' as const, label: '闲鱼价 低→高' },
                    { value: 'price-desc' as const, label: '闲鱼价 高→低' },
                  ].map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setContaxSort(s.value)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                        contaxSort === s.value
                          ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                          : 'text-[#525866] hover:text-[#111315] border border-transparent'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onLoadCameraToRig('arca-pico')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#111315] text-white hover:bg-[#C8281E] rounded-[3px] transition-colors whitespace-nowrap shrink-0"
              >
                <span>在配置器中查看 Arca-Swiss Pico</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Live Paired Arca-Swiss Pico × Contax 645 Carl Zeiss T* Preview */}
            {(() => {
              const cLens =
                CONTAX_645_LENSES.find((item) => item.id === selectedContaxPreviewId) ??
                CONTAX_645_LENSES[0];
              return (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-[#111315] mr-1">
                      点击切换 Pico × 康泰时 645 蔡司合体预览：
                    </span>
                    {CONTAX_645_LENSES.map((item) => (
                      <button
                        key={`prev-c645-${item.id}`}
                        type="button"
                        onClick={() => setSelectedContaxPreviewId(item.id)}
                        className={`px-2 py-1 text-[11px] border rounded-[2px] transition-colors ${
                          cLens.id === item.id
                            ? 'bg-[#926B1F] text-white border-[#926B1F]'
                            : 'bg-white text-[#525866] border-[#DEE2E6] hover:border-[#111315]'
                        }`}
                      >
                        {item.focalLengthLabel} ({item.weightGrams}g)
                      </button>
                    ))}
                  </div>
                  <RigAssemblyVisualizer
                    camera={picoCameraObj}
                    backend={activeBackendObj}
                    lens={LENSES[4]}
                    customLens={{
                      id: cLens.id,
                      name: cLens.model,
                      shortName: cLens.model,
                      focalLengthMm: cLens.focalLengthMm,
                      flangeFocalDistanceMm: cLens.flangeFocalDistanceMm,
                      imageCircleMm: cLens.imageCircleMm,
                      mountStyle: 'contax-645',
                    }}
                    totalWeightGrams={
                      picoCameraObj.weightGrams + activeBackendObj.weightGrams + cLens.weightGrams
                    }
                    compact
                  />
                </div>
              );
            })()}

            {(() => {
              const filteredContax = CONTAX_645_LENSES.filter((item) => {
                if (contaxCategoryFilter !== 'ALL' && item.category !== contaxCategoryFilter) {
                  return false;
                }
                return true;
              })
                .slice()
                .sort((a, b) => {
                  if (contaxSort === 'ic-desc') return b.imageCircleMm - a.imageCircleMm;
                  if (contaxSort === 'weight-asc') return a.weightGrams - b.weightGrams;
                  if (contaxSort === 'price-asc') return a.xianyuPriceMinRmb - b.xianyuPriceMinRmb;
                  if (contaxSort === 'price-desc') return b.xianyuPriceMaxRmb - a.xianyuPriceMaxRmb;
                  return 0;
                });

              return (
                <>
                  {/* Mobile Native Cards for Contax 645 */}
                  <div className="md:hidden space-y-3">
                    {filteredContax.map((item) => {
                      const barPct = Math.min(100, Math.round((item.imageCircleMm / 100) * 100));
                      const barColor =
                        item.coverageTier === 'generous-tele'
                          ? 'bg-[#15803D]'
                          : item.coverageTier === 'standard-645'
                          ? 'bg-[#1D4ED8]'
                          : 'bg-[#B45309]';

                      return (
                        <div
                          key={`m-c645-${item.id}`}
                          className="bg-white border border-[#DEE2E6] p-4 space-y-3"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-bold text-[#926B1F]">{item.categoryLabel}</span>
                              <span className="tabular-nums-mono font-bold text-[#111315]">
                                {item.weightGrams.toLocaleString()} g · Ø{item.filterThreadMm}mm
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-[#111315] mt-1">{item.model}</h4>
                            <p className="text-[11px] text-[#525866] tabular-nums-mono mt-0.5">
                              等效 {item.equiv35mmLabel} · {item.maxAperture}–{item.minAperture} · {item.elementsGroups} · 最近 {item.minFocusM}m
                            </p>
                          </div>

                          {/* Image Circle Visual Ruler */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold tabular-nums-mono text-[#111315]">
                                成像圈 {item.imageCircleLabel}
                              </span>
                              <span className="font-bold tabular-nums-mono text-[#1D4ED8]">
                                移轴 {item.safeShift4433Label}
                              </span>
                            </div>
                            <div className="relative h-2 bg-[#F1F3F5] border border-[#DEE2E6] overflow-hidden">
                              <div className={`h-full ${barColor}`} style={{ width: `${barPct}%` }} />
                              <div
                                className="absolute top-0 bottom-0 w-px bg-[#111315]/70"
                                style={{ left: '54.8%' }}
                                title="44×33 对角线 54.8mm"
                              />
                              <div
                                className="absolute top-0 bottom-0 w-px bg-[#C8281E]/75"
                                style={{ left: '69.7%' }}
                                title="Contax 645 胶片对角线 69.7mm"
                              />
                            </div>
                            <div className="flex items-center justify-between text-[10px] tabular-nums-mono text-[#525866]">
                              <span>44×33: 54.8</span>
                              <span>C645 胶片: 69.7</span>
                              <span>100mm</span>
                            </div>
                          </div>

                          {/* Key Specs Grid: Weight, FFD, Shift Margin */}
                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#DEE2E6] text-[11px] tabular-nums-mono">
                            <div>
                              <span className="text-[#525866] block">镜身重量</span>
                              <strong className="text-[#111315]">{item.weightGrams} g</strong>
                            </div>
                            <div>
                              <span className="text-[#525866] block">单向移轴余量</span>
                              <strong className="text-[#15803D]">
                                +{((item.imageCircleMm - 54.8) / 2).toFixed(1)} mm
                              </strong>
                            </div>
                            <div>
                              <span className="text-[#525866] block">法兰距 / 对焦</span>
                              <strong className="text-[#111315]">
                                {item.flangeFocalDistanceMm.toFixed(1)}mm
                              </strong>
                            </div>
                          </div>

                          {/* Xianyu Price Box */}
                          <div className="px-3 py-2 bg-[#C8281E]/[0.05] border border-[#C8281E]/20 rounded-[2px] flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-[#525866] shrink-0">
                              闲鱼二手参考价
                            </span>
                            <div className="text-right min-w-0">
                              <div className="text-xs font-bold tabular-nums-mono text-[#C8281E]">
                                {item.xianyuPriceLabel}
                              </div>
                              <div className="text-[10px] text-[#525866] truncate">
                                {item.xianyuPriceNote}
                              </div>
                            </div>
                          </div>

                          <p className="text-xs text-[#525866] leading-relaxed">
                            {item.architecturalNote}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Full Engineering Table for Contax 645 */}
                  <div className="hidden md:block border border-[#DEE2E6] bg-white overflow-x-auto touch-scroll-x">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#DEE2E6] bg-[#F8F9FA] text-[11px] font-semibold text-[#525866]">
                          <th className="py-3 px-4 whitespace-nowrap">
                            Contax 645 Carl Zeiss T* 型号与光学结构
                          </th>
                          <th className="py-3 px-3 whitespace-nowrap">焦段 / 光圈 / 近摄</th>
                          <th className="py-3 px-3 whitespace-nowrap">成像圈标尺（Ø mm）</th>
                          <th className="py-3 px-3 whitespace-nowrap">44×33 安全移轴</th>
                          <th className="py-3 px-3 text-right whitespace-nowrap">重量 (g)</th>
                          <th className="py-3 px-3 whitespace-nowrap text-[#C8281E]">
                            闲鱼二手参考价 (RMB)
                          </th>
                          <th className="py-3 px-3 whitespace-nowrap">技术机适配状态</th>
                          <th className="py-3 px-4">建筑实战评价</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DEE2E6] text-xs">
                        {filteredContax.map((item) => {
                          const barPct = Math.min(100, Math.round((item.imageCircleMm / 100) * 100));
                          const barColor =
                            item.coverageTier === 'generous-tele'
                              ? 'bg-[#15803D]'
                              : item.coverageTier === 'standard-645'
                              ? 'bg-[#1D4ED8]'
                              : 'bg-[#B45309]';

                          return (
                            <tr
                              key={item.id}
                              onClick={() => setSelectedContaxPreviewId(item.id)}
                              className={`cursor-pointer transition-colors align-top ${
                                selectedContaxPreviewId === item.id
                                  ? 'bg-[#926B1F]/[0.05]'
                                  : 'hover:bg-[#F8F9FA]'
                              }`}
                            >
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="font-semibold text-sm text-[#111315]">
                                  {item.model}
                                </div>
                                <div className="tabular-nums-mono text-[11px] text-[#525866] mt-0.5">
                                  {item.elementsGroups} · 滤镜 Ø{item.filterThreadMm}mm · {item.focusMode}
                                </div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap tabular-nums-mono text-[#111315]">
                                <div className="font-semibold">
                                  {item.focalLengthLabel}（等效 {item.equiv35mmLabel}）
                                </div>
                                <div className="text-[11px] text-[#525866] mt-0.5">
                                  {item.maxAperture}–{item.minAperture} · 最近 {item.minFocusM}m · FFD {item.flangeFocalDistanceMm.toFixed(1)}mm
                                </div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap min-w-[190px]">
                                <div className="font-bold tabular-nums-mono text-[#111315]">
                                  {item.imageCircleLabel}
                                </div>
                                <div className="mt-1.5 relative h-2 bg-[#F1F3F5] border border-[#DEE2E6] overflow-hidden">
                                  <div
                                    className={`h-full ${barColor}`}
                                    style={{ width: `${barPct}%` }}
                                  />
                                  <div
                                    className="absolute top-0 bottom-0 w-px bg-[#111315]/70"
                                    style={{ left: '54.8%' }}
                                    title="44×33mm 传感器对角线 54.8mm"
                                  />
                                  <div
                                    className="absolute top-0 bottom-0 w-px bg-[#C8281E]/75"
                                    style={{ left: '69.7%' }}
                                    title="Contax 645 胶片对角线 69.7mm"
                                  />
                                </div>
                                <div className="flex items-center justify-between text-[10px] tabular-nums-mono text-[#525866] mt-0.5">
                                  <span>44×33: 54.8</span>
                                  <span>C645: 69.7</span>
                                  <span>100mm</span>
                                </div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <div
                                  className={`font-bold tabular-nums-mono ${
                                    item.coverageTier === 'generous-tele'
                                      ? 'text-[#15803D]'
                                      : item.coverageTier === 'standard-645'
                                      ? 'text-[#1D4ED8]'
                                      : 'text-[#B45309]'
                                  }`}
                                >
                                  {item.safeShift4433Label}
                                </div>
                                <div className="text-[11px] text-[#525866] mt-0.5">
                                  单向余量 +{((item.imageCircleMm - 54.8) / 2).toFixed(1)} mm
                                </div>
                              </td>
                              <td className="py-3.5 px-3 text-right tabular-nums-mono whitespace-nowrap">
                                <div className="font-bold text-sm text-[#111315]">
                                  {item.weightGrams.toLocaleString()}{' '}
                                  <span className="text-xs font-normal text-[#525866]">g</span>
                                </div>
                                <div className="text-[10px] text-[#525866] mt-0.5">
                                  {(item.weightGrams / 1000).toFixed(2)} kg
                                </div>
                              </td>
                              <td className="py-3.5 px-3 min-w-[180px]">
                                <div className="font-bold tabular-nums-mono text-[#C8281E] whitespace-nowrap">
                                  {item.xianyuPriceLabel}
                                </div>
                                <div className="text-[11px] text-[#525866] mt-0.5 leading-snug">
                                  {item.xianyuPriceNote}
                                </div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <div className="text-[#15803D] font-medium">{item.cfv100cStatus}</div>
                                <div className="text-[#1D4ED8] font-medium mt-0.5">
                                  {item.x2d100cStatus}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-[#525866] leading-relaxed max-w-[330px]">
                                {item.architecturalNote}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()}

            {/* Contax 645 Engineering Footer */}
            <div className="border border-[#DEE2E6] bg-[#F8F9FA] p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#525866] leading-relaxed">
              <div>
                <p className="font-semibold text-[#111315] mb-1">1. 64.0mm 长法兰距与 Ø69.7mm 像场底线</p>
                <p>
                  康泰时 645 原生覆盖 56×41.5mm 胶片（对角线 <span className="tabular-nums-mono text-[#111315]">69.7mm</span>），像场普遍达 <span className="tabular-nums-mono text-[#111315]">Ø72–90mm</span>；64.0mm 法兰距在 Pico / Actus 搭配 X2D 100C 时从 35mm 到 350mm 均无皮腔压缩受限。
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#111315] mb-1">2. 电磁光圈供电与快门注意</p>
                <p>
                  康泰时 645 镜身光圈环仅为电子编码环（非机械光圈连杆），脱离供电无法收缩光圈；转接技术相机须选用带电子触点的 C645 控制接板或转接模块，并开启 CFV 100C / X2D 100C 电子快门拍摄。
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#111315] mb-1">3. 轻量化与性价比横向优势</p>
                <p>
                  对比飞思蓝圈 LS（45mm 重 1220g、35mm 重 1370g），蔡司 45/2.8（<span className="tabular-nums-mono text-[#111315]">485g</span>）、55/3.5（<span className="tabular-nums-mono text-[#111315]">660g</span>）与 120/4 APO（<span className="tabular-nums-mono text-[#111315]">760g</span>）大幅降低外拍与前组负重，且闲鱼二手性价比极高。
                </p>
              </div>
            </div>

            {renderPicoCaseLinksBlock('contax-645')}
          </div>
        ) : activeSubTab === 'pentax-645' ? (
          /* Sub-View: Pentax 645 Full-Line 32 Lenses (D FA / DA · FA · A / LS) */
          <div className="pt-6 sm:pt-8 space-y-6">
            {/* Pentax 645 System Engineering Header */}
            <div className="border border-[#DEE2E6] bg-[#F8F9FA] p-4 sm:p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#15803D]">Pentax 645 全系光学档案</span>
                    <span className="text-[#DEE2E6]">|</span>
                    <span className="tabular-nums-mono text-[#15803D] font-semibold">
                      Pico 官方接板 SKU {PENTAX_645_SYSTEM_REQ.lensPlateSku}（纯机械 · 免 010500）
                    </span>
                    <span className="text-[#DEE2E6]">|</span>
                    <span className="tabular-nums-mono text-[#111315] font-semibold">
                      法兰距 {PENTAX_645_SYSTEM_REQ.flangeFocalDistanceMm.toFixed(2)} mm · 像场 Ø60–92 mm
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#111315]">
                    宾得 Pentax 645 全系 32 支镜头参数、成像圈、光圈环与重量总表
                  </h3>
                  <p className="text-xs text-[#525866] leading-relaxed max-w-4xl">
                    {PENTAX_645_SYSTEM_REQ.adapterNote}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs shrink-0 border-t lg:border-t-0 lg:border-l border-[#DEE2E6] pt-3 lg:pt-0 lg:pl-5">
                  <div>
                    <div className="text-[11px] text-[#525866]">Pico / Actus 接板</div>
                    <div className="font-bold tabular-nums-mono text-[#15803D] mt-0.5">
                      {PENTAX_645_SYSTEM_REQ.lensPlateSku} / ACB-P645
                    </div>
                    <div className="text-[11px] text-[#525866]">27 支带环免供电</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#525866]">645 最长法兰距</div>
                    <div className="font-bold tabular-nums-mono text-[#1D4ED8] mt-0.5">70.87 mm</div>
                    <div className="text-[11px] text-[#525866]">皮腔余量最宽松</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#525866]">重量 / 性价比</div>
                    <div className="font-bold tabular-nums-mono text-[#926B1F] mt-0.5">218g 起</div>
                    <div className="text-[11px] text-[#525866]">千元级高锐神头</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-[#DEE2E6] text-xs text-[#525866] leading-relaxed">
                <p>
                  <strong className="text-[#111315]">光圈环分界（A/FA 免电控 vs D FA/DA 须拨杆）：</strong>
                  {PENTAX_645_SYSTEM_REQ.apertureControlNote}
                </p>
                <p>
                  <strong className="text-[#111315]">成像圈与 DA 数字画幅注意：</strong>
                  {PENTAX_645_SYSTEM_REQ.imageCircleNote}
                </p>
              </div>
            </div>

            {/* Filter & Sort Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {[
                    { value: 'ALL' as const, label: `全部 (${PENTAX_645_LENSES.length})` },
                    { value: 'fa' as const, label: 'FA 自动·带环 (14)' },
                    { value: 'a' as const, label: 'A 手动·含LS (13)' },
                    { value: 'dfa-da' as const, label: 'D FA / DA 数字 (5)' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPentaxSeriesFilter(opt.value)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                        pentaxSeriesFilter === opt.value
                          ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                          : 'text-[#525866] hover:text-[#111315] border border-transparent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {[
                    { value: 'ALL' as const, label: '全部' },
                    { value: 'prime' as const, label: '定焦 (24)' },
                    { value: 'zoom' as const, label: '变焦 (8)' },
                  ].map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setPentaxTypeFilter(t.value)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                        pentaxTypeFilter === t.value
                          ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                          : 'text-[#525866] hover:text-[#111315] border border-transparent'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setPentaxOnlyMechRing((v) => !v)}
                  className={`px-3 py-2 text-xs font-medium border rounded-[3px] transition-colors whitespace-nowrap ${
                    pentaxOnlyMechRing
                      ? 'bg-[#15803D] text-white border-[#15803D]'
                      : 'bg-white text-[#111315] border-[#DEE2E6] hover:border-[#111315]'
                  }`}
                >
                  {pentaxOnlyMechRing ? '✓ 仅看带机械光圈环 (27)' : '仅看 Pico 010912 直控环 (27)'}
                </button>

                <div className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {[
                    { value: 'default' as const, label: '按系列默认' },
                    { value: 'ic-desc' as const, label: '成像圈 大→小' },
                    { value: 'weight-asc' as const, label: '重量 轻→重' },
                    { value: 'price-asc' as const, label: '闲鱼价 低→高' },
                    { value: 'price-desc' as const, label: '闲鱼价 高→低' },
                  ].map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setPentaxSort(s.value)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                        pentaxSort === s.value
                          ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                          : 'text-[#525866] hover:text-[#111315] border border-transparent'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onLoadCameraToRig('arca-pico')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#111315] text-white hover:bg-[#C8281E] rounded-[3px] transition-colors whitespace-nowrap shrink-0"
              >
                <span>在配置器中查看 Arca-Swiss Pico</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Live Paired Arca-Swiss Pico × Pentax 645 Preview */}
            {(() => {
              const pLens =
                PENTAX_645_LENSES.find((item) => item.id === selectedPentaxPreviewId) ??
                PENTAX_645_LENSES[0];
              const featuredIds = [
                'p645-dfa-25',
                'p645-fa-35',
                'p645-fa-45',
                'p645-dfa-55',
                'p645-fa-75',
                'p645-a-75-ls',
                'p645-dfa-90-macro',
                'p645-fa-120-macro',
                'p645-a-120-macro',
                'p645-fa-150',
                'p645-fa-300-f4',
                'p645-fa-33-55',
                'p645-fa-45-85',
              ];
              const quickPickLenses = featuredIds
                .map((id) => PENTAX_645_LENSES.find((l) => l.id === id))
                .filter((l): l is (typeof PENTAX_645_LENSES)[number] => Boolean(l));

              return (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-[#111315] mr-1">
                      点击切换 Pico × 宾得 645 合体预览（亦可直接点击下方任意行）：
                    </span>
                    {quickPickLenses.map((item) => (
                      <button
                        key={`prev-p645-${item.id}`}
                        type="button"
                        onClick={() => setSelectedPentaxPreviewId(item.id)}
                        className={`px-2 py-1 text-[11px] border rounded-[2px] transition-colors ${
                          pLens.id === item.id
                            ? 'bg-[#15803D] text-white border-[#15803D]'
                            : 'bg-white text-[#525866] border-[#DEE2E6] hover:border-[#111315]'
                        }`}
                      >
                        {item.series === 'dfa-da'
                          ? 'D FA/DA'
                          : item.series === 'fa'
                          ? 'FA'
                          : item.hasLeafShutter
                          ? 'A·LS'
                          : 'A'}{' '}
                        {item.focalLengthLabel} ({item.weightGrams}g)
                      </button>
                    ))}
                  </div>
                  <RigAssemblyVisualizer
                    camera={picoCameraObj}
                    backend={activeBackendObj}
                    lens={LENSES[4]}
                    customLens={{
                      id: pLens.id,
                      name: pLens.model,
                      shortName: pLens.model,
                      focalLengthMm: pLens.focalLengthMm,
                      flangeFocalDistanceMm: pLens.flangeFocalDistanceMm,
                      imageCircleMm: pLens.imageCircleMm,
                      mountStyle: 'pentax-645',
                    }}
                    totalWeightGrams={
                      picoCameraObj.weightGrams + activeBackendObj.weightGrams + pLens.weightGrams
                    }
                    compact
                  />
                </div>
              );
            })()}

            {(() => {
              const filteredPentax = PENTAX_645_LENSES.filter((item) => {
                if (pentaxSeriesFilter !== 'ALL' && item.series !== pentaxSeriesFilter) {
                  return false;
                }
                if (pentaxTypeFilter !== 'ALL' && item.type !== pentaxTypeFilter) {
                  return false;
                }
                if (pentaxOnlyMechRing && item.apertureControl !== 'mechanical-ring') {
                  return false;
                }
                return true;
              })
                .slice()
                .sort((a, b) => {
                  if (pentaxSort === 'ic-desc') return b.imageCircleMm - a.imageCircleMm;
                  if (pentaxSort === 'weight-asc') return a.weightGrams - b.weightGrams;
                  if (pentaxSort === 'price-asc') return a.xianyuPriceMinRmb - b.xianyuPriceMinRmb;
                  if (pentaxSort === 'price-desc') return b.xianyuPriceMaxRmb - a.xianyuPriceMaxRmb;
                  return 0;
                });

              return (
                <>
                  {/* Mobile Native Cards for Pentax 645 */}
                  <div className="md:hidden space-y-3">
                    {filteredPentax.map((item) => {
                      const barPct = Math.min(100, Math.round((item.imageCircleMm / 100) * 100));
                      const barColor =
                        item.coverageTier === 'generous-tele'
                          ? 'bg-[#15803D]'
                          : item.coverageTier === 'standard-645'
                          ? 'bg-[#1D4ED8]'
                          : 'bg-[#B45309]';

                      return (
                        <div
                          key={`m-p645-${item.id}`}
                          onClick={() => setSelectedPentaxPreviewId(item.id)}
                          className={`bg-white border p-4 space-y-3 ${
                            selectedPentaxPreviewId === item.id
                              ? 'border-[#15803D]'
                              : 'border-[#DEE2E6]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span
                                className={`font-bold ${
                                  item.series === 'fa'
                                    ? 'text-[#15803D]'
                                    : item.series === 'a'
                                    ? 'text-[#1D4ED8]'
                                    : 'text-[#B45309]'
                                }`}
                              >
                                {item.seriesLabel}
                                {item.isStarLens ? ' · ★金星' : ''}
                              </span>
                              <span className="tabular-nums-mono font-bold text-[#111315]">
                                {item.weightGrams.toLocaleString()} g · {item.filterThreadLabel}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-[#111315] mt-1">{item.model}</h4>
                            <p className="text-[11px] text-[#525866] tabular-nums-mono mt-0.5">
                              等效 {item.equiv35mmLabel} · {item.maxAperture}–{item.minAperture} ·{' '}
                              {item.elementsGroups} · 最近 {item.minFocusM}m
                            </p>
                          </div>

                          {/* Image Circle Visual Ruler */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold tabular-nums-mono text-[#111315]">
                                成像圈 {item.imageCircleLabel}
                              </span>
                              <span className="font-bold tabular-nums-mono text-[#1D4ED8]">
                                移轴 {item.safeShift4433Label}
                              </span>
                            </div>
                            <div className="relative h-2 bg-[#F1F3F5] border border-[#DEE2E6] overflow-hidden">
                              <div className={`h-full ${barColor}`} style={{ width: `${barPct}%` }} />
                              <div
                                className="absolute top-0 bottom-0 w-px bg-[#111315]/70"
                                style={{ left: '54.8%' }}
                                title="44×33 对角线 54.8mm"
                              />
                              <div
                                className="absolute top-0 bottom-0 w-px bg-[#C8281E]/75"
                                style={{ left: '69.7%' }}
                                title="Pentax 645 胶片对角线 69.7mm"
                              />
                            </div>
                            <div className="flex items-center justify-between text-[10px] tabular-nums-mono text-[#525866]">
                              <span>44×33: 54.8</span>
                              <span>P645 胶片: 69.7</span>
                              <span>100mm</span>
                            </div>
                          </div>

                          {/* Key Specs Grid: Aperture Control, Weight, Shift Margin */}
                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#DEE2E6] text-[11px]">
                            <div>
                              <span className="text-[#525866] block">光圈操控</span>
                              <strong
                                className={
                                  item.apertureControl === 'mechanical-ring'
                                    ? 'text-[#15803D]'
                                    : 'text-[#B45309]'
                                }
                              >
                                {item.apertureControl === 'mechanical-ring'
                                  ? '物理光圈环'
                                  : '无环需拨杆'}
                              </strong>
                            </div>
                            <div className="tabular-nums-mono">
                              <span className="text-[#525866] block">单向移轴余量</span>
                              <strong className="text-[#15803D]">
                                +{((item.imageCircleMm - 54.8) / 2).toFixed(1)} mm
                              </strong>
                            </div>
                            <div className="tabular-nums-mono">
                              <span className="text-[#525866] block">法兰距</span>
                              <strong className="text-[#111315]">
                                {item.flangeFocalDistanceMm.toFixed(2)}mm
                              </strong>
                            </div>
                          </div>

                          {/* Xianyu Price Box */}
                          <div className="px-3 py-2 bg-[#C8281E]/[0.05] border border-[#C8281E]/20 rounded-[2px] flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-[#525866] shrink-0">
                              闲鱼二手参考价
                            </span>
                            <div className="text-right min-w-0">
                              <div className="text-xs font-bold tabular-nums-mono text-[#C8281E]">
                                {item.xianyuPriceLabel}
                              </div>
                              <div className="text-[10px] text-[#525866] truncate">
                                {item.xianyuPriceNote}
                              </div>
                            </div>
                          </div>

                          <p className="text-xs text-[#525866] leading-relaxed">
                            {item.architecturalNote}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Full Engineering Table for Pentax 645 */}
                  <div className="hidden md:block border border-[#DEE2E6] bg-white overflow-x-auto touch-scroll-x">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#DEE2E6] bg-[#F8F9FA] text-[11px] font-semibold text-[#525866]">
                          <th className="py-3 px-4 whitespace-nowrap">
                            Pentax 645 镜头型号与光学结构（共 {filteredPentax.length} 支）
                          </th>
                          <th className="py-3 px-3 whitespace-nowrap">焦段 / 光圈 / 近摄</th>
                          <th className="py-3 px-3 whitespace-nowrap">光圈环与快门</th>
                          <th className="py-3 px-3 whitespace-nowrap">成像圈标尺（Ø mm）</th>
                          <th className="py-3 px-3 whitespace-nowrap">44×33 安全移轴</th>
                          <th className="py-3 px-3 text-right whitespace-nowrap">重量 (g)</th>
                          <th className="py-3 px-3 whitespace-nowrap text-[#C8281E]">
                            闲鱼二手参考价 (RMB)
                          </th>
                          <th className="py-3 px-4">技术机实战评价</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DEE2E6] text-xs">
                        {filteredPentax.map((item) => {
                          const barPct = Math.min(100, Math.round((item.imageCircleMm / 100) * 100));
                          const barColor =
                            item.coverageTier === 'generous-tele'
                              ? 'bg-[#15803D]'
                              : item.coverageTier === 'standard-645'
                              ? 'bg-[#1D4ED8]'
                              : 'bg-[#B45309]';

                          return (
                            <tr
                              key={item.id}
                              onClick={() => setSelectedPentaxPreviewId(item.id)}
                              className={`cursor-pointer transition-colors align-top ${
                                selectedPentaxPreviewId === item.id
                                  ? 'bg-[#15803D]/[0.05]'
                                  : 'hover:bg-[#F8F9FA]'
                              }`}
                            >
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-semibold text-sm text-[#111315]">
                                    {item.model}
                                  </span>
                                  {item.isStarLens && (
                                    <span className="text-[10px] font-bold text-[#926B1F] border border-[#926B1F]/40 px-1 py-0.2 rounded-[2px]">
                                      ★星头
                                    </span>
                                  )}
                                </div>
                                <div className="tabular-nums-mono text-[11px] text-[#525866] mt-0.5">
                                  {item.seriesLabel} · {item.elementsGroups} · 滤镜{' '}
                                  {item.filterThreadLabel}
                                </div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap tabular-nums-mono text-[#111315]">
                                <div className="font-semibold">
                                  {item.focalLengthLabel}（等效 {item.equiv35mmLabel}）
                                </div>
                                <div className="text-[11px] text-[#525866] mt-0.5">
                                  {item.maxAperture}–{item.minAperture} · 最近 {item.minFocusM}m · FFD 70.87mm
                                </div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <div
                                  className={`font-semibold ${
                                    item.apertureControl === 'mechanical-ring'
                                      ? 'text-[#15803D]'
                                      : 'text-[#B45309]'
                                  }`}
                                >
                                  {item.apertureControlLabel}
                                </div>
                                <div className="text-[11px] text-[#525866] mt-0.5">
                                  {item.cfv100cStatus}
                                </div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap min-w-[185px]">
                                <div className="font-bold tabular-nums-mono text-[#111315]">
                                  {item.imageCircleLabel}
                                </div>
                                <div className="mt-1.5 relative h-2 bg-[#F1F3F5] border border-[#DEE2E6] overflow-hidden">
                                  <div
                                    className={`h-full ${barColor}`}
                                    style={{ width: `${barPct}%` }}
                                  />
                                  <div
                                    className="absolute top-0 bottom-0 w-px bg-[#111315]/70"
                                    style={{ left: '54.8%' }}
                                    title="44×33mm 传感器对角线 54.8mm"
                                  />
                                  <div
                                    className="absolute top-0 bottom-0 w-px bg-[#C8281E]/75"
                                    style={{ left: '69.7%' }}
                                    title="Pentax 645 胶片对角线 69.7mm"
                                  />
                                </div>
                                <div className="flex items-center justify-between text-[10px] tabular-nums-mono text-[#525866] mt-0.5">
                                  <span>44×33: 54.8</span>
                                  <span>P645: 69.7</span>
                                  <span>100mm</span>
                                </div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <div
                                  className={`font-bold tabular-nums-mono ${
                                    item.coverageTier === 'generous-tele'
                                      ? 'text-[#15803D]'
                                      : item.coverageTier === 'standard-645'
                                      ? 'text-[#1D4ED8]'
                                      : 'text-[#B45309]'
                                  }`}
                                >
                                  {item.safeShift4433Label}
                                </div>
                                <div className="text-[11px] text-[#525866] mt-0.5">
                                  单向余量 +{((item.imageCircleMm - 54.8) / 2).toFixed(1)} mm
                                </div>
                              </td>
                              <td className="py-3.5 px-3 text-right tabular-nums-mono whitespace-nowrap">
                                <div className="font-bold text-sm text-[#111315]">
                                  {item.weightGrams.toLocaleString()}{' '}
                                  <span className="text-xs font-normal text-[#525866]">g</span>
                                </div>
                                <div className="text-[10px] text-[#525866] mt-0.5">
                                  {(item.weightGrams / 1000).toFixed(2)} kg
                                </div>
                              </td>
                              <td className="py-3.5 px-3 min-w-[175px]">
                                <div className="font-bold tabular-nums-mono text-[#C8281E] whitespace-nowrap">
                                  {item.xianyuPriceLabel}
                                </div>
                                <div className="text-[11px] text-[#525866] mt-0.5 leading-snug">
                                  {item.xianyuPriceNote}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-[#525866] leading-relaxed max-w-[320px]">
                                {item.architecturalNote}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()}

            {/* Pentax 645 Engineering Footer */}
            <div className="border border-[#DEE2E6] bg-[#F8F9FA] p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#525866] leading-relaxed">
              <div>
                <p className="font-semibold text-[#111315] mb-1">1. 70.87mm 最长法兰距与零供电成本优势</p>
                <p>
                  宾得 645 法兰距达 <span className="tabular-nums-mono text-[#111315]">70.87mm</span>，在 Pico 与 Actus 搭配 X2D 100C 时皮腔余量比 M645 / C645 / 哈苏 H 都更宽裕；且全系 27 支 A/FA 镜头自带物理机械光圈环，配 <span className="tabular-nums-mono text-[#15803D]">SKU 010912</span> 即可直接开拍，省去 010500 电控模块预算。
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#111315] mb-1">2. 建筑技术机选镜黄金组合推荐</p>
                <p>
                  轻量化高性价比建筑三剑客：<strong className="text-[#111315]">FA 35mm f/3.5 AL</strong>（555g，约 ¥3k）、<strong className="text-[#111315]">FA 75mm f/2.8</strong>（218g，约 ¥1.2k）与 <strong className="text-[#111315]">A/FA 120mm f/4 Macro</strong>（680–735g，Ø86mm 像场，约 ¥2k）；若偏好一镜走天涯可选 <strong className="text-[#111315]">FA 33–55 + FA 45–85</strong>。
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#111315] mb-1">3. 避坑提醒：D FA / DA 镜身无光圈环</p>
                <p>
                  现代 <span className="tabular-nums-mono text-[#111315]">D FA 25/35/55/90</span> 与 <span className="tabular-nums-mono text-[#111315]">DA 28–45</span> 均已取消实体光圈环，装入纯机械接板（如 Pico 010912）无法拧动光圈；若主力用 D FA 系列，建议选带卡口光圈拨杆的 <strong className="text-[#111315]">Cambo ACB-P645</strong> 或第三方带拨杆转接方案。
                </p>
              </div>
            </div>

            {renderPicoCaseLinksBlock('pentax-645')}
          </div>
        ) : activeSubTab === 'official-lenses' ? (
          /* Sub-View: Official Verified 12 Cameras × 7 Lenses Compatibility Matrix */
          <div className="pt-8 space-y-6">
            {/* Toolbar: Brand Filter + Backend View Switcher + Official Source Legend */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                {BRAND_FILTERS.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setBrandFilter(f.value)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      brandFilter === f.value
                        ? 'bg-[#111315] text-white'
                        : 'text-[#525866] hover:text-[#111315]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-[#525866]">切换后端核验视图：</span>
                <div className="inline-flex p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  <button
                    type="button"
                    onClick={() => setOfficialBackendView('cfv100c')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-[2px] transition-colors ${
                      officialBackendView === 'cfv100c'
                        ? 'bg-[#111315] text-white'
                        : 'text-[#525866] hover:text-[#111315]'
                    }`}
                  >
                    CFV 100C 后背（12/12 机身）
                  </button>
                  <button
                    type="button"
                    onClick={() => setOfficialBackendView('x2d100c')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-[2px] transition-colors ${
                      officialBackendView === 'x2d100c'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'text-[#525866] hover:text-[#111315]'
                    }`}
                  >
                    X2D 100C 机身（8/12 机身）
                  </button>
                </div>
              </div>
            </div>

            {/* Authoritative Source Note Strip */}
            <div className="p-4 bg-[#F8F9FA] border border-[#DEE2E6] flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-[#525866]">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">
                  <strong className="text-[#111315]">官方参数核验基准：</strong>
                  逐机核对 <span className="tabular-nums-mono text-[#111315]">alpa.swiss</span>、
                  <span className="tabular-nums-mono text-[#111315]">cambo.com</span>、
                  <span className="tabular-nums-mono text-[#111315]">arca-swiss-usa.com</span> 与{' '}
                  <span className="tabular-nums-mono text-[#111315]">linhof.com</span>{' '}
                  官方兼容性目录（含 Linhof 001707 接 X2D、ALPA HXD 190.070.010 接 X2D、Arca Pico 010115/010905 与 Cambo WRE-CA/ACB-CA 实测规格）。点击任意单元格查看原厂接板编号并一键载入配置器。
                </p>
              </div>
              <div className="flex items-center gap-4 whitespace-nowrap shrink-0 text-[11px]">
                <span className="text-[#15803D] font-semibold">✓ 原厂认证</span>
                <span className="text-[#B45309] font-semibold">△ 条件/受限</span>
                <span className="text-[#B91C1C] font-semibold">✕ 官方不支持</span>
              </div>
            </div>

            {/* 12 × 7 Official Matrix Table */}
            <div className="border border-[#DEE2E6] overflow-x-auto bg-white">
              <table className="w-full text-left border-collapse min-w-[1160px]">
                <thead>
                  <tr className="bg-[#F1F3F5] border-b border-[#DEE2E6] text-[11px] font-medium text-[#525866]">
                    <th className="py-3 px-4 w-[240px]">技术相机机型 · 官方来源与转接器</th>
                    {LENSES.map((l) => (
                      <th key={l.id} className="py-3 px-2.5 text-center">
                        <div className="font-semibold text-[#111315]">{l.shortName}</div>
                        <div className="tabular-nums-mono text-[10px] text-[#525866] mt-0.5">
                          FFD {l.flangeFocalDistanceMm}mm
                        </div>
                        <div className="tabular-nums-mono text-[10px] font-bold text-[#C8281E] mt-0.5 whitespace-nowrap">
                          闲鱼 {l.xianyuPriceLabel}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DEE2E6] text-xs">
                  {OFFICIAL_CAMERA_LENS_MATRIX.filter((profile) => {
                    const cam = CAMERAS.find((c) => c.id === profile.cameraId);
                    if (!cam) return false;
                    if (brandFilter !== 'ALL' && cam.brand !== brandFilter) return false;
                    return true;
                  }).map((profile) => {
                    const cam = CAMERAS.find((c) => c.id === profile.cameraId)!;
                    const adapterText =
                      officialBackendView === 'cfv100c'
                        ? profile.officialCfvAdapter
                        : profile.officialX2dAdapter;
                    const supportsThisBackend = cam.supportedBackends.includes(officialBackendView);

                    return (
                      <tr key={profile.cameraId} className="hover:bg-[#F8F9FA]/70 align-top">
                        <td className="py-3.5 px-4 border-r border-[#DEE2E6]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#111315]">{cam.name}</span>
                            <span className="tabular-nums-mono text-[10px] text-[#525866]">
                              {profile.officialSourceDomain}
                            </span>
                          </div>
                          <p
                            className={`text-[11px] mt-1 leading-snug ${
                              supportsThisBackend ? 'text-[#525866]' : 'text-[#B91C1C]'
                            }`}
                          >
                            {supportsThisBackend ? '接口：' : '限制：'}
                            {adapterText}
                          </p>
                        </td>

                        {LENSES.map((lensItem) => {
                          const entry = profile.entries[lensItem.id];
                          if (!entry) return <td key={lensItem.id} className="p-2.5" />;
                          const status =
                            officialBackendView === 'cfv100c' ? entry.cfvStatus : entry.x2dStatus;
                          const isSelectedCell =
                            inspectedCell.cameraId === cam.id &&
                            inspectedCell.lensId === lensItem.id;

                          const cellStyle =
                            status === 'official'
                              ? 'bg-[#15803D]/[0.05] text-[#15803D] hover:bg-[#15803D]/[0.12]'
                              : status === 'conditional'
                              ? 'bg-[#B45309]/[0.06] text-[#B45309] hover:bg-[#B45309]/[0.13]'
                              : 'bg-[#C8281E]/[0.04] text-[#B91C1C] hover:bg-[#C8281E]/[0.10]';

                          return (
                            <td
                              key={lensItem.id}
                              className="p-1.5 border-r last:border-r-0 border-[#DEE2E6]/60 align-middle"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setInspectedCell({ cameraId: cam.id, lensId: lensItem.id })
                                }
                                className={`w-full px-2 py-2.5 text-center rounded-[2px] border transition-colors duration-150 ${cellStyle} ${
                                  isSelectedCell
                                    ? 'border-[#111315] ring-1 ring-[#111315]'
                                    : 'border-transparent'
                                }`}
                              >
                                <div className="font-bold text-[11px] whitespace-nowrap">
                                  {status === 'official'
                                    ? '✓ 官方适配'
                                    : status === 'conditional'
                                    ? '△ 条件/受限'
                                    : '✕ 不支持'}
                                </div>
                                <div className="text-[10px] text-[#525866] mt-0.5 truncate max-w-[116px] mx-auto">
                                  {entry.officialBoardSku.split('（')[0]}
                                </div>
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Selected Official Cell Detailed Inspector */}
            {(() => {
              const profile = OFFICIAL_CAMERA_LENS_MATRIX.find(
                (p) => p.cameraId === inspectedCell.cameraId
              );
              const cam = CAMERAS.find((c) => c.id === inspectedCell.cameraId);
              const lensItem = LENSES.find((l) => l.id === inspectedCell.lensId);
              const entry = profile?.entries[inspectedCell.lensId];
              if (!profile || !cam || !lensItem || !entry) return null;

              const activeStatus =
                officialBackendView === 'cfv100c' ? entry.cfvStatus : entry.x2dStatus;
              const activeNote =
                officialBackendView === 'cfv100c' ? entry.cfvNote : entry.x2dNote;

              return (
                <div className="p-5 bg-[#F8F9FA] border border-[#111315] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-[#111315]">
                        {cam.name} × {lensItem.name}
                      </span>
                      <span className="text-[#525866]">·</span>
                      <span className="tabular-nums-mono text-[#525866]">
                        {officialBackendView === 'cfv100c' ? 'CFV 100C 后背' : 'X2D 100C 机身'}
                      </span>
                      <span className="text-[#525866]">·</span>
                      <span
                        className={`font-semibold ${
                          activeStatus === 'official'
                            ? 'text-[#15803D]'
                            : activeStatus === 'conditional'
                            ? 'text-[#B45309]'
                            : 'text-[#B91C1C]'
                        }`}
                      >
                        {activeStatus === 'official'
                          ? '✓ 原厂官方适配'
                          : activeStatus === 'conditional'
                          ? '△ 原厂条件适配/受限'
                          : '✕ 官网不支持'}
                      </span>
                    </div>

                    <p className="text-xs text-[#111315] leading-relaxed">{activeNote}</p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-[#525866]">
                      <span>
                        <strong className="text-[#111315]">官方接板/方案：</strong>
                        {entry.officialBoardSku}
                      </span>
                      <span>
                        <strong className="text-[#111315]">后端转接件：</strong>
                        {officialBackendView === 'cfv100c'
                          ? profile.officialCfvAdapter
                          : profile.officialX2dAdapter}
                      </span>
                      <span className="tabular-nums-mono">
                        <strong className="text-[#111315]">核验来源：</strong>
                        {profile.officialSourceDomain}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onLoadOfficialRig(
                        cam.id,
                        officialBackendView,
                        lensItem.id,
                        entry.recommendedBoardId
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#111315] text-white hover:bg-[#C8281E] rounded-[3px] transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    <span>载入此官方组合至配置器校验</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })()}
          </div>
        ) : activeSubTab === 'cameras' ? (
          <div className="pt-8 space-y-8">
            {/* Filter Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Brand Filter */}
                <div className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {BRAND_FILTERS.map((f) => (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => setBrandFilter(f.value)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        brandFilter === f.value
                          ? 'bg-[#111315] text-white'
                          : 'text-[#525866] hover:text-[#111315]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Architecture Filter */}
                <div className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]">
                  {ARCH_FILTERS.map((f) => (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => setArchFilter(f.value)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        archFilter === f.value
                          ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                          : 'text-[#525866] hover:text-[#111315] border border-transparent'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort & Backend Compatibility Controls */}
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="排序方式"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'default' | 'year-desc' | 'year-asc' | 'weight-asc')
                  }
                  className="px-3 py-2 text-xs font-medium bg-white text-[#111315] border border-[#DEE2E6] hover:border-[#111315] rounded-[3px] focus:outline-none focus:border-[#111315]"
                >
                  <option value="default">按品牌默认排序</option>
                  <option value="year-desc">按上市年份（最新优先）</option>
                  <option value="year-asc">按上市年份（经典优先）</option>
                  <option value="weight-asc">按裸机重量（最轻优先）</option>
                </select>

                <button
                  type="button"
                  onClick={() => setOnlyBackendCompatible((v) => !v)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border rounded-[3px] transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    onlyBackendCompatible
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-white text-[#111315] border-[#DEE2E6] hover:border-[#111315]'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    仅显示兼容 {selectedBackendId === 'cfv100c' ? 'CFV 100C' : 'X2D 100C'}
                  </span>
                </button>
              </div>
            </div>

            {/* Mobile Native Camera Cards (Zero Horizontal Scroll) */}
            <div className="md:hidden space-y-3">
              {filteredCameras.map((cam) => {
                const isSelectedInRig = cam.id === selectedCameraId;
                const isPinned = pinnedIds.includes(cam.id);

                return (
                  <div
                    key={`m-cam-${cam.id}`}
                    className={`bg-white border p-4 space-y-3 ${
                      isSelectedInRig ? 'border-[#111315]' : 'border-[#DEE2E6]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-[#525866]">
                          {cam.brand} · <span className="tabular-nums-mono">{cam.releaseYear}</span> · {cam.architectureLabel}
                        </div>
                        <h4 className="text-base font-bold text-[#111315] mt-0.5">{cam.name}</h4>
                      </div>
                      <span className="text-xs font-bold tabular-nums-mono text-[#111315]">
                        {cam.weightGrams.toLocaleString()} g
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-[#F8F9FA] border border-[#DEE2E6] p-2.5 text-xs">
                      <div>
                        <div className="text-[10px] text-[#525866]">竖移 Rise/Fall</div>
                        <div className="font-semibold tabular-nums-mono text-[#111315]">
                          +{cam.maxRiseMm}/-{cam.maxFallMm}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#525866]">横移 Shift</div>
                        <div className="font-semibold tabular-nums-mono text-[#111315]">
                          ±{cam.maxShiftMm} mm
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#525866]">接板标准</div>
                        <div className="font-semibold text-[#111315] truncate">
                          {BOARD_STANDARD_NAMES[cam.nativeBoardStandard]}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <span className="text-[#15803D] font-medium">✓ CFV</span>
                        {cam.supportedBackends.includes('x2d100c') ? (
                          <span className="text-[#1D4ED8] font-medium">✓ X2D</span>
                        ) : (
                          <span className="text-[#868E96]">✕ 不支持 X2D</span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#525866]">
                        {cam.hasNativeTilt ? '✓ 原生俯仰' : '选配俯仰环'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onLoadCameraToRig(cam.id)}
                        className="min-h-[42px] px-3 py-2 text-xs font-semibold bg-[#111315] text-white active:bg-[#C8281E] rounded-[3px] flex items-center justify-center gap-1"
                      >
                        <span>{isSelectedInRig ? '已载入配置器' : '载入装机校验'}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePin(cam.id)}
                        className={`min-h-[42px] px-3 py-2 text-xs font-medium border rounded-[3px] ${
                          isPinned
                            ? 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]'
                            : 'bg-white text-[#111315] border-[#DEE2E6]'
                        }`}
                      >
                        {isPinned ? '已置顶并排对比' : '+ 加入并排拆解'}
                      </button>
                    </div>
                  </div>
                );
              })}
              {filteredCameras.length === 0 && (
                <div className="bg-white border border-[#DEE2E6] p-6 text-center text-xs text-[#525866]">
                  当前筛选条件下无匹配机型，请放宽架构或后端兼容条件。
                </div>
              )}
            </div>

            {/* Desktop Precision Comparison Table */}
            <div className="hidden md:block border border-[#DEE2E6] overflow-x-auto bg-white">
              <table className="w-full text-left border-collapse min-w-[1120px]">
                <thead>
                  <tr className="bg-[#F1F3F5] border-b border-[#DEE2E6] text-[11px] font-medium text-[#525866]">
                    <th className="py-3 px-4 w-10 text-center">对比</th>
                    <th className="py-3 px-4">品牌 / 机型与流派</th>
                    <th className="py-3 px-4 text-center whitespace-nowrap">上市年份</th>
                    <th className="py-3 px-4">竖向 Rise / Fall</th>
                    <th className="py-3 px-4">横向 Shift</th>
                    <th className="py-3 px-4">原生俯仰 / 摇摆</th>
                    <th className="py-3 px-4">接板标准与延伸</th>
                    <th className="py-3 px-4 text-right">裸机重</th>
                    <th className="py-3 px-4">哈苏后端适配</th>
                    <th className="py-3 px-4 text-right">配置联动</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DEE2E6] text-sm">
                  {filteredCameras.map((cam) => {
                    const isSelectedInRig = cam.id === selectedCameraId;
                    const isPinned = pinnedIds.includes(cam.id);
                    const supportsCurrent = cam.supportedBackends.includes(selectedBackendId);

                    return (
                      <tr
                        key={cam.id}
                        className={`transition-colors duration-150 ${
                          isSelectedInRig
                            ? 'bg-[#1D4ED8]/[0.04]'
                            : 'hover:bg-[#F8F9FA]'
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center">
                          <input
                            type="checkbox"
                            checked={isPinned}
                            onChange={() => togglePin(cam.id)}
                            aria-label={`勾选 ${cam.name} 加入并排详情对照`}
                            className="w-4 h-4 accent-[#111315] cursor-pointer"
                          />
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#111315]">{cam.name}</span>
                            {isSelectedInRig && (
                              <span className="text-[11px] font-medium text-[#C8281E]">
                                · 当前校验中
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#525866] mt-0.5">
                            {cam.brand} · {cam.architectureLabel}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <span
                            className="tabular-nums-mono text-xs font-semibold text-[#111315]"
                            title={cam.releaseYearNote}
                          >
                            {cam.releaseYear}
                          </span>
                          {cam.releaseYearNote && (
                            <div className="text-[10px] text-[#525866] mt-0.5">演进版</div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums-mono text-xs text-[#111315]">
                          +{cam.maxRiseMm} / -{cam.maxFallMm} <span className="text-[#525866]">mm</span>
                        </td>
                        <td className="py-3.5 px-4 tabular-nums-mono text-xs text-[#111315]">
                          ±{cam.maxShiftMm} <span className="text-[#525866]">mm</span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#525866] max-w-[200px]">
                          <span className={cam.hasNativeTilt ? 'text-[#111315] font-medium' : ''}>
                            {cam.hasNativeTilt ? '✓ 原生内置' : '选配接环'}
                          </span>
                          <div className="truncate mt-0.5" title={cam.tiltRangeLabel}>
                            {cam.tiltRangeLabel}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          <div className="font-medium text-[#111315]">
                            {BOARD_STANDARD_NAMES[cam.nativeBoardStandard]}
                          </div>
                          <div className="tabular-nums-mono text-[#525866] mt-0.5">
                            {cam.architecture === 'pancake'
                              ? '调焦筒 / 延伸筒'
                              : `延伸 ${cam.minMechanicalDrawMm}–${cam.maxMechanicalDrawMm} mm`}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right tabular-nums-mono text-xs font-medium text-[#111315] whitespace-nowrap">
                          {cam.weightGrams.toLocaleString()} <span className="text-[#525866] font-normal">g</span>
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[#15803D] font-medium">✓ CFV 100C</span>
                            {cam.supportedBackends.includes('x2d100c') ? (
                              <span className="text-[#1D4ED8] font-medium">✓ X2D 100C</span>
                            ) : (
                              <span
                                className={
                                  !supportsCurrent ? 'text-[#B91C1C] font-medium' : 'text-[#868E96]'
                                }
                              >
                                ✕ 不支持 X2D
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onLoadCameraToRig(cam.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[3px] border transition-colors duration-150 whitespace-nowrap shrink-0 ${
                              isSelectedInRig
                                ? 'bg-[#111315] text-white border-[#111315]'
                                : 'bg-white text-[#111315] border-[#DEE2E6] hover:border-[#111315]'
                            }`}
                          >
                            <span>{isSelectedInRig ? '已载入' : '载入校验'}</span>
                            <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredCameras.length === 0 && (
                    <tr>
                      <td colSpan={10} className="py-10 text-center text-sm text-[#525866]">
                        当前筛选条件下无匹配机型，请放宽架构或后端兼容条件。
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pinned Side-by-Side Deep Dive Strip (Up to 4 Checked Models) */}
            {pinnedCameras.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#111315]">
                    已勾选机型深度并排拆解（最多 4 款，勾选上方表格左侧复选框切换）
                  </h3>
                  <span className="text-xs tabular-nums-mono text-[#525866]">
                    已选 {pinnedCameras.length} / 4 款
                  </span>
                </div>

                <div
                  className={`grid grid-cols-1 md:grid-cols-2 ${
                    pinnedCameras.length >= 3 ? 'xl:grid-cols-4' : ''
                  } border border-[#DEE2E6] bg-[#F8F9FA] divide-y md:divide-y-0 md:divide-x divide-[#DEE2E6]`}
                >
                  {pinnedCameras.map((cam) => (
                    <div key={cam.id} className="p-5 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] text-[#525866]">
                              {cam.brand} · <span className="tabular-nums-mono">{cam.releaseYear}</span> 年上市 · {cam.architectureLabel}
                            </p>
                            <h4 className="text-base font-bold text-[#111315] mt-0.5">{cam.name}</h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => togglePin(cam.id)}
                            aria-label={`取消并排对比 ${cam.name}`}
                            className="p-1 text-[#525866] hover:text-[#111315]"
                          >
                            <XIcon className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-[#525866] leading-relaxed">
                          {cam.architecturalRole}
                        </p>

                        <dl className="space-y-2 pt-3 border-t border-[#DEE2E6] text-xs">
                          <div>
                            <dt className="text-[#525866]">位移机械架构</dt>
                            <dd className="text-[#111315] font-medium mt-0.5 leading-snug">
                              {cam.movementBreakdown}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#525866]">横竖切换机制</dt>
                            <dd className="text-[#111315] mt-0.5">{cam.rotationMechanism}</dd>
                          </div>
                          <div>
                            <dt className="text-[#525866]">尺寸与对焦方式</dt>
                            <dd className="text-[#111315] mt-0.5">
                              <span className="tabular-nums-mono">{cam.dimensionsLabel}</span> · {cam.focusMethod}
                            </dd>
                          </div>
                        </dl>

                        <ul className="space-y-1.5 pt-2 border-t border-[#DEE2E6] text-xs text-[#525866]">
                          {cam.highlights.map((h, i) => (
                            <li key={i} className="leading-snug">
                              · {h}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => onLoadCameraToRig(cam.id)}
                        className="w-full py-2 px-3 text-xs font-medium bg-white border border-[#DEE2E6] text-[#111315] hover:border-[#111315] rounded-[3px] transition-colors duration-150"
                      >
                        在装机配置器中测试 {cam.name}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Sub-View 2: 7 Lens Board Ecosystems & Cross-System Reusability Matrix */
          <div className="pt-8 space-y-6">
            <div className="p-4 bg-[#F8F9FA] border border-[#DEE2E6] text-xs text-[#525866] leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <strong className="text-[#111315] font-semibold">建筑摄影接板选型铁律：</strong>
                同一支施耐德 Apo-Digitar 镜头，装在 <strong className="text-[#111315]">Linhof 96×99mm</strong> 接板上可低成本跨 4 款 Linhof、Cambo Actus 与 Arca F-Universalis 共享；若装在 ALPA SB、Cambo WRS 或 Arca R/B-Mount 上则换镜极快、体积更薄，但存在较高品牌锁定成本。
              </div>
              <span className="tabular-nums-mono text-[#111315] whitespace-nowrap shrink-0">
                7 大标准 · 凹板/短筒/电子板全覆盖
              </span>
            </div>

            <div className="border border-[#DEE2E6] overflow-x-auto bg-white">
              <table className="w-full text-left border-collapse min-w-[980px]">
                <thead>
                  <tr className="bg-[#F1F3F5] border-b border-[#DEE2E6] text-[11px] font-medium text-[#525866]">
                    <th className="py-3 px-4">接板标准与几何规格</th>
                    <th className="py-3 px-4">凹板 / 镜筒 / 电子板选型</th>
                    <th className="py-3 px-4">快拆效率</th>
                    <th className="py-3 px-4">跨机身互通与转接路径</th>
                    <th className="py-3 px-4 w-44">跨系统复用指数</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DEE2E6] text-xs">
                  {BOARD_ECOSYSTEMS.map((eco) => (
                    <tr key={eco.id} className="hover:bg-[#F8F9FA] align-top">
                      <td className="py-4 px-4 max-w-[230px]">
                        <div className="font-semibold text-sm text-[#111315]">{eco.name}</div>
                        <div className="text-[#525866] mt-0.5">{eco.brandOrigin}</div>
                        <div className="tabular-nums-mono text-[#111315] mt-1.5">
                          {eco.dimensions}
                        </div>
                        <div className="text-[#525866] mt-0.5">{eco.mountStyle}</div>
                      </td>
                      <td className="py-4 px-4 max-w-[240px]">
                        <div className="text-[#111315] font-medium leading-snug">
                          {eco.recessedOptions}
                        </div>
                        <p className="text-[#525866] mt-1.5 leading-relaxed">
                          {eco.engineeringSummary}
                        </p>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap text-[#111315] font-medium">
                        {eco.quickSwapSpeed}
                      </td>
                      <td className="py-4 px-4">
                        <ul className="space-y-1.5">
                          {eco.crossCompatibleTargets.map((t, idx) => (
                            <li key={idx} className="flex items-center gap-2">
                              {t.status === 'native' && (
                                <Check className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
                              )}
                              {t.status === 'adapter' && (
                                <AlertTriangle className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                              )}
                              {t.status === 'unsupported' && (
                                <XIcon className="w-3.5 h-3.5 text-[#868E96] shrink-0" aria-hidden="true" />
                              )}
                              <span className="font-medium text-[#111315]">{t.targetCamera}</span>
                              <span className="text-[#525866]">· {t.viaAdapter}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-baseline justify-between mb-1.5">
                          <span className="tabular-nums-mono text-base font-semibold text-[#111315]">
                            {eco.reuseRating}
                            <span className="text-[11px] font-normal text-[#525866] ml-0.5">/100</span>
                          </span>
                          <span className="text-[11px] text-[#525866]">
                            {eco.reuseRating >= 85
                              ? '极高通用'
                              : eco.reuseRating >= 65
                              ? '良好兼容'
                              : '品牌专口'}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#E9ECEF] overflow-hidden">
                          <div
                            className={`h-full ${
                              eco.reuseRating >= 85
                                ? 'bg-[#15803D]'
                                : eco.reuseRating >= 65
                                ? 'bg-[#1D4ED8]'
                                : 'bg-[#525866]'
                            }`}
                            style={{ width: `${eco.reuseRating}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
