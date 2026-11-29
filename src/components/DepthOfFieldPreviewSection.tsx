import React, { useState } from 'react';
import { Aperture, Focus, Sparkles, Compass, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { CameraModel, GENERATED_IMAGES, LensSpec } from '../data/equipment';
import { DepthOfFieldResult } from '../utils/opticsEngine';

interface DepthOfFieldPreviewSectionProps {
  camera: CameraModel;
  lens: LensSpec;
  aperture: number;
  focusDistanceM: number;
  cocMode: 'standard' | 'pixel-100mp';
  tiltDeg: number;
  cameraHeightM: number;
  dof: DepthOfFieldResult;
  onChangeAperture: (n: number) => void;
  onChangeFocusDistance: (m: number) => void;
  onChangeCocMode: (mode: 'standard' | 'pixel-100mp') => void;
  onChangeTiltDeg: (deg: number) => void;
  onChangeCameraHeight: (h: number) => void;
}

const APERTURE_STOPS = [3.5, 4, 4.5, 5.6, 8, 11, 16, 22];

function parseMaxAperture(maxApertureLabel: string): number {
  const num = parseFloat(maxApertureLabel.replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) ? num : 5.6;
}

export const DepthOfFieldPreviewSection: React.FC<DepthOfFieldPreviewSectionProps> = ({
  camera,
  lens,
  aperture,
  focusDistanceM,
  cocMode,
  tiltDeg,
  cameraHeightM,
  dof,
  onChangeAperture,
  onChangeFocusDistance,
  onChangeCocMode,
  onChangeTiltDeg,
  onChangeCameraHeight,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const minLensAperture = parseMaxAperture(lens.maxAperture);
  const fgPlane = dof.samplePlanes[0];
  const mgPlane = dof.samplePlanes[1];
  const bgPlane = dof.samplePlanes[2];

  // SVG Side-Elevation Optical Diagram Coordinates (viewBox 560 x 264)
  // Unified vertical scale (11.2 px/m) so camera, hinge point, PoF ray, sharp wedge,
  // foreground stone (0.25m), colonnade (2.2m), and 16m tower are 100% geometrically consistent.
  const svgW = 560;
  const svgH = 264;
  const groundY = 216;
  const camX = 62;
  const maxDistM = 60;
  const yScale = 11.2;
  const distToX = (dM: number) =>
    camX + (Math.min(maxDistM, Math.max(0, dM)) / maxDistM) * (svgW - camX - 24);
  const heightToY = (hM: number) => groundY - hM * yScale;
  const camY = heightToY(cameraHeightM);

  // Near/Far parallel DoF slab when tilt == 0
  const nearX = distToX(dof.nearLimitM);
  const focusX = distToX(Math.min(maxDistM, focusDistanceM));
  const farX = dof.farLimitM !== null ? distToX(Math.min(maxDistM, dof.farLimitM)) : svgW - 22;

  // Scheimpflug wedge polygon in exact world coordinates mapped through heightToY
  const yHingeWorldM = dof.hingeDistanceM !== null ? cameraHeightM - dof.hingeDistanceM : 0;
  const hingeY = heightToY(yHingeWorldM);
  const pofEndX = distToX(maxDistM);
  const pofTan =
    dof.hingeDistanceM !== null ? dof.hingeDistanceM / Math.max(0.1, focusDistanceM) : 0;
  const pofEndY = heightToY(yHingeWorldM + maxDistM * pofTan);
  const upperEndY = heightToY(yHingeWorldM + maxDistM * (pofTan + dof.wedgeDeltaTan));
  const lowerEndY = heightToY(yHingeWorldM + maxDistM * (pofTan - dof.wedgeDeltaTan));

  return (
    <section id="dof-preview" className="border-b border-[#DEE2E6] bg-white">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 md:py-14 space-y-6 md:space-y-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DEE2E6]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#525866]">
              05. 光学景深预览与沙姆俯仰（Scheimpflug Tilt）模拟器 · 100MP 3.76µm 衍射校验
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]">
              实时景深虚化预览与沙姆焦平面楔形区计算
            </h2>
            <p className="text-sm text-[#525866] leading-relaxed">
              针对哈苏 43.8×32.9mm 1 亿像素传感器精确计算超焦距、前景/远景弥散圆虚化与 3.76µm 像素衍射临界点，并直观演示技术相机前组微调俯仰（Tilt）如何以 <span className="tabular-nums-mono font-medium text-[#111315]">f/8–f/11</span> 兼顾前景地面与远景建筑清晰。
            </p>
          </div>

          {/* CoC Precision Switcher */}
          <div className="inline-flex p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px] shrink-0 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => onChangeCocMode('standard')}
              className={`px-3.5 py-2 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                cocMode === 'standard'
                  ? 'bg-white text-[#111315] border border-[#DEE2E6]'
                  : 'text-[#525866] hover:text-[#111315] border border-transparent'
              }`}
            >
              标准弥散圆 (CoC 0.030mm)
            </button>
            <button
              type="button"
              onClick={() => onChangeCocMode('pixel-100mp')}
              className={`px-3.5 py-2 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                cocMode === 'pixel-100mp'
                  ? 'bg-[#111315] text-white border border-[#111315]'
                  : 'text-[#525866] hover:text-[#111315] border border-transparent'
              }`}
            >
              100MP 像素级严苛 (CoC 0.015mm)
            </button>
          </div>
        </div>

        {/* Main 12-Col Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 5 Cols: Aperture, Focus Distance, Scheimpflug Tilt Controls & Telemetry */}
          <div className="lg:col-span-5 space-y-5">
            {/* Optical DoF KPI Readout Box */}
            <div className="border border-[#DEE2E6] bg-[#F8F9FA] p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] text-[#525866]">当前光学配置</p>
                  <p className="text-sm font-bold text-[#111315] mt-0.5">
                    {lens.shortName} · f/{aperture} · 对焦 {focusDistanceM.toFixed(1)}m
                    {tiltDeg > 0 ? ` · Tilt ${tiltDeg.toFixed(2)}°` : ''}
                  </p>
                </div>
                <span className="tabular-nums-mono text-xs font-semibold px-2 py-1 bg-white border border-[#DEE2E6] text-[#1D4ED8] rounded-[2px] whitespace-nowrap">
                  CoC {dof.cocMm}mm
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#DEE2E6]">
                <div>
                  <p className="text-[11px] text-[#525866]">清晰近界</p>
                  <p className="text-base font-bold tabular-nums-mono text-[#111315] mt-0.5">
                    {dof.nearLimitM}
                    <span className="text-[11px] font-normal text-[#525866] ml-1">m</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#525866]">清晰远界</p>
                  <p className="text-base font-bold tabular-nums-mono text-[#15803D] mt-0.5">
                    {dof.farLimitM !== null ? (
                      <>
                        {dof.farLimitM}
                        <span className="text-[11px] font-normal text-[#525866] ml-1">m</span>
                      </>
                    ) : (
                      '∞ 无穷远'
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#525866]">超焦距 H</p>
                  <p className="text-base font-bold tabular-nums-mono text-[#1D4ED8] mt-0.5">
                    {dof.hyperfocalM}
                    <span className="text-[11px] font-normal text-[#525866] ml-1">m</span>
                  </p>
                </div>
              </div>

              {/* 100MP Diffraction Guard Strip */}
              <div
                className={`p-3 border text-xs flex items-start gap-2 rounded-[2px] ${
                  dof.diffractionStatus === 'optimal'
                    ? 'bg-[#15803D]/[0.05] border-[#15803D]/30 text-[#15803D]'
                    : dof.diffractionStatus === 'mild'
                    ? 'bg-[#B45309]/[0.06] border-[#B45309]/30 text-[#B45309]'
                    : 'bg-[#C8281E]/[0.06] border-[#C8281E]/35 text-[#B91C1C]'
                }`}
              >
                {dof.diffractionStatus === 'optimal' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span className="leading-snug">{dof.diffractionLabel}</span>
              </div>
            </div>

            {/* Interactive Controls Panel */}
            <div className="border border-[#DEE2E6] bg-white p-5 space-y-5">
              {/* Aperture Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111315] inline-flex items-center gap-1.5">
                    <Aperture className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                    光圈值（F-Stop · 镜头最大 {lens.maxAperture}）
                  </span>
                  <span className="tabular-nums-mono font-bold text-[#111315]">f/{aperture}</span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {APERTURE_STOPS.map((stop) => {
                    const disabled = stop < minLensAperture - 0.05;
                    const active = Math.abs(aperture - stop) < 0.05;
                    return (
                      <button
                        key={stop}
                        type="button"
                        disabled={disabled}
                        onClick={() => onChangeAperture(stop)}
                        className={`py-1.5 text-xs tabular-nums-mono font-semibold border rounded-[2px] transition-colors ${
                          disabled
                            ? 'bg-[#F8F9FA] text-[#ADB5BD] border-[#E9ECEF] cursor-not-allowed line-through'
                            : active
                            ? 'bg-[#111315] text-white border-[#111315]'
                            : 'bg-white text-[#111315] border-[#DEE2E6] hover:border-[#111315]'
                        }`}
                      >
                        {stop}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Focus Distance Slider + Presets */}
              <div className="space-y-2.5 pt-4 border-t border-[#DEE2E6]">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="dof-focus-slider" className="font-semibold text-[#111315] inline-flex items-center gap-1.5">
                    <Focus className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                    合焦距离（Focus Distance）
                  </label>
                  <span className="tabular-nums-mono font-bold text-[#111315]">
                    {focusDistanceM.toFixed(1)} m
                  </span>
                </div>
                <input
                  id="dof-focus-slider"
                  type="range"
                  min={1.5}
                  max={60}
                  step={0.5}
                  value={focusDistanceM}
                  onChange={(e) => onChangeFocusDistance(Number(e.target.value))}
                  className="w-full precision-slider"
                />
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {[
                    { label: '前景 2.5m', val: 2.5 },
                    { label: '中景 12m', val: 12 },
                    { label: '远景 45m', val: 45 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => onChangeFocusDistance(p.val)}
                      className="px-2.5 py-1 text-[11px] bg-[#F8F9FA] border border-[#DEE2E6] hover:border-[#111315] text-[#111315] rounded-[2px]"
                    >
                      {p.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      onChangeFocusDistance(Math.min(60, Math.max(1.5, Number(dof.hyperfocalM.toFixed(1)))))
                    }
                    className="px-2.5 py-1 text-[11px] font-medium bg-[#1D4ED8]/10 border border-[#1D4ED8]/30 text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white rounded-[2px] transition-colors"
                  >
                    一键超焦距 ({Math.min(60, dof.hyperfocalM).toFixed(1)}m)
                  </button>
                </div>
              </div>

              {/* Scheimpflug Front Tilt Controls */}
              <div className="space-y-3 pt-4 border-t border-[#DEE2E6]">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="dof-tilt-slider" className="font-semibold text-[#111315] inline-flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#C8281E]" aria-hidden="true" />
                    沙姆前组俯仰（Scheimpflug Tilt · θ）
                  </label>
                  <span className="tabular-nums-mono font-bold text-[#C8281E]">
                    {tiltDeg.toFixed(2)}°
                  </span>
                </div>
                <input
                  id="dof-tilt-slider"
                  type="range"
                  min={0}
                  max={15}
                  step={0.05}
                  value={tiltDeg}
                  onChange={(e) => onChangeTiltDeg(Number(e.target.value))}
                  className="w-full precision-slider"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#525866]">
                    建筑全焦推荐{' '}
                    <strong className="tabular-nums-mono text-[#C8281E]">
                      {dof.optimalSceneTiltDeg.toFixed(2)}°
                    </strong>
                    <span className="text-[#868E96] ml-1.5">
                      （纯地面平铺 {dof.optimalGroundTiltDeg.toFixed(2)}°）
                    </span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onChangeTiltDeg(Math.min(15, dof.optimalSceneTiltDeg));
                        onChangeFocusDistance(dof.optimalSceneFocusM);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#111315] text-white hover:bg-[#C8281E] rounded-[2px] transition-colors"
                    >
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      <span>一键沙姆最佳倾角</span>
                    </button>
                    {tiltDeg > 0 && (
                      <button
                        type="button"
                        onClick={() => onChangeTiltDeg(0)}
                        className="px-2 py-1 text-[11px] border border-[#DEE2E6] text-[#525866] hover:text-[#111315] rounded-[2px]"
                      >
                        归零
                      </button>
                    )}
                  </div>
                </div>

                {dof.optimalSceneRequiredAperture > aperture * 1.05 && (
                  <p className="text-[11px] text-[#B45309] bg-[#B45309]/[0.06] border border-[#B45309]/25 px-3 py-2 leading-snug rounded-[2px]">
                    <strong>长焦景深楔形极限提示：</strong>
                    {lens.focalLengthMm}mm 焦段景深楔形极窄，在当前机位高度（{cameraHeightM.toFixed(1)}m）下若需单张同时清晰覆盖 2.5m 地面与 45m 建筑立面，
                    {dof.optimalSceneRequiredAperture <= 22
                      ? `理论需收缩光圈至 f/${dof.optimalSceneRequiredAperture} 以上（或提高机位）。`
                      : `已超出 f/22 单张物理景深极限（理论需 f/${dof.optimalSceneRequiredAperture}），实拍需采用多张景深合成（Focus Stacking）。`}
                  </p>
                )}

                {/* Camera Height Fine Slider */}
                <div className="flex items-center gap-3 pt-1">
                  <label htmlFor="dof-height-slider" className="text-[11px] text-[#525866] whitespace-nowrap">
                    脚架机位高度：
                  </label>
                  <input
                    id="dof-height-slider"
                    type="range"
                    min={0.8}
                    max={3.0}
                    step={0.1}
                    value={cameraHeightM}
                    onChange={(e) => onChangeCameraHeight(Number(e.target.value))}
                    className="flex-1 precision-slider"
                  />
                  <span className="tabular-nums-mono text-[11px] font-medium text-[#111315] w-10 text-right">
                    {cameraHeightM.toFixed(1)}m
                  </span>
                </div>

                {/* Native Tilt Body Check */}
                <p className="text-[11px] text-[#525866] bg-[#F8F9FA] border border-[#DEE2E6] px-3 py-2 leading-snug">
                  <strong className="text-[#111315]">{camera.name} 俯仰机构：</strong>
                  {camera.hasNativeTilt
                    ? `✓ 原生内置（${camera.tiltRangeLabel}），可直接执行沙姆焦面倾斜。`
                    : `△ 机身无原生俯仰（${camera.tiltRangeLabel}），需加装 Tilt/Swing 俯仰接环。`}
                </p>
              </div>
            </div>
          </div>

          {/* Right 7 Cols: Live Multi-Plane Visual DoF Preview + Side-Elevation Scheimpflug SVG */}
          <div className="lg:col-span-7 space-y-5">
            {/* Visual 3-Zone Architectural Depth-of-Field Preview */}
            <div className="border border-[#DEE2E6] bg-white">
              <div className="px-4 py-2.5 border-b border-[#DEE2E6] bg-[#F1F3F5] flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums-mono text-[#525866]">
                <span>
                  REAL-TIME DEPTH OF FIELD PREVIEW · {lens.focalLengthMm}MM @ F/{aperture}
                </span>
                <span>
                  {tiltDeg > 0
                    ? `SCHEIMPFLUG TILT ${tiltDeg.toFixed(2)}° · HINGE J = ${dof.hingeDistanceM}M`
                    : `PARALLEL FOCAL PLANE · FOCUS ${focusDistanceM.toFixed(1)}M`}
                </span>
              </div>

              <div className="p-4 space-y-3">
                {/* 3-Layer Simulated Architectural Field View with Live Optical Blur */}
                <div className="relative h-[240px] sm:h-[270px] w-full overflow-hidden border border-[#DEE2E6] bg-[#DDE3EA]">
                  {/* Background Plane: Architectural Facade (45m) */}
                  <div
                    className="absolute inset-0 transition-[filter] duration-200"
                    style={{ filter: `blur(${bgPlane.blurPx}px)` }}
                  >
                    {!imgFailed ? (
                      <img
                        src={GENERATED_IMAGES.archFacade}
                        alt="远景建筑主立面景深预览层"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover object-top scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#CBD5E1]" />
                    )}
                  </div>

                  {/* Midground Plane: Architectural Colonnade / Frame Overlay (12m) */}
                  <div
                    className="absolute inset-x-0 bottom-0 h-[52%] pointer-events-none transition-[filter] duration-200"
                    style={{ filter: `blur(${mgPlane.blurPx}px)` }}
                  >
                    <svg viewBox="0 0 600 160" preserveAspectRatio="none" className="w-full h-full">
                      {/* Crisp minimalist architectural colonnade silhouette */}
                      <rect x="0" y="10" width="600" height="12" fill="#2B303A" fillOpacity="0.88" />
                      {[32, 138, 462, 568].map((px) => (
                        <rect
                          key={px}
                          x={px}
                          y="20"
                          width="22"
                          height="140"
                          fill="#1F242D"
                          fillOpacity="0.92"
                        />
                      ))}
                      {/* Subtle handrail bar */}
                      <line x1="0" y1="98" x2="600" y2="98" stroke="#E2E8F0" strokeWidth="2.5" strokeOpacity="0.7" />
                    </svg>
                  </div>

                  {/* Foreground Plane: Geometric Plaza Paving Grid (2.5m) */}
                  <div
                    className="absolute inset-x-0 bottom-0 h-[28%] pointer-events-none transition-[filter] duration-200"
                    style={{ filter: `blur(${fgPlane.blurPx}px)` }}
                  >
                    <svg viewBox="0 0 600 90" preserveAspectRatio="none" className="w-full h-full">
                      <polygon points="0,12 600,12 600,90 0,90" fill="#495057" fillOpacity="0.82" />
                      {/* Perspective paving joint lines */}
                      {[60, 150, 240, 300, 360, 450, 540].map((bx, i) => (
                        <line
                          key={i}
                          x1={300 + (bx - 300) * 0.45}
                          y1="12"
                          x2={bx}
                          y2="90"
                          stroke="#CED4DA"
                          strokeWidth="1.5"
                          strokeOpacity="0.7"
                        />
                      ))}
                      <line x1="0" y1="36" x2="600" y2="36" stroke="#CED4DA" strokeWidth="1.2" strokeOpacity="0.65" />
                      <line x1="0" y1="64" x2="600" y2="64" stroke="#CED4DA" strokeWidth="1.5" strokeOpacity="0.7" />
                    </svg>
                  </div>

                  {/* Sharpness Status Overlay Callouts (Unblurred Technical HUD Tags) */}
                  <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end pointer-events-none">
                    {[bgPlane, mgPlane, fgPlane].map((plane) => (
                      <div
                        key={plane.id}
                        className={`px-2.5 py-1 text-[11px] tabular-nums-mono backdrop-blur-sm border rounded-[2px] flex items-center gap-2 ${
                          plane.isSharp
                            ? 'bg-[#111315]/80 border-[#15803D] text-white'
                            : 'bg-[#111315]/70 border-[#C8281E]/80 text-white/90'
                        }`}
                      >
                        <span>{plane.label}</span>
                        <span
                          className={`font-bold ${
                            plane.isSharp ? 'text-[#4ADE80]' : 'text-[#FCA5A5]'
                          }`}
                        >
                          {plane.isSharp ? '✓ 清晰合焦' : `虚化 ${plane.cocAtSensorMm}mm`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3-Plane Quantitative Sharpness Strip */}
                <div className="grid grid-cols-3 border border-[#DEE2E6] divide-x divide-[#DEE2E6] text-xs bg-[#F8F9FA]">
                  {dof.samplePlanes.map((p) => (
                    <div key={p.id} className="p-3">
                      <div className="text-[11px] text-[#525866] truncate">{p.label}</div>
                      <div className="flex items-baseline justify-between gap-2 mt-1">
                        <span
                          className={`font-bold ${
                            p.isSharp ? 'text-[#15803D]' : 'text-[#C8281E]'
                          }`}
                        >
                          {p.isSharp ? '✓ 清晰' : '△ 焦外虚化'}
                        </span>
                        <span className="tabular-nums-mono text-[11px] text-[#525866]">
                          CoC {p.cocAtSensorMm}mm
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Side-Elevation Optical Diagram (Parallel Slab vs Scheimpflug Wedge) */}
            <div className="border border-[#DEE2E6] bg-white">
              <div className="px-4 py-2.5 border-b border-[#DEE2E6] bg-[#F1F3F5] flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums-mono text-[#525866]">
                <span>SIDE-ELEVATION OPTICAL SECTION · DEPTH WEDGE GEOMETRY</span>
                <span>
                  {dof.hingeDistanceM !== null
                    ? `HINGE J = ${dof.hingeDistanceM}M · WEDGE ±${dof.wedgeHalfAngleDeg}°`
                    : `TOTAL DOF: ${dof.totalDofM !== null ? `${dof.totalDofM}M` : '∞ (HYPERFOCAL)'}`}
                </span>
              </div>

              <div className="p-4 drafting-grid">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label="技术相机侧视景深区间与沙姆楔形焦平面光学示意图"
                >
                  <defs>
                    <clipPath id="dof-plot-clip">
                      <rect x={camX} y={14} width={svgW - camX - 18} height={groundY - 14} />
                    </clipPath>
                  </defs>

                  {/* Ground Plane */}
                  <line x1={20} y1={groundY} x2={svgW - 18} y2={groundY} stroke="#111315" strokeWidth="1.5" />

                  {/* Distance Scale Ticks along Ground */}
                  {[0, 5, 12, 25, 45, 60].map((d) => (
                    <g key={d}>
                      <line
                        x1={distToX(d)}
                        y1={groundY}
                        x2={distToX(d)}
                        y2={groundY + 5}
                        stroke="#525866"
                        strokeWidth="1"
                      />
                      <text
                        x={distToX(d)}
                        y={groundY + 18}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontFamily="IBM Plex Mono, Noto Serif SC, Source Han Serif SC, serif"
                        fill="#525866"
                      >
                        {d === 0 ? '机位' : `${d}m`}
                      </text>
                    </g>
                  ))}

                  {/* Sharp Depth-of-Field Zone (Clipped inside sky/ground bounds) */}
                  <g clipPath="url(#dof-plot-clip)">
                    {tiltDeg <= 0.02 ? (
                      <>
                        {/* Standard Parallel Vertical DoF Slab */}
                        <rect
                          x={nearX}
                          y={16}
                          width={Math.max(4, farX - nearX)}
                          height={groundY - 16}
                          fill="#1D4ED8"
                          fillOpacity={0.14}
                          stroke="#1D4ED8"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                        {/* Exact Focus Plane Vertical Line */}
                        <line
                          x1={focusX}
                          y1={16}
                          x2={focusX}
                          y2={groundY}
                          stroke="#C8281E"
                          strokeWidth="1.8"
                        />
                      </>
                    ) : (
                      <>
                        {/* Scheimpflug Sharp Wedge radiating from Hinge Point (camX, hingeY) */}
                        <polygon
                          points={`${camX},${hingeY} ${pofEndX},${upperEndY} ${pofEndX},${lowerEndY}`}
                          fill="#15803D"
                          fillOpacity={0.16}
                          stroke="#15803D"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                        {/* Tilted Plane of Focus (PoF) */}
                        <line
                          x1={camX}
                          y1={hingeY}
                          x2={pofEndX}
                          y2={pofEndY}
                          stroke="#C8281E"
                          strokeWidth="1.8"
                        />
                      </>
                    )}
                  </g>

                  {/* Camera Tripod + Optical Axis */}
                  <line x1={camX} y1={camY} x2={camX} y2={groundY} stroke="#525866" strokeWidth="1.5" />
                  <line
                    x1={camX}
                    y1={camY}
                    x2={svgW - 22}
                    y2={camY}
                    stroke="#94A3B8"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <rect
                    x={camX - 10}
                    y={camY - 8}
                    width={20}
                    height={16}
                    fill="#111315"
                    rx="1.5"
                  />
                  <text
                    x={camX - 14}
                    y={camY + 3}
                    textAnchor="end"
                    fontSize="9.5"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#111315"
                  >
                    {cameraHeightM.toFixed(1)}m
                  </text>

                  {/* Hinge Point Indicator J when tilted */}
                  {tiltDeg > 0.02 && dof.hingeDistanceM !== null && (
                    <g>
                      <circle
                        cx={camX}
                        cy={Math.min(svgH - 8, Math.max(20, hingeY))}
                        r={4}
                        fill="#C8281E"
                      />
                      <text
                        x={camX + 12}
                        y={
                          Math.abs(hingeY - (groundY + 18)) < 14
                            ? Math.min(svgH - 6, groundY + 34)
                            : Math.min(svgH - 6, Math.max(24, hingeY + 4))
                        }
                        fontSize="9.5"
                        fontWeight="600"
                        fontFamily="IBM Plex Mono, Noto Serif SC, Source Han Serif SC, serif"
                        fill="#C8281E"
                      >
                        铰链点 J={dof.hingeDistanceM}m
                      </text>
                    </g>
                  )}

                  {/* Architectural Sample Markers (Foreground 2.5m, Midground 12m, Tower 45m) */}
                  {/* Foreground marker (2.5m, y=0.25m) */}
                  <circle
                    cx={distToX(2.5)}
                    cy={heightToY(0.25)}
                    r={4}
                    fill={fgPlane.isSharp ? '#15803D' : '#C8281E'}
                  />
                  {/* Midground column (12m, y=2.2m) */}
                  <rect
                    x={distToX(12) - 4}
                    y={heightToY(2.2)}
                    width={8}
                    height={groundY - heightToY(2.2)}
                    fill={mgPlane.isSharp ? '#15803D' : '#94A3B8'}
                    fillOpacity={0.75}
                  />
                  {/* Background Architectural Tower (45m, y=16m) */}
                  <rect
                    x={distToX(45) - 14}
                    y={Math.max(22, heightToY(16))}
                    width={28}
                    height={groundY - Math.max(22, heightToY(16))}
                    fill={bgPlane.isSharp ? '#15803D' : '#94A3B8'}
                    fillOpacity={0.45}
                    stroke={bgPlane.isSharp ? '#15803D' : '#525866'}
                    strokeWidth="1.2"
                  />
                  <text
                    x={distToX(45)}
                    y={Math.max(16, heightToY(16) - 6)}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#111315"
                  >
                    目标立面 (45m)
                  </text>
                </svg>

                <div className="mt-2 pt-2.5 border-t border-[#DEE2E6] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#525866]">
                  <span>
                    <strong className="text-[#C8281E]">红实线</strong>：最佳合焦平面（PoF） ·{' '}
                    <strong className={tiltDeg > 0 ? 'text-[#15803D]' : 'text-[#1D4ED8]'}>
                      {tiltDeg > 0 ? '绿楔形区' : '蓝垂直带'}
                    </strong>
                    ：{tiltDeg > 0 ? '沙姆俯仰清晰楔形景深区' : '常规平行景深清晰带'}
                  </span>
                  <span className="tabular-nums-mono text-[#111315]">
                    {tiltDeg > 0
                      ? '俯仰将清晰带沿地面铺开，避开小光圈衍射'
                      : `前景占比 ${dof.frontSharePct}% / 后景 ${dof.rearSharePct}%`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
