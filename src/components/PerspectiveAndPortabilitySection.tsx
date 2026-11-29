import React, { useState } from 'react';
import { Columns2, SplitSquareHorizontal, BookmarkPlus, Layers, Check } from 'lucide-react';
import {
  CameraModel,
  DigitalBackend,
  GENERATED_IMAGES,
  LensBoardOption,
  LensSpec,
} from '../data/equipment';
import {
  ImageCircleResult,
  KitMetrics,
  PerspectiveResult,
} from '../utils/opticsEngine';

interface PerspectiveAndPortabilitySectionProps {
  camera: CameraModel;
  backend: DigitalBackend;
  lens: LensSpec;
  board: LensBoardOption;
  shiftY: number;
  distanceM: number;
  buildingHeightM: number;
  perspective: PerspectiveResult;
  coverage: ImageCircleResult;
  kitMetrics: KitMetrics;
  isCurrentSaved: boolean;
  onChangeShiftY: (y: number) => void;
  onChangeDistance: (d: number) => void;
  onChangeBuildingHeight: (h: number) => void;
  onSaveKit: () => void;
  onOpenComparison: () => void;
}

export const PerspectiveAndPortabilitySection: React.FC<
  PerspectiveAndPortabilitySectionProps
> = ({
  camera,
  backend,
  lens,
  board,
  shiftY,
  distanceM,
  buildingHeightM,
  perspective,
  coverage,
  kitMetrics,
  isCurrentSaved,
  onChangeShiftY,
  onChangeDistance,
  onChangeBuildingHeight,
  onSaveKit,
  onOpenComparison,
}) => {
  const [compareMode, setCompareMode] = useState<'split' | 'side-by-side'>('split');
  const [splitPos, setSplitPos] = useState(50);
  const [imgFailed, setImgFailed] = useState(false);

  // Visual tilt angle for the "unshifted tilted camera" preview (clamped visually for clarity)
  const visualTiltDeg = Math.min(24, Math.max(6, perspective.requiredTiltDegWithoutShift || 12));
  const riseShiftPct = Math.max(0, Math.min(24, (Math.max(0, shiftY) / 30) * 18));

  const renderFacadeLayer = (mode: 'tilted' | 'shifted') => {
    const isTilted = mode === 'tilted';
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#E9ECEF]">
        <div
          className="w-full h-full origin-bottom transition-transform duration-200"
          style={
            isTilted
              ? {
                  transform: `perspective(420px) rotateX(${visualTiltDeg}deg) scale(1.16) translateY(3%)`,
                }
              : {
                  transform: `scale(1.12) translateY(${riseShiftPct * 0.45}%)`,
                }
          }
        >
          {!imgFailed ? (
            <img
              src={GENERATED_IMAGES.archFacade}
              alt={
                isTilted
                  ? '常规仰拍建筑立面产生向上汇聚透视畸变示意'
                  : '技术相机水平机位垂直移轴保持建筑垂线严格平行示意'
              }
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <svg viewBox="0 0 360 440" className="w-full h-full bg-[#E9ECEF]">
              {[60, 110, 160, 210, 260, 300].map((x) => (
                <line key={x} x1={x} y1={20} x2={x} y2={420} stroke="#525866" strokeWidth="2" />
              ))}
              {[60, 120, 180, 240, 300, 360].map((y) => (
                <line key={y} x1={60} y1={y} x2={300} y2={y} stroke="#868E96" strokeWidth="1" />
              ))}
            </svg>
          )}
        </div>

        {/* Precision Blueprint Plumb Reference Lines (Strict 90° Verticals) */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <line
            x1="25"
            y1="0"
            x2="25"
            y2="100"
            stroke={isTilted ? '#C8281E' : '#1D4ED8'}
            strokeWidth="0.45"
            strokeDasharray="1.8 1.8"
            opacity="0.85"
          />
          <line
            x1="50"
            y1="0"
            x2="50"
            y2="100"
            stroke={isTilted ? '#C8281E' : '#1D4ED8'}
            strokeWidth="0.45"
            strokeDasharray="1.8 1.8"
            opacity="0.85"
          />
          <line
            x1="75"
            y1="0"
            x2="75"
            y2="100"
            stroke={isTilted ? '#C8281E' : '#1D4ED8'}
            strokeWidth="0.45"
            strokeDasharray="1.8 1.8"
            opacity="0.85"
          />
          {/* Post-crop dashed trapezoid indicator on tilted mode */}
          {isTilted && (
            <polygon
              points="11,6 89,6 96,95 4,95"
              fill="none"
              stroke="#C8281E"
              strokeWidth="0.6"
              strokeDasharray="2 1.5"
            />
          )}
        </svg>

        {/* Bottom High-Contrast Scrim Label */}
        <div
          className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-4 py-3 text-white flex items-end justify-between gap-2`}
        >
          <div>
            <p className="text-xs font-semibold">
              {isTilted ? '常规仰拍（机身倾斜）' : `技术相机水平移轴（Rise +${Math.max(0, shiftY).toFixed(1)}mm）`}
            </p>
            <p className="text-[11px] text-white/80 tabular-nums-mono mt-0.5">
              {isTilted
                ? `仰角 ${visualTiltDeg.toFixed(1)}° · 后期拉直损失约 ${perspective.keystoneCropLossPct}% 像素`
                : `机身水平 0.0° · 垂线严格平行 · 完整保留 100.0 MP`}
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Weight breakdown percentages
  const wTotal = kitMetrics.totalWeightGrams;
  const pctCam = (kitMetrics.breakdown.camera / wTotal) * 100;
  const pctBack = (kitMetrics.breakdown.backend / wTotal) * 100;
  const pctLens = (kitMetrics.breakdown.lens / wTotal) * 100;
  const pctBoard = (kitMetrics.breakdown.boardAndHardware / wTotal) * 100;

  // Mini 5-axis SVG Radar geometry for current kit
  const radarAxes = [
    { label: '便携负重', value: kitMetrics.radarScores.portability },
    { label: '有效竖移', value: kitMetrics.radarScores.usableRise },
    { label: '法兰距宽容', value: kitMetrics.radarScores.flangeHeadroom },
    { label: '焦面俯仰', value: kitMetrics.radarScores.planeControl },
    { label: '接板复用', value: kitMetrics.radarScores.boardReuse },
  ];
  const rCx = 135;
  const rCy = 122;
  const rMax = 74;
  const radarPoint = (axisIdx: number, valPct: number) => {
    const angle = (-90 + axisIdx * 72) * (Math.PI / 180);
    const r = (valPct / 100) * rMax;
    return {
      x: rCx + r * Math.cos(angle),
      y: rCy + r * Math.sin(angle),
    };
  };
  const radarPolyPoints = radarAxes
    .map((a, idx) => {
      const pt = radarPoint(idx, a.value);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <section id="perspective" className="bg-[#F8F9FA]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 md:py-14 space-y-8 md:space-y-14">
        {/* PART A: Architectural Perspective Correction Interactive Comparison */}
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DEE2E6]">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#525866]">
                06. 建筑立面透视校正模拟与外拍便携评估 · 实拍决策闭环
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]">
                常规仰拍畸变 vs 技术相机垂直移轴（Rise）对比
              </h2>
              <p className="text-sm text-[#525866] leading-relaxed">
                直观量化当前焦段（{lens.shortName} · 等效 {perspective.equiv35mm}mm）在不同拍摄距离与楼高下，使用水平机位上升移轴与普通仰拍后期拉直之间的构图及 1 亿像素保留差异。
              </p>
            </div>

            <div className="inline-flex p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px] shrink-0 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setCompareMode('split')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[2px] whitespace-nowrap ${
                  compareMode === 'split'
                    ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                    : 'text-[#525866] hover:text-[#111315] border border-transparent'
                }`}
              >
                <SplitSquareHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>分屏拉杆对比</span>
              </button>
              <button
                type="button"
                onClick={() => setCompareMode('side-by-side')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[2px] whitespace-nowrap ${
                  compareMode === 'side-by-side'
                    ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                    : 'text-[#525866] hover:text-[#111315] border border-transparent'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>并排双视口</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Perspective Viewport */}
            <div className="lg:col-span-7 border border-[#DEE2E6] bg-white">
              <div className="px-4 py-2.5 border-b border-[#DEE2E6] bg-[#F1F3F5] flex items-center justify-between text-[11px] tabular-nums-mono text-[#525866]">
                <span>VERTICAL PLUMB CALIBRATION · {lens.focalLengthMm} MM (EQ {perspective.equiv35mm} MM)</span>
                <span>DIST {distanceM} M · TARGET {buildingHeightM} M</span>
              </div>

              {compareMode === 'split' ? (
                <div className="p-4">
                  <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#DEE2E6] select-none">
                    {/* Base Layer: Shifted Level Verticals (Right Side) */}
                    <div className="absolute inset-0">{renderFacadeLayer('shifted')}</div>

                    {/* Top Clipped Layer: Tilted Unshifted Camera (Left Side) */}
                    <div
                      className="absolute inset-0"
                      style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                    >
                      {renderFacadeLayer('tilted')}
                    </div>

                    {/* Vertical Divider Bar */}
                    <div
                      className="absolute inset-y-0 w-0.5 bg-white shadow-sm pointer-events-none"
                      style={{ left: `${splitPos}%` }}
                    >
                      <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 bg-[#111315] text-white border border-white rounded-full flex items-center justify-center text-[10px] tabular-nums-mono">
                        ↔
                      </div>
                    </div>

                    {/* Accessible Full-Area Range Overlay */}
                    <input
                      type="range"
                      min={8}
                      max={92}
                      value={splitPos}
                      onChange={(e) => setSplitPos(Number(e.target.value))}
                      aria-label="左右拖动对比常规仰拍与垂直移轴透视效果"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#525866]">
                    <span>左侧（红虚线）：常规仰拍，建筑线条向上汇聚且需裁切边缘</span>
                    <span>右侧（蓝虚线）：技术相机垂直 Rise 移轴，保持 90° 垂线</span>
                  </div>
                </div>
              ) : (
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="aspect-[3/4] border border-[#DEE2E6] overflow-hidden">
                    {renderFacadeLayer('tilted')}
                  </div>
                  <div className="aspect-[3/4] border border-[#DEE2E6] overflow-hidden">
                    {renderFacadeLayer('shifted')}
                  </div>
                </div>
              )}
            </div>

            {/* Right Controls + Real-Time Geometry Metrics */}
            <div className="lg:col-span-5 space-y-5">
              {/* Sliders */}
              <div className="bg-white border border-[#DEE2E6] p-5 space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="persp-rise" className="font-semibold text-[#111315]">
                      同步垂直上升移轴（Rise · 联动 2D 模拟器）
                    </label>
                    <span className="tabular-nums-mono font-semibold text-[#1D4ED8]">
                      +{Math.max(0, shiftY).toFixed(1)} mm
                    </span>
                  </div>
                  <input
                    id="persp-rise"
                    type="range"
                    min={0}
                    max={camera.maxRiseMm}
                    step={0.5}
                    value={Math.max(0, Math.min(camera.maxRiseMm, shiftY))}
                    onChange={(e) => onChangeShiftY(Number(e.target.value))}
                    className="w-full precision-slider w-full"
                  />
                  <div className="flex justify-between text-[11px] tabular-nums-mono text-[#525866]">
                    <span>0 mm</span>
                    <span>光学安全上限 {coverage.maxOpticalRiseMm} mm</span>
                    <span>机身上限 +{camera.maxRiseMm} mm</span>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-[#DEE2E6]">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="persp-dist" className="font-semibold text-[#111315]">
                      机位至建筑立面距离
                    </label>
                    <span className="tabular-nums-mono font-semibold text-[#111315]">
                      {distanceM} m
                    </span>
                  </div>
                  <input
                    id="persp-dist"
                    type="range"
                    min={15}
                    max={120}
                    step={5}
                    value={distanceM}
                    onChange={(e) => onChangeDistance(Number(e.target.value))}
                    className="w-full precision-slider"
                  />
                </div>

                <div className="space-y-2 pt-4 border-t border-[#DEE2E6]">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="persp-height" className="font-semibold text-[#111315]">
                      目标拍摄建筑高度
                    </label>
                    <span className="tabular-nums-mono font-semibold text-[#111315]">
                      {buildingHeightM} m
                    </span>
                  </div>
                  <input
                    id="persp-height"
                    type="range"
                    min={20}
                    max={150}
                    step={5}
                    value={buildingHeightM}
                    onChange={(e) => onChangeBuildingHeight(Number(e.target.value))}
                    className="w-full precision-slider"
                  />
                </div>
              </div>

              {/* Quantitative Metrics Grid */}
              <div className="grid grid-cols-2 border border-[#DEE2E6] bg-white divide-y divide-x divide-[#DEE2E6]">
                <div className="p-4">
                  <p className="text-[11px] text-[#525866]">水平移轴覆盖楼高</p>
                  <p className="text-xl font-bold tabular-nums-mono text-[#111315] mt-1">
                    {perspective.capturedHeightAtLevelMmShiftM}
                    <span className="text-xs font-normal text-[#525866] ml-1">m</span>
                  </p>
                  <p className="text-[11px] text-[#525866] mt-1">
                    {perspective.capturedHeightAtLevelMmShiftM >= buildingHeightM
                      ? '✓ 已完整收入建筑顶部'
                      : `尚差 ${(buildingHeightM - perspective.capturedHeightAtLevelMmShiftM).toFixed(1)}m（可增加 Rise 或换更广焦段）`}
                  </p>
                </div>

                <div className="p-4">
                  <p className="text-[11px] text-[#525866]">水平 / 垂直视角</p>
                  <p className="text-xl font-bold tabular-nums-mono text-[#111315] mt-1">
                    {perspective.horizontalFovDeg}°
                    <span className="text-xs font-normal text-[#525866] mx-1">/</span>
                    {perspective.verticalFovDeg}°
                  </p>
                  <p className="text-[11px] text-[#525866] mt-1">
                    等效 35mm 全画幅 {perspective.equiv35mm} mm
                  </p>
                </div>

                <div className="p-4">
                  <p className="text-[11px] text-[#525866]">常规仰拍后期裁切后</p>
                  <p className="text-xl font-bold tabular-nums-mono text-[#C8281E] mt-1">
                    {perspective.retainedMegapixelsPostCrop}
                    <span className="text-xs font-normal text-[#525866] ml-1">MP</span>
                  </p>
                  <p className="text-[11px] text-[#525866] mt-1">
                    仰角 {perspective.requiredTiltDegWithoutShift}° · 损失约 {perspective.keystoneCropLossPct}% 像素
                  </p>
                </div>

                <div className="p-4">
                  <p className="text-[11px] text-[#525866]">技术相机 Rise 保留</p>
                  <p className="text-xl font-bold tabular-nums-mono text-[#15803D] mt-1">
                    100.0
                    <span className="text-xs font-normal text-[#525866] ml-1">MP</span>
                  </p>
                  <p className="text-[11px] text-[#525866] mt-1">
                    零插值拉伸 · 全画幅原始微反差
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PART B: Complete Kit Weight, Portability & 5-Axis Assessment */}
        <div className="pt-10 border-t border-[#DEE2E6]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Weight Breakdown & Field Ergonomics */}
            <div className="lg:col-span-7 bg-white border border-[#DEE2E6] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#525866]">
                      当前装机系统总负重与外拍便携度评估（含接板/延伸筒/后背接环）
                    </p>
                    <h3 className="text-xl font-bold text-[#111315] mt-1">
                      {camera.name} + {backend.shortName} + {lens.shortName}
                    </h3>
                    <p className="text-xs text-[#525866] mt-0.5">接板方案：{board.name}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] text-[#525866]">整机实战总重</p>
                    <p className="text-3xl font-bold tabular-nums-mono text-[#111315]">
                      {(wTotal / 1000).toFixed(2)}
                      <span className="text-xs font-normal text-[#525866] ml-1">kg</span>
                    </p>
                    <p className="text-xs font-medium text-[#1D4ED8] mt-0.5">
                      {kitMetrics.portabilityGrade} · {wTotal.toLocaleString()} g
                    </p>
                  </div>
                </div>

                {/* Stacked Proportional Weight Bar */}
                <div className="space-y-2 pt-2">
                  <div className="w-full h-3.5 flex overflow-hidden border border-[#DEE2E6]">
                    <div
                      style={{ width: `${pctCam}%` }}
                      className="bg-[#111315]"
                      title={`机身 ${kitMetrics.breakdown.camera}g`}
                    />
                    <div
                      style={{ width: `${pctBack}%` }}
                      className="bg-[#1D4ED8]"
                      title={`后端 ${kitMetrics.breakdown.backend}g`}
                    />
                    <div
                      style={{ width: `${pctLens}%` }}
                      className="bg-[#C8281E]"
                      title={`镜头 ${kitMetrics.breakdown.lens}g`}
                    />
                    <div
                      style={{ width: `${pctBoard}%` }}
                      className="bg-[#868E96]"
                      title={`接板与转接件 ${kitMetrics.breakdown.boardAndHardware}g`}
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
                    <div>
                      <span className="text-[#525866]">■ 机身主体</span>
                      <p className="tabular-nums-mono font-semibold text-[#111315] mt-0.5">
                        {kitMetrics.breakdown.camera} g
                        <span className="font-normal text-[#525866] ml-1">({pctCam.toFixed(0)}%)</span>
                      </p>
                    </div>
                    <div>
                      <span className="text-[#1D4ED8]">■ 哈苏后端</span>
                      <p className="tabular-nums-mono font-semibold text-[#111315] mt-0.5">
                        {kitMetrics.breakdown.backend} g
                        <span className="font-normal text-[#525866] ml-1">({pctBack.toFixed(0)}%)</span>
                      </p>
                    </div>
                    <div>
                      <span className="text-[#C8281E]">■ 光学镜头</span>
                      <p className="tabular-nums-mono font-semibold text-[#111315] mt-0.5">
                        {kitMetrics.breakdown.lens} g
                        <span className="font-normal text-[#525866] ml-1">({pctLens.toFixed(0)}%)</span>
                      </p>
                    </div>
                    <div>
                      <span className="text-[#525866]">■ 接板与接环</span>
                      <p className="tabular-nums-mono font-semibold text-[#111315] mt-0.5">
                        {kitMetrics.breakdown.boardAndHardware} g
                        <span className="font-normal text-[#525866] ml-1">({pctBoard.toFixed(0)}%)</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#DEE2E6] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#525866]">
                  横竖切换效率：<strong className="text-[#111315]">{camera.rotationMechanism}</strong>
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onSaveKit}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[3px] border transition-colors whitespace-nowrap ${
                      isCurrentSaved
                        ? 'bg-white text-[#15803D] border-[#15803D]'
                        : 'bg-[#111315] text-white border-[#111315] hover:bg-[#C8281E] hover:border-[#C8281E]'
                    }`}
                  >
                    {isCurrentSaved ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>已保存方案</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>存入方案对比</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenComparison}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white text-[#111315] border border-[#DEE2E6] hover:border-[#111315] rounded-[3px] whitespace-nowrap"
                  >
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>打开多方案雷达对比</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right 5-Axis Radar Profile of Current Kit */}
            <div className="lg:col-span-5 bg-white border border-[#DEE2E6] p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-[#111315]">
                  当前组合五维建筑工程画像
                </h4>
                <span className="text-[11px] tabular-nums-mono text-[#525866]">
                  5-AXIS INDEX (0–100)
                </span>
              </div>

              <div className="flex items-center justify-center my-2">
                <svg
                  viewBox="0 0 270 240"
                  className="w-full max-w-[270px] h-auto"
                  role="img"
                  aria-label="当前技术相机套装五维能力雷达图"
                >
                  {/* Concentric pentagon grid */}
                  {[25, 50, 75, 100].map((level) => (
                    <polygon
                      key={level}
                      points={radarAxes
                        .map((_, idx) => {
                          const p = radarPoint(idx, level);
                          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                        })
                        .join(' ')}
                      fill="none"
                      stroke="#DEE2E6"
                      strokeWidth="1"
                    />
                  ))}

                  {/* Axis Spokes & Vertex Labels */}
                  {radarAxes.map((axis, idx) => {
                    const outer = radarPoint(idx, 100);
                    const labelPos = radarPoint(idx, 126);
                    return (
                      <g key={axis.label}>
                        <line
                          x1={rCx}
                          y1={rCy}
                          x2={outer.x}
                          y2={outer.y}
                          stroke="#DEE2E6"
                          strokeWidth="1"
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize="10"
                          fontWeight="500"
                          fill="#111315"
                        >
                          {axis.label}
                        </text>
                        <text
                          x={labelPos.x}
                          y={labelPos.y + 12}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize="9.5"
                          fontFamily="IBM Plex Mono, monospace"
                          fill="#525866"
                        >
                          {axis.value}
                        </text>
                      </g>
                    );
                  })}

                  {/* Data Polygon */}
                  <polygon
                    points={radarPolyPoints}
                    fill="#1D4ED8"
                    fillOpacity={0.14}
                    stroke="#1D4ED8"
                    strokeWidth="2"
                  />
                  {radarAxes.map((axis, idx) => {
                    const pt = radarPoint(idx, axis.value);
                    return <circle key={idx} cx={pt.x} cy={pt.y} r={3} fill="#1D4ED8" />;
                  })}
                </svg>
              </div>

              <p className="text-[11px] text-[#525866] text-center">
                点击右上角「方案对比」可将多达 4 套不同机身与接板组合叠加至同一雷达图对照。
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
