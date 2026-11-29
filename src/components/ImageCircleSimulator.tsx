import React, { useRef, useState } from 'react';
import {
  RotateCw,
  Lock,
  Unlock,
  Crosshair,
  Minus,
  Plus,
  Compass,
  Maximize2,
  SlidersHorizontal,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { CameraModel, LENSES, LensSpec } from '../data/equipment';
import { ImageCircleResult } from '../utils/opticsEngine';

interface ImageCircleSimulatorProps {
  camera: CameraModel;
  lens: LensSpec;
  orientation: 'landscape' | 'portrait';
  shiftX: number;
  shiftY: number;
  lockToBodyLimits: boolean;
  customImageCircleMm: number | null;
  coverage: ImageCircleResult;
  onSelectLens: (id: string) => void;
  onChangeOrientation: (o: 'landscape' | 'portrait') => void;
  onChangeShift: (x: number, y: number) => void;
  onToggleLock: () => void;
  onChangeCustomImageCircle: (mm: number | null) => void;
}

const CUSTOM_IC_PRESETS = [
  { label: 'HC 645 · Ø67', mm: 67 },
  { label: 'HR 40/50 · Ø90', mm: 90 },
  { label: 'HR 90 SW · Ø125', mm: 125 },
  { label: '38 XL · Ø137', mm: 137 },
  { label: '120 ASPH · Ø150', mm: 150 },
];

export const ImageCircleSimulator: React.FC<ImageCircleSimulatorProps> = ({
  camera,
  lens,
  orientation,
  shiftX,
  shiftY,
  lockToBodyLimits,
  customImageCircleMm,
  coverage,
  onSelectLens,
  onChangeOrientation,
  onChangeShift,
  onToggleLock,
  onChangeCustomImageCircle,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  // Canvas coordinate system: 520x520 viewBox centered at (260, 260)
  // Auto-adjust scale slightly for giant Ø137-160mm image circles so labels stay inside viewport
  const size = 520;
  const cx = size / 2;
  const cy = size / 2;
  const pxPerMm = coverage.effectiveImageCircleMm > 140 ? 2.72 : 3.0;

  const maxFreeRange = 45;
  const minX = lockToBodyLimits ? -camera.maxShiftMm : -maxFreeRange;
  const maxX = lockToBodyLimits ? camera.maxShiftMm : maxFreeRange;
  const minY = lockToBodyLimits ? -camera.maxFallMm : -maxFreeRange;
  const maxY = lockToBodyLimits ? camera.maxRiseMm : maxFreeRange;

  const clampVal = (v: number, lo: number, hi: number) =>
    Math.round(Math.max(lo, Math.min(hi, v)) * 2) / 2;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const svgX = ((clientX - rect.left) / rect.width) * size;
    const svgY = ((clientY - rect.top) / rect.height) * size;
    const mmX = (svgX - cx) / pxPerMm;
    const mmY = (cy - svgY) / pxPerMm; // +Y is Rise (up)
    onChangeShift(clampVal(mmX, minX, maxX), clampVal(mmY, minY, maxY));
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setDragging(false);
    }
  };

  const sensorWpx = coverage.sensorW * pxPerMm;
  const sensorHpx = coverage.sensorH * pxPerMm;
  const sensorLeftPx = cx + coverage.effectiveShiftX * pxPerMm - sensorWpx / 2;
  const sensorTopPx = cy - coverage.effectiveShiftY * pxPerMm - sensorHpx / 2;

  // Camera mechanical envelope (outermost sensor boundary reachable via body rise/fall/shift)
  const mechLeftPx = cx - (camera.maxShiftMm + coverage.sensorW / 2) * pxPerMm;
  const mechTopPx = cy - (camera.maxRiseMm + coverage.sensorH / 2) * pxPerMm;
  const mechWidthPx = (camera.maxShiftMm * 2 + coverage.sensorW) * pxPerMm;
  const mechHeightPx = (camera.maxRiseMm + camera.maxFallMm + coverage.sensorH) * pxPerMm;

  const icRadiusPx = coverage.imageCircleRadiusMm * pxPerMm;
  const sweetRadiusPx = coverage.sweetSpotRadiusMm * pxPerMm;

  const sensorStroke =
    coverage.zone === 'vignette-clip'
      ? '#C8281E'
      : coverage.zone === 'lcc-edge'
      ? '#B45309'
      : '#1D4ED8';

  const cornerCoords = [
    { name: '左上', x: sensorLeftPx, y: sensorTopPx },
    { name: '右上', x: sensorLeftPx + sensorWpx, y: sensorTopPx },
    { name: '左下', x: sensorLeftPx, y: sensorTopPx + sensorHpx },
    { name: '右下', x: sensorLeftPx + sensorWpx, y: sensorTopPx + sensorHpx },
  ];

  return (
    <section id="simulator" className="border-b border-[#DEE2E6] bg-white">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 md:py-14">
        {/* Heading + Quick Lens Strip */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DEE2E6]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#525866]">
              04. 2D 光学像场模拟器与像场余量计算器 · 43.8×32.9mm 实时几何投影
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]">
              像场覆盖圈、四向余量与接片产能交互画布
            </h2>
            <p className="text-sm text-[#525866] leading-relaxed">
              直接在右侧毫米坐标图纸上拖拽传感器画幅，对比当前有效像场（Ø{coverage.effectiveImageCircleMm}mm）与 {camera.name} 机械行程边界，实时计算四向剩余移轴余量与双张接片有效像素。
            </p>
          </div>

          {/* 8-Lens Fast Switch Bar */}
          <div className="inline-flex flex-wrap p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px] self-start lg:self-auto">
            {LENSES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onSelectLens(l.id)}
                className={`px-2.5 py-1.5 text-xs tabular-nums-mono font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  l.id === lens.id
                    ? 'bg-[#111315] text-white'
                    : 'text-[#525866] hover:text-[#111315]'
                }`}
              >
                {l.focalLengthMm}mm
              </button>
            ))}
          </div>
        </div>

        {/* Main Workspace: Left Precision Control Rail + Right Coordinate Canvas */}
        <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Precision Controls */}
          <div className="lg:col-span-5 space-y-5">
            {/* Optical Telemetry Readout Box */}
            <div className="border border-[#DEE2E6] bg-[#F8F9FA] p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] text-[#525866]">当前光学覆盖状态</p>
                  <p
                    className={`text-sm font-bold mt-0.5 ${
                      coverage.zone === 'vignette-clip'
                        ? 'text-[#C8281E]'
                        : coverage.zone === 'lcc-edge'
                        ? 'text-[#B45309]'
                        : 'text-[#15803D]'
                    }`}
                  >
                    {coverage.zone === 'sweet-spot'
                      ? '✓ '
                      : coverage.zone === 'lcc-edge'
                      ? '▲ '
                      : '✕ '}
                    {coverage.zoneLabel}
                  </p>
                </div>
                <span className="tabular-nums-mono text-lg font-bold text-[#111315]">
                  {coverage.utilizationPct}
                  <span className="text-xs font-normal text-[#525866] ml-0.5">%</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#DEE2E6]">
                <div>
                  <p className="text-[11px] text-[#525866]">最远角半径 R_max</p>
                  <p className="text-base font-semibold tabular-nums-mono text-[#111315] mt-0.5">
                    {coverage.maxCornerRadiusMm}
                    <span className="text-[11px] font-normal text-[#525866] ml-1">mm</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#525866]">镜头像场半径</p>
                  <p className="text-base font-semibold tabular-nums-mono text-[#111315] mt-0.5">
                    {coverage.imageCircleRadiusMm}
                    <span className="text-[11px] font-normal text-[#525866] ml-1">mm</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#525866]">纯竖向光学上限</p>
                  <p className="text-base font-semibold tabular-nums-mono text-[#1D4ED8] mt-0.5">
                    ±{coverage.maxOpticalRiseMm}
                    <span className="text-[11px] font-normal text-[#525866] ml-1">mm</span>
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#525866] pt-3 border-t border-[#DEE2E6] leading-relaxed">
                <strong className="text-[#111315]">瓶颈分析：</strong>
                {coverage.bottleneckLabel}
              </p>
            </div>

            {/* Sliders & Fine Steppers */}
            <div className="border border-[#DEE2E6] bg-white p-5 space-y-5">
              {/* Vertical Rise / Fall */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="shift-y-slider" className="text-xs font-semibold text-[#111315]">
                    垂直移轴（Rise / Fall · Y 轴）
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onChangeShift(shiftX, clampVal(shiftY - 1, minY, maxY))}
                      aria-label="垂直移轴减 1mm"
                      className="p-1 border border-[#DEE2E6] hover:border-[#111315] rounded-[2px]"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="tabular-nums-mono text-sm font-semibold text-[#111315] w-16 text-center">
                      {coverage.effectiveShiftY > 0 ? '+' : ''}
                      {coverage.effectiveShiftY.toFixed(1)} mm
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeShift(shiftX, clampVal(shiftY + 1, minY, maxY))}
                      aria-label="垂直移轴加 1mm"
                      className="p-1 border border-[#DEE2E6] hover:border-[#111315] rounded-[2px]"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <input
                  id="shift-y-slider"
                  type="range"
                  min={minY}
                  max={maxY}
                  step={0.5}
                  value={coverage.effectiveShiftY}
                  onChange={(e) => onChangeShift(shiftX, Number(e.target.value))}
                  className="w-full precision-slider"
                />
                <div className="flex justify-between text-[11px] tabular-nums-mono text-[#525866]">
                  <span>Fall {minY} mm</span>
                  <span>0 mm</span>
                  <span>Rise +{maxY} mm</span>
                </div>
              </div>

              {/* Horizontal Shift */}
              <div className="space-y-2.5 pt-4 border-t border-[#DEE2E6]">
                <div className="flex items-center justify-between">
                  <label htmlFor="shift-x-slider" className="text-xs font-semibold text-[#111315]">
                    水平移轴（Left / Right Shift · X 轴）
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onChangeShift(clampVal(shiftX - 1, minX, maxX), shiftY)}
                      aria-label="水平移轴减 1mm"
                      className="p-1 border border-[#DEE2E6] hover:border-[#111315] rounded-[2px]"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="tabular-nums-mono text-sm font-semibold text-[#111315] w-16 text-center">
                      {coverage.effectiveShiftX > 0 ? '+' : ''}
                      {coverage.effectiveShiftX.toFixed(1)} mm
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeShift(clampVal(shiftX + 1, minX, maxX), shiftY)}
                      aria-label="水平移轴加 1mm"
                      className="p-1 border border-[#DEE2E6] hover:border-[#111315] rounded-[2px]"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <input
                  id="shift-x-slider"
                  type="range"
                  min={minX}
                  max={maxX}
                  step={0.5}
                  value={coverage.effectiveShiftX}
                  onChange={(e) => onChangeShift(Number(e.target.value), shiftY)}
                  className="w-full precision-slider"
                />
                <div className="flex justify-between text-[11px] tabular-nums-mono text-[#525866]">
                  <span>左 {minX} mm</span>
                  <span>0 mm</span>
                  <span>右 +{maxX} mm</span>
                </div>
              </div>

              {/* Action Controls Row */}
              <div className="pt-4 border-t border-[#DEE2E6] flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onChangeOrientation(orientation === 'landscape' ? 'portrait' : 'landscape')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#F8F9FA] text-[#111315] border border-[#DEE2E6] hover:border-[#111315] rounded-[3px] whitespace-nowrap"
                >
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {orientation === 'landscape' ? '横拍 43.8×32.9' : '竖拍 32.9×43.8'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onToggleLock}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-[3px] whitespace-nowrap transition-colors ${
                    lockToBodyLimits
                      ? 'bg-[#111315] text-white border-[#111315]'
                      : 'bg-white text-[#111315] border-[#DEE2E6] hover:border-[#111315]'
                  }`}
                >
                  {lockToBodyLimits ? (
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{lockToBodyLimits ? '已锁定机身行程' : '自由测试光学极限'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeShift(0, 0)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white text-[#525866] border border-[#DEE2E6] hover:text-[#111315] hover:border-[#111315] rounded-[3px] whitespace-nowrap"
                >
                  <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>归零居中</span>
                </button>
              </div>
            </div>

            {/* Body-Specific Movement Note (Pico / Techno decoupled rear shift callout) */}
            <div className="border border-[#DEE2E6] bg-[#F8F9FA] p-4 text-xs text-[#525866] leading-relaxed space-y-1.5">
              <div className="flex items-center justify-between text-[#111315] font-semibold">
                <span>{camera.name} · 机械导轨特性</span>
                <span className="tabular-nums-mono font-normal text-[#525866]">
                  +{camera.maxRiseMm} / -{camera.maxFallMm} / ±{camera.maxShiftMm} mm
                </span>
              </div>
              <p>{camera.movementBreakdown}</p>
              {camera.hasDecoupledRearShift && (
                <p className="text-[#1D4ED8] font-medium">
                  · 支持后组独立移轴：执行多张全景拼接时镜头光轴节点保持静止，建筑前景零视差。
                </p>
              )}
              {lens.altImageCircleNote && (
                <p className="text-[#111315]">
                  · 镜头版本说明：{lens.altImageCircleNote}
                </p>
              )}
            </div>
          </div>

          {/* Right Interactive Swiss Coordinate SVG Viewport */}
          <div className="lg:col-span-7 border border-[#DEE2E6] bg-white">
            <div className="px-4 py-2.5 border-b border-[#DEE2E6] bg-[#F1F3F5] flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums-mono text-[#525866]">
              <span>
                IMAGE CIRCLE Ø{coverage.effectiveImageCircleMm} MM
                {customImageCircleMm !== null ? ' (CUSTOM)' : ''} · {lens.shortName.toUpperCase()}
              </span>
              <span>
                DRAG SENSOR FRAME · ΔX {coverage.effectiveShiftX >= 0 ? '+' : ''}
                {coverage.effectiveShiftX.toFixed(1)} / ΔY {coverage.effectiveShiftY >= 0 ? '+' : ''}
                {coverage.effectiveShiftY.toFixed(1)} MM
              </span>
            </div>

            <div className="p-4 sm:p-6 drafting-grid flex flex-col items-center">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${size} ${size}`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="w-full max-w-[520px] h-auto select-none touch-none cursor-crosshair"
                role="application"
                aria-label="可拖拽的 2D 镜头像场与传感器移轴模拟画布"
              >
                {/* Coordinate Crosshair Axes */}
                <line x1={18} y1={cy} x2={size - 18} y2={cy} stroke="#CBD5E1" strokeWidth="1" />
                <line x1={cx} y1={18} x2={cx} y2={size - 18} stroke="#CBD5E1" strokeWidth="1" />

                {/* Tick Marks along Axes every 15mm */}
                {[-60, -45, -30, -15, 15, 30, 45, 60].map((mm) => (
                  <g key={mm}>
                    <line
                      x1={cx + mm * pxPerMm}
                      y1={cy - 4}
                      x2={cx + mm * pxPerMm}
                      y2={cy + 4}
                      stroke="#94A3B8"
                      strokeWidth="1"
                    />
                    <line
                      x1={cx - 4}
                      y1={cy - mm * pxPerMm}
                      x2={cx + 4}
                      y2={cy - mm * pxPerMm}
                      stroke="#94A3B8"
                      strokeWidth="1"
                    />
                    {mm % 30 === 0 && (
                      <>
                        <text
                          x={cx + mm * pxPerMm}
                          y={cy + 16}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontFamily="IBM Plex Mono, monospace"
                          fill="#64748B"
                        >
                          {mm > 0 ? `+${mm}` : mm}
                        </text>
                        <text
                          x={cx + 12}
                          y={cy - mm * pxPerMm + 3}
                          fontSize="9.5"
                          fontFamily="IBM Plex Mono, monospace"
                          fill="#64748B"
                        >
                          {mm > 0 ? `+${mm}` : mm}
                        </text>
                      </>
                    )}
                  </g>
                ))}

                {/* 1. Lens Optical Image Circle (Outer Solid Ring) */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={icRadiusPx}
                  fill="#1D4ED8"
                  fillOpacity={0.035}
                  stroke="#111315"
                  strokeWidth="1.75"
                />

                {/* 2. Lens 92% Sweet-Spot / LCC Threshold Circle */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={sweetRadiusPx}
                  fill="none"
                  stroke="#15803D"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

                {/* 3. Camera Body Mechanical Reach Envelope */}
                <rect
                  x={mechLeftPx}
                  y={mechTopPx}
                  width={mechWidthPx}
                  height={mechHeightPx}
                  fill="none"
                  stroke="#525866"
                  strokeWidth="1.1"
                  strokeDasharray="2 3"
                />

                {/* Circle Annotation Labels */}
                <text
                  x={cx}
                  y={cy - icRadiusPx - 8}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, Noto Serif SC, Source Han Serif SC, serif"
                  fill="#111315"
                >
                  Ø{coverage.effectiveImageCircleMm}mm {customImageCircleMm !== null ? '自定义测算像场' : '镜头像场极限'}
                </text>
                <text
                  x={cx}
                  y={cy + sweetRadiusPx - 6}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, Noto Serif SC, Source Han Serif SC, serif"
                  fill="#15803D"
                >
                  92% 锐度甜蜜区 Ø{(coverage.sweetSpotRadiusMm * 2).toFixed(1)}mm
                </text>

                {/* Radial Vector from Optical Axis to Sensor Center */}
                {(coverage.effectiveShiftX !== 0 || coverage.effectiveShiftY !== 0) && (
                  <line
                    x1={cx}
                    y1={cy}
                    x2={cx + coverage.effectiveShiftX * pxPerMm}
                    y2={cy - coverage.effectiveShiftY * pxPerMm}
                    stroke={sensorStroke}
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                )}

                {/* 4. Draggable 43.8 x 32.9 mm Sensor Frame */}
                <g>
                  <rect
                    x={sensorLeftPx}
                    y={sensorTopPx}
                    width={sensorWpx}
                    height={sensorHpx}
                    fill={sensorStroke}
                    fillOpacity={0.13}
                    stroke={sensorStroke}
                    strokeWidth="2"
                  />
                  {/* Sensor Rule-of-Thirds Fine Architectural Grid */}
                  <line
                    x1={sensorLeftPx + sensorWpx / 3}
                    y1={sensorTopPx}
                    x2={sensorLeftPx + sensorWpx / 3}
                    y2={sensorTopPx + sensorHpx}
                    stroke={sensorStroke}
                    strokeWidth="0.6"
                    opacity={0.4}
                  />
                  <line
                    x1={sensorLeftPx + (sensorWpx * 2) / 3}
                    y1={sensorTopPx}
                    x2={sensorLeftPx + (sensorWpx * 2) / 3}
                    y2={sensorTopPx + sensorHpx}
                    stroke={sensorStroke}
                    strokeWidth="0.6"
                    opacity={0.4}
                  />
                  <line
                    x1={sensorLeftPx}
                    y1={sensorTopPx + sensorHpx / 3}
                    x2={sensorLeftPx + sensorWpx}
                    y2={sensorTopPx + sensorHpx / 3}
                    stroke={sensorStroke}
                    strokeWidth="0.6"
                    opacity={0.4}
                  />
                  <line
                    x1={sensorLeftPx}
                    y1={sensorTopPx + (sensorHpx * 2) / 3}
                    x2={sensorLeftPx + sensorWpx}
                    y2={sensorTopPx + (sensorHpx * 2) / 3}
                    stroke={sensorStroke}
                    strokeWidth="0.6"
                    opacity={0.4}
                  />

                  {/* Center Cross & Label inside Sensor */}
                  <circle
                    cx={cx + coverage.effectiveShiftX * pxPerMm}
                    cy={cy - coverage.effectiveShiftY * pxPerMm}
                    r={3.5}
                    fill={sensorStroke}
                  />
                  <text
                    x={cx + coverage.effectiveShiftX * pxPerMm}
                    y={cy - coverage.effectiveShiftY * pxPerMm - 9}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                    fill={sensorStroke}
                  >
                    {coverage.sensorW}×{coverage.sensorH}mm
                  </text>

                  {/* Highlight Clipped Corners if Outside Image Circle */}
                  {cornerCoords.map((corner) => {
                    const isClipped = coverage.clippedCorners.includes(corner.name);
                    if (!isClipped) return null;
                    return (
                      <g key={corner.name}>
                        <circle
                          cx={corner.x}
                          cy={corner.y}
                          r={6}
                          fill="#C8281E"
                          fillOpacity={0.25}
                          stroke="#C8281E"
                          strokeWidth="1.5"
                        />
                      </g>
                    );
                  })}
                </g>

                {/* Optical Axis Origin Dot */}
                <circle cx={cx} cy={cy} r={2.5} fill="#111315" />
              </svg>

              {/* Compact Legend */}
              <div className="w-full mt-4 pt-3 border-t border-[#DEE2E6] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#525866]">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                  <span>
                    <strong className="text-[#111315]">黑实圆</strong>：当前像场极限 Ø{coverage.effectiveImageCircleMm}mm
                  </span>
                  <span>
                    <strong className="text-[#15803D]">绿虚圆</strong>：92% 锐度甜蜜区
                  </span>
                  <span>
                    <strong className="text-[#525866]">灰点框</strong>：{camera.name} 机械行程边界
                  </span>
                </div>
                <span className="tabular-nums-mono text-[#111315]">直接拖拽画幅框测试移轴</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Image Circle Margin & 2-Shot Flat-Stitch Calculator Panel */}
        <div className="mt-8 border border-[#DEE2E6] bg-[#F8F9FA]">
          <div className="px-5 py-3.5 border-b border-[#DEE2E6] bg-[#F1F3F5] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#111315]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[#111315]">
                像场余量计算器与双张接片产能评估
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const safeRise = Math.floor(Math.min(maxY, coverage.maxOpticalRiseMm) * 2) / 2;
                  onChangeShift(0, Math.max(0, safeRise));
                }}
                className="px-2.5 py-1 text-xs font-medium bg-white text-[#111315] border border-[#DEE2E6] hover:border-[#111315] rounded-[2px] transition-colors whitespace-nowrap"
              >
                推至安全上升上限 (+{(Math.floor(Math.min(maxY, coverage.maxOpticalRiseMm) * 2) / 2).toFixed(1)}mm)
              </button>
              <button
                type="button"
                onClick={() => {
                  const stitchX = Math.floor(Math.min(maxX, coverage.stitch2ShotHorizontal.shiftEachSideMm) * 2) / 2;
                  onChangeShift(Math.max(0, stitchX), 0);
                }}
                className="px-2.5 py-1 text-xs font-medium bg-white text-[#1D4ED8] border border-[#1D4ED8]/40 hover:border-[#1D4ED8] rounded-[2px] transition-colors whitespace-nowrap"
              >
                推至横向接片极位 (+{(Math.floor(Math.min(maxX, coverage.stitch2ShotHorizontal.shiftEachSideMm) * 2) / 2).toFixed(1)}mm)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#DEE2E6]">
            {/* Column 1: Radial & 4-Direction Remaining Headroom */}
            <div className="lg:col-span-5 p-5 bg-white space-y-4">
              <div className="grid grid-cols-2 gap-3 pb-3.5 border-b border-[#DEE2E6]">
                <div className="p-3 border border-[#DEE2E6] bg-[#F8F9FA]">
                  <p className="text-[11px] text-[#525866]">当前径向像场安全余量</p>
                  <p
                    className={`text-xl font-bold tabular-nums-mono mt-0.5 ${
                      coverage.radialMarginMm < 0
                        ? 'text-[#C8281E]'
                        : coverage.radialMarginMm < 3
                        ? 'text-[#B45309]'
                        : 'text-[#15803D]'
                    }`}
                  >
                    {coverage.radialMarginMm >= 0 ? '+' : ''}
                    {coverage.radialMarginMm.toFixed(1)}
                    <span className="text-xs font-normal text-[#525866] ml-1">mm</span>
                  </p>
                  <p className="text-[11px] text-[#525866] mt-0.5">
                    {coverage.radialMarginMm >= 0 ? '距离硬暗角外圈的径向安全缓冲' : '传感器边角已超出硬暗角边缘'}
                  </p>
                </div>
                <div className="p-3 border border-[#DEE2E6] bg-[#F8F9FA]">
                  <p className="text-[11px] text-[#525866]">92% 锐度甜蜜区余量</p>
                  <p
                    className={`text-xl font-bold tabular-nums-mono mt-0.5 ${
                      coverage.sweetSpotMarginMm < 0 ? 'text-[#B45309]' : 'text-[#111315]'
                    }`}
                  >
                    {coverage.sweetSpotMarginMm >= 0 ? '+' : ''}
                    {coverage.sweetSpotMarginMm.toFixed(1)}
                    <span className="text-xs font-normal text-[#525866] ml-1">mm</span>
                  </p>
                  <p className="text-[11px] text-[#525866] mt-0.5">
                    {coverage.sweetSpotMarginMm >= 0 ? '仍处于高解析低色偏区' : '已进入边缘区，建议拍 LCC'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111315]">当前位置四向剩余可移轴余量</span>
                  <span className="text-[11px] text-[#525866]">
                    {lockToBodyLimits ? '取光学与机身导轨较小值' : '当前为纯光学余量'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    {
                      label: '向上剩余 Rise',
                      icon: ArrowUp,
                      usable: coverage.remainingUpMm,
                      opt: coverage.opticalRemainingUpMm,
                      mech: coverage.mechRemainingUpMm,
                    },
                    {
                      label: '向下剩余 Fall',
                      icon: ArrowDown,
                      usable: coverage.remainingDownMm,
                      opt: coverage.opticalRemainingDownMm,
                      mech: coverage.mechRemainingDownMm,
                    },
                    {
                      label: '向左剩余 Left',
                      icon: ArrowLeft,
                      usable: coverage.remainingLeftMm,
                      opt: coverage.opticalRemainingLeftMm,
                      mech: coverage.mechRemainingLeftMm,
                    },
                    {
                      label: '向右剩余 Right',
                      icon: ArrowRight,
                      usable: coverage.remainingRightMm,
                      opt: coverage.opticalRemainingRightMm,
                      mech: coverage.mechRemainingRightMm,
                    },
                  ].map((dir) => {
                    const Icon = dir.icon;
                    return (
                      <div
                        key={dir.label}
                        className="p-2.5 border border-[#DEE2E6] bg-[#F8F9FA] flex flex-col justify-between gap-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#525866]">
                            <Icon className="w-3 h-3 text-[#111315]" aria-hidden="true" />
                            {dir.label}
                          </span>
                          <span
                            className={`tabular-nums-mono text-sm font-bold ${
                              dir.usable <= 0.5 ? 'text-[#C8281E]' : 'text-[#111315]'
                            }`}
                          >
                            +{dir.usable.toFixed(1)}mm
                          </span>
                        </div>
                        <p className="text-[10px] tabular-nums-mono text-[#525866]">
                          光学 +{dir.opt.toFixed(1)} · 导轨 +{dir.mech.toFixed(1)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Column 2: Custom Image Circle Quick Tester */}
            <div className="lg:col-span-3 p-5 bg-[#F8F9FA] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315]">
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  自定义像场直径测算
                </span>
                {customImageCircleMm !== null && (
                  <button
                    type="button"
                    onClick={() => onChangeCustomImageCircle(null)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#C8281E] hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    恢复默认
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="custom-ic-slider" className="text-[11px] text-[#525866]">
                    测试像场直径 Ø (mm)
                  </label>
                  <span className="tabular-nums-mono text-base font-bold text-[#111315]">
                    Ø{coverage.effectiveImageCircleMm.toFixed(1)} mm
                  </span>
                </div>
                <input
                  id="custom-ic-slider"
                  type="range"
                  min={60}
                  max={160}
                  step={1}
                  value={Math.round(coverage.effectiveImageCircleMm)}
                  onChange={(e) => onChangeCustomImageCircle(Number(e.target.value))}
                  className="w-full precision-slider"
                />
                <div className="flex justify-between text-[10px] tabular-nums-mono text-[#525866]">
                  <span>Ø60mm</span>
                  <span>当前镜 Ø{lens.imageCircleMm}mm</span>
                  <span>Ø160mm</span>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#DEE2E6]">
                <p className="text-[11px] text-[#525866]">常见参考像场一键代入：</p>
                <div className="flex flex-wrap gap-1.5">
                  {CUSTOM_IC_PRESETS.map((p) => {
                    const isActive = Math.abs(coverage.effectiveImageCircleMm - p.mm) < 0.2;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => onChangeCustomImageCircle(p.mm)}
                        className={`px-2 py-1 text-[11px] tabular-nums-mono border rounded-[2px] transition-colors ${
                          isActive
                            ? 'bg-[#111315] text-white border-[#111315]'
                            : 'bg-white text-[#525866] border-[#DEE2E6] hover:border-[#111315] hover:text-[#111315]'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Column 3: 2-Shot Flat-Stitch Megapixel & Aspect Ratio Headroom */}
            <div className="lg:col-span-4 p-5 bg-white space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315]">
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  2 张平移接片（Flat-Stitch）产能
                </span>
                <span className="text-[11px] tabular-nums-mono text-[#525866]">
                  基于 100MP 43.8×32.9mm
                </span>
              </div>

              {/* Horizontal 2-shot card */}
              <div className="p-3 border border-[#DEE2E6] bg-[#F8F9FA] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#111315]">
                    横向 2 张接片（左移 + 右移）
                  </span>
                  <span className="tabular-nums-mono text-sm font-bold text-[#1D4ED8]">
                    ~{coverage.stitch2ShotHorizontal.effectiveMegapixels} MP
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums-mono text-[#525866]">
                  <span>
                    单侧 ±{coverage.stitch2ShotHorizontal.shiftEachSideMm}mm → 合成 {coverage.stitch2ShotHorizontal.totalWidthMm}×{coverage.sensorH}mm
                  </span>
                  <span className="font-semibold text-[#111315]">
                    比例 {coverage.stitch2ShotHorizontal.aspectRatioLabel}
                  </span>
                </div>
                <p className="text-[11px] text-[#525866]">
                  瓶颈来源：
                  <strong className="text-[#111315]">
                    {coverage.stitch2ShotHorizontal.limitedBy === 'optical'
                      ? '镜头像场半径极限'
                      : `${camera.name} 横向导轨行程 (±${camera.maxShiftMm}mm)`}
                  </strong>
                </p>
              </div>

              {/* Vertical 2-shot card */}
              <div className="p-3 border border-[#DEE2E6] bg-[#F8F9FA] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#111315]">
                    纵向 2 张接片（上升 + 下降）
                  </span>
                  <span className="tabular-nums-mono text-sm font-bold text-[#15803D]">
                    ~{coverage.stitch2ShotVertical.effectiveMegapixels} MP
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums-mono text-[#525866]">
                  <span>
                    上 +{coverage.stitch2ShotVertical.shiftUpMm} / 下 -{coverage.stitch2ShotVertical.shiftDownMm}mm → {coverage.sensorW}×{coverage.stitch2ShotVertical.totalHeightMm}mm
                  </span>
                  <span className="font-semibold text-[#111315]">
                    比例 {coverage.stitch2ShotVertical.aspectRatioLabel}
                  </span>
                </div>
                <p className="text-[11px] text-[#525866]">
                  瓶颈来源：
                  <strong className="text-[#111315]">
                    {coverage.stitch2ShotVertical.limitedBy === 'optical'
                      ? '镜头像场半径极限'
                      : `${camera.name} 升降导轨行程 (+${camera.maxRiseMm}/-${camera.maxFallMm}mm)`}
                  </strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
