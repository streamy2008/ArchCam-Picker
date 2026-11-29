import React, { useMemo, useState } from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Radar as RadarIcon, Plus, X, ArrowUpRight, RotateCcw } from 'lucide-react';
import { CAMERAS, CameraModel } from '../data/equipment';
import {
  CameraFourAxisRadarProfile,
  computeCameraFourAxisRadar,
} from '../utils/opticsEngine';

interface TechnicalSpecRadarSectionProps {
  selectedCameraId: string;
  onSelectCamera: (cameraId: string) => void;
}

const SERIES_PALETTE = [
  { stroke: '#C8281E', fill: '#C8281E', fillOpacity: 0.22, label: '当前选定' },
  { stroke: '#1D4ED8', fill: '#1D4ED8', fillOpacity: 0.14, label: '对标机身 A' },
  { stroke: '#15803D', fill: '#15803D', fillOpacity: 0.12, label: '对标机身 B' },
  { stroke: '#B45309', fill: '#B45309', fillOpacity: 0.11, label: '对标机身 C' },
];

type DimensionKey = 'weightScore' | 'shiftRangeScore' | 'flangeCompatScore' | 'portabilityScore';

interface RadarDimensionMeta {
  key: DimensionKey;
  rawKey: keyof CameraFourAxisRadarProfile['rawMetrics'];
  label: string;
  subLabel: string;
  formulaHint: string;
}

const DIMENSIONS: RadarDimensionMeta[] = [
  {
    key: 'weightScore',
    rawKey: 'weight',
    label: '重量',
    subLabel: '机身轻量化 (g)',
    formulaHint: '裸机净重逆向标定（越轻得分越高）',
  },
  {
    key: 'shiftRangeScore',
    rawKey: 'shiftRange',
    label: '移轴范围',
    subLabel: 'Rise / Fall / Shift',
    formulaHint: '三向机械移轴总行程 + 后组无视差加权',
  },
  {
    key: 'flangeCompatScore',
    rawKey: 'flangeCompat',
    label: '法兰距兼容性',
    subLabel: '广角压缩与长焦延伸',
    formulaHint: 'CFV/X2D 双后端、官网 8 镜适配率与皮腔伸缩余量',
  },
  {
    key: 'portabilityScore',
    rawKey: 'portability',
    label: '便携性',
    subLabel: '架构收纳与外拍效率',
    formulaHint: '平板/折叠/单轨体量、重量与横竖切换速度综合',
  },
];

interface TooltipPayloadItem {
  dataKey?: string;
  name?: string;
  value?: number;
  color?: string;
}

interface CustomRadarTooltipProps {
  active?: boolean;
  label?: string;
  payload?: TooltipPayloadItem[];
  activeProfiles: CameraFourAxisRadarProfile[];
  primaryProfile: CameraFourAxisRadarProfile;
  showAverage: boolean;
}

const CustomRadarTooltip: React.FC<CustomRadarTooltipProps> = ({
  active,
  label,
  payload,
  activeProfiles,
  primaryProfile,
  showAverage,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const dimMeta = DIMENSIONS.find((d) => d.label === label);
  const primaryScore = dimMeta ? primaryProfile[dimMeta.key] : 0;

  return (
    <div className="bg-white border border-[#111315] p-3.5 shadow-sm min-w-[230px] text-xs space-y-2">
      <div className="pb-1.5 border-b border-[#DEE2E6]">
        <p className="font-bold text-[#111315]">{label}</p>
        {dimMeta && <p className="text-[11px] text-[#525866]">{dimMeta.formulaHint}</p>}
      </div>

      <div className="space-y-1.5">
        {payload.map((entry) => {
          const isAvg = entry.dataKey === 'average';
          const prof = activeProfiles.find((p) => p.cameraId === entry.dataKey);
          const score = typeof entry.value === 'number' ? entry.value : 0;
          const delta = score - primaryScore;

          return (
            <div key={entry.dataKey} className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-2 h-2 shrink-0"
                    style={{ backgroundColor: entry.color || '#525866' }}
                  />
                  <span
                    className={`font-medium truncate ${
                      entry.dataKey === primaryProfile.cameraId
                        ? 'text-[#111315] font-semibold'
                        : 'text-[#525866]'
                    }`}
                  >
                    {isAvg ? '12 机全系均值' : prof?.cameraName ?? entry.name}
                  </span>
                </div>
                {prof && dimMeta && (
                  <p className="text-[10px] tabular-nums-mono text-[#525866] pl-3.5">
                    {prof.rawMetrics[dimMeta.rawKey]}
                  </p>
                )}
              </div>

              <div className="text-right tabular-nums-mono shrink-0">
                <span className="font-bold text-[#111315]">{score}</span>
                {entry.dataKey !== primaryProfile.cameraId && (
                  <span
                    className={`ml-1.5 text-[10px] font-semibold ${
                      delta > 0
                        ? 'text-[#15803D]'
                        : delta < 0
                        ? 'text-[#C8281E]'
                        : 'text-[#525866]'
                    }`}
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {showAverage && !payload.some((p) => p.dataKey === 'average') && (
          <p className="text-[10px] text-[#525866]">含全系均值参考线</p>
        )}
      </div>
    </div>
  );
};

export const TechnicalSpecRadarSection: React.FC<TechnicalSpecRadarSectionProps> = ({
  selectedCameraId,
  onSelectCamera,
}) => {
  // Default comparison peers spanning pancake & bellows flagships
  const [peerIds, setPeerIds] = useState<string[]>([
    'alpa-12-plus',
    'linhof-techno',
    'cambo-actus',
  ]);
  const [showAverage, setShowAverage] = useState<boolean>(true);

  const allProfiles = useMemo(
    () => CAMERAS.map((c) => computeCameraFourAxisRadar(c)),
    []
  );

  const profileMap = useMemo(() => {
    const map = new Map<string, CameraFourAxisRadarProfile>();
    for (const p of allProfiles) map.set(p.cameraId, p);
    return map;
  }, [allProfiles]);

  const primaryProfile =
    profileMap.get(selectedCameraId) ?? allProfiles[0];

  // Clean peer list: exclude selectedCameraId, cap at 3 peers (total max 4 overlaid cameras)
  const effectivePeerIds = useMemo(
    () => peerIds.filter((id) => id !== selectedCameraId && profileMap.has(id)).slice(0, 3),
    [peerIds, selectedCameraId, profileMap]
  );

  const activeProfiles = useMemo(() => {
    const list: CameraFourAxisRadarProfile[] = [primaryProfile];
    for (const id of effectivePeerIds) {
      const p = profileMap.get(id);
      if (p) list.push(p);
    }
    return list;
  }, [primaryProfile, effectivePeerIds, profileMap]);

  const avgScores = useMemo(() => {
    const n = allProfiles.length || 1;
    return {
      weightScore: Math.round(allProfiles.reduce((s, p) => s + p.weightScore, 0) / n),
      shiftRangeScore: Math.round(allProfiles.reduce((s, p) => s + p.shiftRangeScore, 0) / n),
      flangeCompatScore: Math.round(allProfiles.reduce((s, p) => s + p.flangeCompatScore, 0) / n),
      portabilityScore: Math.round(allProfiles.reduce((s, p) => s + p.portabilityScore, 0) / n),
    };
  }, [allProfiles]);

  // Build Recharts dataset: one row per dimension
  const radarData = useMemo(
    () =>
      DIMENSIONS.map((dim) => {
        const row: Record<string, string | number> = {
          dimension: dim.label,
          fullMark: 100,
          average: avgScores[dim.key],
        };
        for (const p of activeProfiles) {
          row[p.cameraId] = p[dim.key];
        }
        return row;
      }),
    [activeProfiles, avgScores]
  );

  const handleTogglePeer = (camId: string) => {
    if (camId === selectedCameraId) return;
    setPeerIds((prev) => {
      const clean = prev.filter((id) => id !== selectedCameraId);
      if (clean.includes(camId)) {
        return clean.filter((id) => id !== camId);
      }
      if (clean.length >= 3) {
        return [...clean.slice(1), camId];
      }
      return [...clean, camId];
    });
  };

  const applyPreset = (ids: string[]) => {
    setPeerIds(ids.filter((id) => id !== selectedCameraId).slice(0, 3));
  };

  const groupedCameras = useMemo(() => {
    const brands: CameraModel['brand'][] = ['ALPA', 'Cambo', 'Arca-Swiss', 'Linhof'];
    return brands.map((brand) => ({
      brand,
      cameras: CAMERAS.filter((c) => c.brand === brand),
    }));
  }, []);

  return (
    <section id="radar-compare" className="border-b border-[#DEE2E6] bg-[#F8F9FA]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 md:py-14 space-y-6 md:space-y-8">
        {/* Section Heading & Quick Presets */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DEE2E6]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#525866]">
              03. 技术参数雷达图 · Recharts 四维工程评分对比（0–100 标尺）
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]">
              当前选定机身四维技术参数雷达对比
            </h2>
            <p className="text-sm text-[#525866] leading-relaxed">
              以 <strong className="text-[#111315]">{primaryProfile.cameraName}</strong> 为基准，叠加最多 3 台同级或跨架构技术相机，直观对比在
              <strong className="text-[#111315]">「重量」「移轴范围」「法兰距兼容性」「便携性」</strong>
              四个核心维度上的量化评分与真实机械差值。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <button
              type="button"
              onClick={() =>
                applyPreset(['alpa-12-plus', 'cambo-actus', 'arca-pico', 'linhof-techno'])
              }
              className="px-3 py-1.5 text-xs font-medium bg-white text-[#111315] border border-[#DEE2E6] hover:border-[#111315] rounded-[3px] transition-colors whitespace-nowrap"
            >
              四品牌主力对决
            </button>
            <button
              type="button"
              onClick={() =>
                applyPreset(['alpa-12-stc', 'arca-pico', 'cambo-wrs-1600', 'arca-rm3di'])
              }
              className="px-3 py-1.5 text-xs font-medium bg-white text-[#111315] border border-[#DEE2E6] hover:border-[#111315] rounded-[3px] transition-colors whitespace-nowrap"
            >
              轻量外拍梯队
            </button>
            <button
              type="button"
              onClick={() =>
                applyPreset(['arca-pico', 'cambo-actus', 'linhof-techno', 'alpa-12-max'])
              }
              className="px-3 py-1.5 text-xs font-medium bg-white text-[#111315] border border-[#DEE2E6] hover:border-[#111315] rounded-[3px] transition-colors whitespace-nowrap"
            >
              X2D 生态对决
            </button>
            <button
              type="button"
              onClick={() => setPeerIds([])}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#F1F3F5] text-[#525866] border border-[#DEE2E6] hover:text-[#111315] hover:border-[#111315] rounded-[3px] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>仅看当前</span>
            </button>
          </div>
        </div>

        {/* Peer Camera Selector Rail */}
        <div className="bg-white border border-[#DEE2E6] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <RadarIcon className="w-3.5 h-3.5 text-[#C8281E]" aria-hidden="true" />
              <span className="font-semibold text-[#111315]">
                点击任意机身叠加或移除对比（红线固定为当前选定机身，最多叠加 3 台对标机身）：
              </span>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#525866] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showAverage}
                onChange={(e) => setShowAverage(e.target.checked)}
                className="accent-[#111315]"
              />
              <span>显示 12 机全系均值虚线</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {groupedCameras.map((group) => (
              <div key={group.brand} className="space-y-1.5">
                <p className="text-[11px] font-semibold text-[#525866] uppercase tracking-wide">
                  {group.brand}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {group.cameras.map((cam) => {
                    const isPrimary = cam.id === selectedCameraId;
                    const peerIndex = effectivePeerIds.indexOf(cam.id);
                    const isPeer = peerIndex !== -1;
                    const palette = isPrimary
                      ? SERIES_PALETTE[0]
                      : isPeer
                      ? SERIES_PALETTE[peerIndex + 1]
                      : null;

                    return (
                      <button
                        key={cam.id}
                        type="button"
                        onClick={() => handleTogglePeer(cam.id)}
                        disabled={isPrimary}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-[2px] border transition-colors whitespace-nowrap ${
                          isPrimary
                            ? 'bg-[#C8281E]/10 text-[#C8281E] border-[#C8281E] font-semibold cursor-default'
                            : isPeer
                            ? 'bg-white text-[#111315] font-medium'
                            : 'bg-[#F8F9FA] text-[#525866] border-[#DEE2E6] hover:border-[#111315] hover:text-[#111315]'
                        }`}
                        style={
                          isPeer && palette
                            ? {
                                borderColor: palette.stroke,
                                backgroundColor: `${palette.stroke}10`,
                              }
                            : undefined
                        }
                      >
                        <span
                          className="inline-block w-2 h-2 shrink-0"
                          style={{
                            backgroundColor: palette ? palette.stroke : '#CBD5E1',
                          }}
                        />
                        <span>{cam.name.replace(`${cam.brand} `, '')}</span>
                        {isPrimary ? (
                          <span className="text-[10px]">当前</span>
                        ) : isPeer ? (
                          <X className="w-3 h-3 opacity-70" aria-hidden="true" />
                        ) : (
                          <Plus className="w-3 h-3 opacity-60" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main 12-Column Radar + Quantitative Breakdown Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 7 Cols: Recharts Interactive 4-Axis Radar */}
          <div className="lg:col-span-7 bg-white border border-[#DEE2E6] flex flex-col">
            <div className="px-4 py-2.5 border-b border-[#DEE2E6] bg-[#F1F3F5] flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums-mono text-[#525866]">
              <span>4-AXIS TECHNICAL RADAR · RECHARTS · 0–100 SCALE</span>
              <span>
                ACTIVE: {primaryProfile.cameraName.toUpperCase()} ({primaryProfile.overallScore} PT)
              </span>
            </div>

            <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between drafting-grid">
              <div className="w-full h-[370px] sm:h-[410px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="74%" data={radarData}>
                    <PolarGrid stroke="#CBD5E1" strokeDasharray="2 2" />
                    <PolarAngleAxis
                      dataKey="dimension"
                      tick={{
                        fill: '#111315',
                        fontSize: 13,
                        fontWeight: 600,
                        fontFamily: 'var(--font-sans)',
                      }}
                    />
                    <PolarRadiusAxis
                      angle={45}
                      domain={[0, 100]}
                      tickCount={5}
                      tick={{
                        fill: '#64748B',
                        fontSize: 10,
                        fontFamily: 'IBM Plex Mono, monospace',
                      }}
                      axisLine={false}
                    />

                    {showAverage && (
                      <Radar
                        name="12 机全系均值"
                        dataKey="average"
                        stroke="#64748B"
                        strokeWidth={1.4}
                        strokeDasharray="4 4"
                        fill="#64748B"
                        fillOpacity={0.06}
                        isAnimationActive={false}
                      />
                    )}

                    {/* Render comparison peers first, primary camera on top for clearest readability */}
                    {activeProfiles
                      .slice(1)
                      .reverse()
                      .map((profile) => {
                        const idx = activeProfiles.findIndex(
                          (p) => p.cameraId === profile.cameraId
                        );
                        const style = SERIES_PALETTE[idx] ?? SERIES_PALETTE[1];
                        return (
                          <Radar
                            key={profile.cameraId}
                            name={profile.cameraName}
                            dataKey={profile.cameraId}
                            stroke={style.stroke}
                            strokeWidth={2}
                            fill={style.fill}
                            fillOpacity={style.fillOpacity}
                            dot={{ r: 3.5, fill: style.stroke, strokeWidth: 0 }}
                            activeDot={{ r: 5, fill: style.stroke }}
                            isAnimationActive={false}
                          />
                        );
                      })}

                    <Radar
                      name={primaryProfile.cameraName}
                      dataKey={primaryProfile.cameraId}
                      stroke={SERIES_PALETTE[0].stroke}
                      strokeWidth={2.5}
                      fill={SERIES_PALETTE[0].fill}
                      fillOpacity={SERIES_PALETTE[0].fillOpacity}
                      dot={{ r: 4, fill: SERIES_PALETTE[0].stroke, stroke: '#FFFFFF', strokeWidth: 1.5 }}
                      activeDot={{ r: 6, fill: SERIES_PALETTE[0].stroke }}
                      isAnimationActive={false}
                    />

                    <Tooltip
                      content={
                        <CustomRadarTooltip
                          activeProfiles={activeProfiles}
                          primaryProfile={primaryProfile}
                          showAverage={showAverage}
                        />
                      }
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Clean Drafting Legend Footer */}
              <div className="pt-4 border-t border-[#DEE2E6] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  {activeProfiles.map((prof, idx) => {
                    const style = SERIES_PALETTE[idx] ?? SERIES_PALETTE[1];
                    return (
                      <div key={prof.cameraId} className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-block w-3 h-1.5"
                          style={{ backgroundColor: style.stroke }}
                        />
                        <span
                          className={
                            idx === 0
                              ? 'font-semibold text-[#111315]'
                              : 'text-[#525866]'
                          }
                        >
                          {prof.cameraName}
                        </span>
                        <span className="tabular-nums-mono text-[11px] text-[#525866]">
                          ({prof.overallScore})
                        </span>
                      </div>
                    );
                  })}
                  {showAverage && (
                    <div className="inline-flex items-center gap-1.5 text-[#525866]">
                      <span className="inline-block w-3 border-t-2 border-dashed border-[#64748B]" />
                      <span>12 机均值</span>
                    </div>
                  )}
                </div>
                <span className="text-[11px] text-[#525866]">悬停顶点查看各维度真实差值</span>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: 4-Dimension Score Breakdown & Direct Delta Table */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Active vs Peer Quick Score Header Cards */}
            <div className="grid grid-cols-2 gap-3">
              {activeProfiles.map((prof, idx) => {
                const style = SERIES_PALETTE[idx] ?? SERIES_PALETTE[1];
                const deltaOverall = prof.overallScore - primaryProfile.overallScore;
                return (
                  <div
                    key={prof.cameraId}
                    className="bg-white border border-[#DEE2E6] p-3.5 flex flex-col justify-between gap-2"
                    style={{ borderTopWidth: '3px', borderTopColor: style.stroke }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-[#525866]">
                          {idx === 0 ? '当前选定基准' : style.label}
                        </p>
                        <p className="text-xs font-bold text-[#111315] truncate mt-0.5">
                          {prof.cameraName}
                        </p>
                      </div>
                      <span className="tabular-nums-mono text-lg font-bold text-[#111315] shrink-0">
                        {prof.overallScore}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-[#DEE2E6]">
                      <span className="tabular-nums-mono text-[#525866]">
                        {prof.rawMetrics.weight}
                      </span>
                      {idx === 0 ? (
                        <span className="text-[#C8281E] font-medium">基准线</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectCamera(prof.cameraId)}
                          className="inline-flex items-center gap-0.5 font-medium text-[#1D4ED8] hover:underline"
                        >
                          <span>
                            {deltaOverall > 0
                              ? `+${deltaOverall}分`
                              : deltaOverall < 0
                              ? `${deltaOverall}分`
                              : '持平'}
                            · 切换
                          </span>
                          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 4-Dimension Detailed Comparison Bars */}
            <div className="bg-white border border-[#DEE2E6] divide-y divide-[#DEE2E6] flex-1">
              {DIMENSIONS.map((dim) => {
                const primaryVal = primaryProfile[dim.key];
                const avgVal = avgScores[dim.key];
                return (
                  <div key={dim.key} className="p-4 space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#111315]">{dim.label}</span>
                        <span className="text-[11px] text-[#525866] ml-2">{dim.subLabel}</span>
                      </div>
                      <span className="text-[11px] tabular-nums-mono text-[#525866]">
                        全系均值 {avgVal}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {activeProfiles.map((prof, idx) => {
                        const style = SERIES_PALETTE[idx] ?? SERIES_PALETTE[1];
                        const val = prof[dim.key];
                        const delta = val - primaryVal;

                        return (
                          <div key={prof.cameraId} className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="text-[#111315] font-medium truncate">
                                {prof.cameraName}
                                <span className="text-[#525866] font-normal ml-1.5 tabular-nums-mono">
                                  ({prof.rawMetrics[dim.rawKey]})
                                </span>
                              </span>
                              <span className="tabular-nums-mono shrink-0">
                                <strong className="text-[#111315]">{val}</strong>
                                {idx > 0 && (
                                  <span
                                    className={`ml-1.5 text-[10px] font-semibold ${
                                      delta > 0
                                        ? 'text-[#15803D]'
                                        : delta < 0
                                        ? 'text-[#C8281E]'
                                        : 'text-[#525866]'
                                    }`}
                                  >
                                    {delta > 0 ? `+${delta}` : delta}
                                  </span>
                                )}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-[#F1F3F5] overflow-hidden relative">
                              <div
                                className="h-full transition-all duration-200"
                                style={{
                                  width: `${val}%`,
                                  backgroundColor: style.stroke,
                                }}
                              />
                              {showAverage && (
                                <div
                                  className="absolute top-0 bottom-0 w-[1.5px] bg-[#111315]/50"
                                  style={{ left: `${avgVal}%` }}
                                  title={`12 机均值 ${avgVal}`}
                                />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
