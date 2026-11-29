import React, { useId, useState } from 'react';
import {
  ArrowUpDown,
  Camera,
  Layers,
  ShieldAlert,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react';
import {
  CameraModel,
  DigitalBackend,
  GENERATED_IMAGES,
  LensBoardOption,
  LensSpec,
} from '../data/equipment';

export interface CustomPreviewLens {
  id: string;
  name: string;
  shortName: string;
  focalLengthMm: number;
  flangeFocalDistanceMm: number;
  imageCircleMm: number;
  mountStyle: 'copal0' | 'canon-tse' | 'phaseone-m645' | 'hasselblad-hc';
  isBulbous?: boolean;
  isFlaredWide?: boolean;
}

interface RigAssemblyVisualizerProps {
  camera: CameraModel;
  backend: DigitalBackend;
  lens: LensSpec;
  customLens?: CustomPreviewLens | null;
  board?: LensBoardOption;
  hasInterference?: boolean;
  interferenceBadge?: string;
  totalWeightGrams?: number;
  compact?: boolean;
}

interface MatchedPhoto {
  src: string;
  title: string;
  caption: string;
}

function getMatchedStudioPhoto(
  camera: CameraModel,
  backend: DigitalBackend,
  focalLengthMm: number,
  mountStyle: CustomPreviewLens['mountStyle']
): MatchedPhoto {
  if (camera.architecture === 'pancake') {
    return {
      src: GENERATED_IMAGES.alpaPancakeStudio,
      title: `${camera.brand} 平板刚性架构 · 静物参考`,
      caption: `展示平板式精密移轴机身搭配哈苏数字后端与 Copal #0 调焦镜筒的实机比例与质感。`,
    };
  }
  if (camera.architecture === 'folding-bellows') {
    return {
      src: GENERATED_IMAGES.linhofTechnoStudio,
      title: `${camera.brand} 折叠皮腔架构 · 静物参考`,
      caption: `展示德系折叠折床导轨、双镀铬支臂、广角皮腔与哈苏 CFV 后背的实机搭配。`,
    };
  }
  if (
    camera.id === 'cambo-actus' ||
    (backend.id === 'x2d100c' && mountStyle === 'canon-tse')
  ) {
    return {
      src: GENERATED_IMAGES.camboActusX2dStudio,
      title: `微单轨皮腔 × X2D 100C × TS-E · 静物参考`,
      caption: `展示紧凑单轨皮腔机身直挂哈苏 X2D 100C 机身与佳能红圈移轴镜头的实机形态。`,
    };
  }
  if (camera.id === 'arca-pico' && focalLengthMm < 150) {
    return {
      src: GENERATED_IMAGES.heroCamera,
      title: `Arca-Swiss Pico 单轨系统 · 静物参考`,
      caption: `展示银色阳极氧化毫米刻度导轨、铜质微调旋钮与磁吸皮革皮腔的经典瑞士工艺。`,
    };
  }
  return {
    src: GENERATED_IMAGES.monorailTeleStudio,
    title: `光学导轨单轨系统 × 中长焦 · 静物参考`,
    caption: `展示单轨技术相机延伸皮腔搭配哈苏 CFV 100C 与中长焦镜筒的完整光路比例。`,
  };
}

function resolveLensVisual(lens: LensSpec, customLens?: CustomPreviewLens | null): CustomPreviewLens {
  if (customLens) return customLens;
  const isCanon = lens.brand === 'Canon';
  return {
    id: lens.id,
    name: lens.name,
    shortName: lens.shortName,
    focalLengthMm: lens.focalLengthMm,
    flangeFocalDistanceMm: lens.flangeFocalDistanceMm,
    imageCircleMm: lens.imageCircleMm,
    mountStyle: isCanon ? 'canon-tse' : 'copal0',
    isBulbous: lens.id === 'canon-tse-17',
    isFlaredWide: lens.id === 'schneider-38-xl' || lens.id === 'schneider-35-xl',
  };
}

export const RigAssemblyVisualizer: React.FC<RigAssemblyVisualizerProps> = ({
  camera,
  backend,
  lens,
  customLens,
  board,
  hasInterference = false,
  interferenceBadge,
  totalWeightGrams,
  compact = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const [viewMode, setViewMode] = useState<'assembly' | 'photo'>('assembly');
  const [previewRise, setPreviewRise] = useState<boolean>(false);

  const activeLens = resolveLensVisual(lens, customLens);
  const boardOffset = board?.axialOffsetMm ?? 0;
  const matchedPhoto = getMatchedStudioPhoto(
    camera,
    backend,
    activeLens.focalLengthMm,
    activeLens.mountStyle
  );

  // ---- Geometric Parametric Layout (viewBox 0 0 720 330) ----
  // Optical Axis Y = 162, Plinth top Y = 278
  const axisY = 160;
  const plinthY = 278;
  const risePx = previewRise ? -18 : 0;

  const isPancake = camera.architecture === 'pancake';
  const isFolding = camera.architecture === 'folding-bellows';
  const isMonorail = camera.architecture === 'monorail-bellows';

  // Rear mount plane X (where digital backend meets camera body)
  const rearMountX = 226;

  // Dynamic body / bellows span computed from lens FFD & architecture
  // Range: ~56px (ultra-wide / pancake) up to ~175px (180mm telephoto on monorail)
  const rawSpanPx = isPancake
    ? Math.max(46, Math.min(82, 46 + Math.max(0, boardOffset) * 0.48))
    : Math.max(
        52,
        Math.min(182, 34 + activeLens.flangeFocalDistanceMm * 0.78 - Math.max(0, -boardOffset) * 0.45)
      );

  const frontStandardX = rearMountX + rawSpanPx;

  // Lens board visual offset (recessed pulls lens inward; extension pushes outward)
  const recessDepthPx = boardOffset < 0 ? Math.min(20, Math.abs(boardOffset) * 0.9) : 0;
  const extensionLenPx = boardOffset > 0 ? Math.min(54, boardOffset * 0.65) : 0;
  const lensMountX = frontStandardX + 14 - recessDepthPx + extensionLenPx;

  // Lens barrel length & front radius scaled proportionally to focal length & optical formula
  const lensBarrelLen =
    activeLens.mountStyle === 'canon-tse'
      ? activeLens.isBulbous
        ? 84
        : 76
      : activeLens.mountStyle === 'phaseone-m645'
      ? Math.max(58, Math.min(108, 42 + activeLens.focalLengthMm * 0.34))
      : activeLens.mountStyle === 'hasselblad-hc'
      ? Math.max(60, Math.min(110, 44 + activeLens.focalLengthMm * 0.34))
      : activeLens.focalLengthMm >= 160
      ? 96
      : activeLens.focalLengthMm >= 110
      ? 68
      : activeLens.focalLengthMm >= 80
      ? 56
      : activeLens.isFlaredWide
      ? 52
      : 46;

  const lensFrontRadius =
    activeLens.isBulbous
      ? 43
      : activeLens.isFlaredWide
      ? 41
      : activeLens.mountStyle === 'canon-tse'
      ? 38
      : activeLens.mountStyle === 'phaseone-m645' || activeLens.mountStyle === 'hasselblad-hc'
      ? 36
      : activeLens.focalLengthMm >= 160
      ? 33
      : 31;

  // Number of leather bellows pleats scales with bellows length
  const bellowsStartX = rearMountX + (isFolding ? 26 : 16);
  const bellowsEndX = frontStandardX - 2;
  const bellowsSpan = Math.max(24, bellowsEndX - bellowsStartX);
  const pleatCount = Math.max(4, Math.min(11, Math.round(bellowsSpan / 15)));

  // Build pleated accordion bellows polygon path (top & bottom zig-zag)
  const buildBellowsPaths = () => {
    const rearHalfH = isFolding ? 58 : camera.id === 'linhof-kardan-re' ? 66 : 54;
    const frontHalfH = isFolding ? 46 : camera.id === 'linhof-kardan-re' ? 58 : 48;
    const stepX = bellowsSpan / pleatCount;

    const topPts: string[] = [];
    const botPts: string[] = [];
    const creaseLines: { x1: number; y1: number; x2: number; y2: number; light: boolean }[] = [];

    for (let i = 0; i <= pleatCount; i++) {
      const t = i / pleatCount;
      const x = bellowsStartX + i * stepX;
      const centerY = axisY + risePx * t;
      const halfH = rearHalfH + (frontHalfH - rearHalfH) * t;
      topPts.push(`${x.toFixed(1)},${(centerY - halfH).toFixed(1)}`);
      botPts.unshift(`${x.toFixed(1)},${(centerY + halfH).toFixed(1)}`);

      if (i < pleatCount) {
        const tMid = (i + 0.5) / pleatCount;
        const xMid = bellowsStartX + (i + 0.5) * stepX;
        const midY = axisY + risePx * tMid;
        const midHalfH = rearHalfH + (frontHalfH - rearHalfH) * tMid - 7;
        topPts.push(`${xMid.toFixed(1)},${(midY - midHalfH).toFixed(1)}`);
        botPts.unshift(`${xMid.toFixed(1)},${(midY + midHalfH).toFixed(1)}`);

        creaseLines.push({
          x1: x,
          y1: centerY - halfH,
          x2: x,
          y2: centerY + halfH,
          light: true,
        });
        creaseLines.push({
          x1: xMid,
          y1: midY - midHalfH,
          x2: xMid,
          y2: midY + midHalfH,
          light: false,
        });
      }
    }

    return {
      polygon: [...topPts, ...botPts].join(' '),
      creaseLines,
    };
  };

  const bellowsGeom = !isPancake ? buildBellowsPaths() : null;

  // Brand-specific visual signatures
  const isAlpa = camera.brand === 'ALPA';
  const isPico = camera.id === 'arca-pico';
  const isRm3di = camera.id === 'arca-rm3di';
  const isActus = camera.id === 'cambo-actus';
  const isWrs = camera.id === 'cambo-wrs-1600';
  const isKardan = camera.id === 'linhof-kardan-re';
  const isMt3000 = camera.id === 'linhof-mt-3000';

  const railLeftX = isPico ? rearMountX - 18 : rearMountX - 28;
  const railRightX = Math.max(frontStandardX + 36, rearMountX + 205);

  return (
    <div
      className={`bg-white border transition-colors duration-150 ${
        hasInterference ? 'border-2 border-[#C8281E]' : 'border-[#DEE2E6]'
      }`}
    >
      {/* Top Studio Header Bar */}
      <div className="px-3.5 sm:px-4 py-2.5 bg-[#F8F9FA] border-b border-[#DEE2E6] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Camera className="w-3.5 h-3.5 text-[#111315] shrink-0" aria-hidden="true" />
          <span className="text-xs font-bold text-[#111315] truncate">
            {camera.name} × {activeLens.shortName}
          </span>
          {!compact && (
            <span className="hidden sm:inline text-[11px] tabular-nums-mono text-[#525866] shrink-0">
              · {backend.shortName}
              {board ? ` · ${board.shortName}` : ''}
            </span>
          )}
        </div>

        {/* Mode & Rise Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {viewMode === 'assembly' && !compact && (
            <button
              type="button"
              onClick={() => setPreviewRise((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border rounded-[2px] transition-colors ${
                previewRise
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-[#111315] border-[#DEE2E6] hover:border-[#111315]'
              }`}
            >
              <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
              <span>{previewRise ? '竖移 +15mm' : '竖移预览'}</span>
            </button>
          )}

          <div
            className="inline-flex p-0.5 bg-[#E9ECEF] border border-[#DEE2E6] rounded-[2px]"
            role="tablist"
            aria-label="合体图像显示模式"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'assembly'}
              onClick={() => setViewMode('assembly')}
              className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-[2px] transition-colors ${
                viewMode === 'assembly'
                  ? 'bg-[#111315] text-white'
                  : 'text-[#525866] hover:text-[#111315]'
              }`}
            >
              <Layers className="w-3 h-3" aria-hidden="true" />
              <span>实时合体图</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'photo'}
              onClick={() => setViewMode('photo')}
              className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-[2px] transition-colors ${
                viewMode === 'photo'
                  ? 'bg-[#111315] text-white'
                  : 'text-[#525866] hover:text-[#111315]'
              }`}
            >
              <ImageIcon className="w-3 h-3" aria-hidden="true" />
              <span>静物实拍</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Visual Stage */}
      {viewMode === 'photo' ? (
        <div className="relative bg-[#ECEEF0]">
          <div className={compact ? 'aspect-[21/9] overflow-hidden' : 'aspect-[16/9] overflow-hidden'}>
            <img
              src={matchedPhoto.src}
              alt={`${camera.name} 搭配 ${activeLens.name} 与 ${backend.shortName} 静物实拍参考`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111315]/85 via-[#111315]/45 to-transparent px-4 pt-8 pb-3 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-tight">
                {matchedPhoto.title} · {camera.name} + {activeLens.shortName}
              </p>
              <p className="text-[11px] text-white/80 leading-snug mt-0.5">
                {matchedPhoto.caption}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewMode('assembly')}
              className="self-start sm:self-auto px-2.5 py-1 text-[11px] font-semibold bg-white/95 text-[#111315] hover:bg-white rounded-[2px] whitespace-nowrap shrink-0"
            >
              返回实时 1:1 合体图
            </button>
          </div>
        </div>
      ) : (
        <div className="relative overflow-hidden">
          <svg
            viewBox={compact ? '60 34 590 264' : '0 0 720 330'}
            className={`w-full h-auto block select-none ${compact ? 'max-h-[220px]' : ''}`}
            role="img"
            aria-label={`${camera.name} 与 ${activeLens.name} 搭配 ${backend.shortName} 整机合体示意图`}
          >
            <defs>
              {/* Studio Cyclorama Backdrop Gradient */}
              <linearGradient id={`${uid}-studio-bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EFF1F4" />
                <stop offset="68%" stopColor="#F8F9FA" />
                <stop offset="100%" stopColor="#E6E9EE" />
              </linearGradient>

              {/* Soft Overhead Studio Stripbox Glow */}
              <radialGradient id={`${uid}-softbox`} cx="50%" cy="6%" r="58%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>

              {/* Honed Concrete Plinth Surface */}
              <linearGradient id={`${uid}-plinth`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#DFE3E8" />
                <stop offset="18%" stopColor="#D3D8DF" />
                <stop offset="100%" stopColor="#C4CBD4" />
              </linearGradient>

              {/* Anodized Matte Black CNC Aluminum (Vertical Specular Highlight) */}
              <linearGradient id={`${uid}-black-metal`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B4149" />
                <stop offset="18%" stopColor="#23272D" />
                <stop offset="52%" stopColor="#16191D" />
                <stop offset="84%" stopColor="#2B3038" />
                <stop offset="100%" stopColor="#111316" />
              </linearGradient>

              {/* Satin Silver Anodized Aluminum (Hasselblad Trim / Arca Rail / Chrome) */}
              <linearGradient id={`${uid}-silver-metal`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F8F9FA" />
                <stop offset="28%" stopColor="#D4D9E0" />
                <stop offset="55%" stopColor="#AEB6C2" />
                <stop offset="82%" stopColor="#E9ECEF" />
                <stop offset="100%" stopColor="#8E97A4" />
              </linearGradient>

              {/* Warm Copper / Bronze Knob (Arca-Swiss Pico & Rm3di) */}
              <linearGradient id={`${uid}-copper`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E6B89C" />
                <stop offset="45%" stopColor="#C07E55" />
                <stop offset="100%" stopColor="#7C4A2B" />
              </linearGradient>

              {/* Sculpted Rosewood Handle (ALPA) */}
              <linearGradient id={`${uid}-rosewood`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#4A2518" />
                <stop offset="40%" stopColor="#7A3E2A" />
                <stop offset="75%" stopColor="#582B1C" />
                <stop offset="100%" stopColor="#31160D" />
              </linearGradient>

              {/* Multi-Coated Optical Front Glass Reflection */}
              <linearGradient id={`${uid}-glass-coat`} x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.52" />
                <stop offset="32%" stopColor="#38BDF8" stopOpacity="0.34" />
                <stop offset="68%" stopColor="#818CF8" stopOpacity="0.44" />
                <stop offset="100%" stopColor="#1E293B" stopOpacity="0.92" />
              </linearGradient>

              {/* Leather Bellows Body Shading */}
              <linearGradient id={`${uid}-bellows`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2F3339" />
                <stop offset="30%" stopColor="#1A1D21" />
                <stop offset="72%" stopColor="#121417" />
                <stop offset="100%" stopColor="#262A30" />
              </linearGradient>

              {/* Ground Contact Shadow */}
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#111315" stopOpacity="0.30" />
                <stop offset="65%" stopColor="#111315" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#111315" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* 1. Studio Backdrop & Subtle Technical Scale Grid */}
            <rect x="0" y="0" width="720" height="330" fill={`url(#${uid}-studio-bg)`} />
            <rect x="0" y="0" width="720" height="278" fill={`url(#${uid}-softbox)`} />

            {/* Subtle Overhead Studio Light Edge */}
            <rect x="210" y="0" width="300" height="4" fill="#FFFFFF" opacity="0.95" />

            {/* Hairline Optical Axis Reference */}
            <line
              x1="44"
              y1={axisY}
              x2="684"
              y2={axisY}
              stroke="#ADB5BD"
              strokeWidth="0.75"
              strokeDasharray="4 4"
              opacity="0.65"
            />

            {/* Honed Architectural Concrete Plinth */}
            <rect x="0" y={plinthY} width="720" height="52" fill={`url(#${uid}-plinth)`} />
            <line x1="0" y1={plinthY} x2="720" y2={plinthY} stroke="#B8C0CA" strokeWidth="1" />

            {/* Soft Studio Contact Shadow Beneath Assembled Rig */}
            <ellipse
              cx={(rearMountX + lensMountX + lensBarrelLen * 0.3) / 2}
              cy={plinthY + 3}
              rx={Math.max(125, (lensMountX - rearMountX + lensBarrelLen) * 0.62)}
              ry="9"
              fill={`url(#${uid}-shadow)`}
            />

            {/* 2. REAR DIGITAL BACKEND (Left Side: CFV 100C or X2D 100C) */}
            {backend.id === 'cfv100c' ? (
              <g>
                {/* CFV 100C Main Matte Black Housing */}
                <rect
                  x={rearMountX - 66}
                  y={axisY - 50}
                  width="64"
                  height="100"
                  rx="4"
                  fill={`url(#${uid}-black-metal)`}
                  stroke="#0F1114"
                  strokeWidth="1"
                />
                {/* Iconic Satin-Silver Chamfered Bezel Trim */}
                <rect
                  x={rearMountX - 68}
                  y={axisY - 48}
                  width="12"
                  height="96"
                  rx="2.5"
                  fill={`url(#${uid}-silver-metal)`}
                  stroke="#94A3B8"
                  strokeWidth="0.8"
                />
                {/* Rear Tilt-Screen Edge Profile */}
                <rect
                  x={rearMountX - 71}
                  y={axisY - 38}
                  width="4.5"
                  height="76"
                  rx="1"
                  fill="#1E2228"
                />
                {/* Top & Bottom Silver Side Rails */}
                <rect
                  x={rearMountX - 58}
                  y={axisY - 50}
                  width="54"
                  height="4.5"
                  fill={`url(#${uid}-silver-metal)`}
                  opacity="0.85"
                />
                <rect
                  x={rearMountX - 58}
                  y={axisY + 45.5}
                  width="54"
                  height="4.5"
                  fill={`url(#${uid}-silver-metal)`}
                  opacity="0.85"
                />
                {/* Hasselblad Micro Engraved Badge */}
                <text
                  x={rearMountX - 33}
                  y={axisY - 26}
                  textAnchor="middle"
                  fontSize="7"
                  fontWeight="700"
                  letterSpacing="0.8"
                  fill="#CBD5E1"
                  fontFamily="JetBrains Mono, monospace"
                >
                  CFV 100C
                </text>
                {/* Port Door & Control Dots */}
                <rect
                  x={rearMountX - 42}
                  y={axisY - 12}
                  width="18"
                  height="32"
                  rx="2"
                  fill="#181B20"
                  stroke="#343A40"
                  strokeWidth="0.8"
                />
                <circle cx={rearMountX - 18} cy={axisY - 2} r="2.5" fill="#94A3B8" />
                <circle cx={rearMountX - 18} cy={axisY + 12} r="2.5" fill="#64748B" />
              </g>
            ) : (
              <g>
                {/* X2D 100C Mirrorless Body + Pentaprism EVF + Deep Sculpted Grip */}
                {/* EVF Top Hump */}
                <path
                  d={`M ${rearMountX - 66} ${axisY - 46} L ${rearMountX - 54} ${axisY - 72} L ${rearMountX - 16} ${axisY - 72} L ${rearMountX - 8} ${axisY - 46} Z`}
                  fill={`url(#${uid}-black-metal)`}
                  stroke="#0F1114"
                  strokeWidth="1"
                />
                {/* EVF Eyecup */}
                <rect
                  x={rearMountX - 73}
                  y={axisY - 68}
                  width="11"
                  height="20"
                  rx="2"
                  fill="#111316"
                />
                {/* Main X2D Charcoal Magnesium Chassis */}
                <rect
                  x={rearMountX - 68}
                  y={axisY - 48}
                  width="64"
                  height="98"
                  rx="4"
                  fill={`url(#${uid}-black-metal)`}
                  stroke="#0F1114"
                  strokeWidth="1"
                />
                {/* Sculpted Right Handgrip Silhouette */}
                <path
                  d={`M ${rearMountX - 58} ${axisY - 38} C ${rearMountX - 82} ${axisY - 34}, ${rearMountX - 85} ${axisY + 42}, ${rearMountX - 62} ${axisY + 52} L ${rearMountX - 44} ${axisY + 52} L ${rearMountX - 44} ${axisY - 38} Z`}
                  fill="#1C1F24"
                  stroke="#343A40"
                  strokeWidth="1"
                />
                {/* Iconic Hasselblad Copper Shutter Button */}
                <ellipse
                  cx={rearMountX - 54}
                  cy={axisY - 49}
                  rx="5.5"
                  ry="2.5"
                  fill={`url(#${uid}-copper)`}
                />
                {/* XCD Mount Collar */}
                <rect
                  x={rearMountX - 8}
                  y={axisY - 36}
                  width="8"
                  height="72"
                  fill={`url(#${uid}-silver-metal)`}
                />
                <text
                  x={rearMountX - 35}
                  y={axisY - 56}
                  textAnchor="middle"
                  fontSize="6.5"
                  fontWeight="700"
                  letterSpacing="0.8"
                  fill="#E2E8F0"
                  fontFamily="JetBrains Mono, monospace"
                >
                  X2D 100C
                </text>
              </g>
            )}

            {/* 3. CAMERA ARCHITECTURE CHASSIS, RAIL / DROP-BED & BELLOWS */}
            {isPancake ? (
              /* PANCAKE TECHNICAL CAMERAS (ALPA 12 MAX/PLUS/STC, Cambo WRS-1600, Arca Rm3di) */
              <g>
                {/* Tripod Quick-Release Foot Resting on Plinth */}
                <rect
                  x={rearMountX - 4}
                  y={plinthY - 14}
                  width="66"
                  height="14"
                  rx="2"
                  fill={`url(#${uid}-black-metal)`}
                />
                <rect
                  x={rearMountX + 8}
                  y={axisY + 66}
                  width="42"
                  height={plinthY - 14 - (axisY + 66)}
                  fill="#1A1D21"
                />

                {/* Rear Interface Adapter Plate */}
                <rect
                  x={rearMountX}
                  y={axisY - 58}
                  width="12"
                  height="116"
                  rx="1.5"
                  fill={`url(#${uid}-silver-metal)`}
                  stroke="#8E97A4"
                  strokeWidth="0.8"
                />

                {/* Main CNC Milled Billet Pancake Body */}
                <rect
                  x={rearMountX + 12}
                  y={axisY - (camera.id === 'alpa-12-max' ? 76 : 68)}
                  width={isRm3di ? 44 : 34}
                  height={camera.id === 'alpa-12-max' ? 152 : 136}
                  rx="3"
                  fill={`url(#${uid}-black-metal)`}
                  stroke="#0E1013"
                  strokeWidth="1.2"
                />

                {/* Brand-Authentic Signature Hardware */}
                {isAlpa && (
                  <g>
                    {/* Carved Rosewood Ergonomic Side Handle */}
                    <path
                      d={`M ${rearMountX + 17} ${axisY - 54} C ${rearMountX + 10} ${axisY - 30}, ${rearMountX + 10} ${axisY + 34}, ${rearMountX + 17} ${axisY + 56} L ${rearMountX + 36} ${axisY + 56} C ${rearMountX + 41} ${axisY + 28}, ${rearMountX + 41} ${axisY - 28}, ${rearMountX + 36} ${axisY - 54} Z`}
                      fill={`url(#${uid}-rosewood)`}
                      stroke="#2B140C"
                      strokeWidth="0.9"
                    />
                    {/* ALPA Signature Crimson Alignment Dot & Top Shift Dial */}
                    <circle cx={rearMountX + 29} cy={axisY - 62} r="2.6" fill="#C8281E" />
                    <rect
                      x={rearMountX + 21}
                      y={axisY - (camera.id === 'alpa-12-max' ? 88 : 80)}
                      width="16"
                      height="12"
                      rx="1.5"
                      fill={`url(#${uid}-black-metal)`}
                    />
                    <line
                      x1={rearMountX + 24}
                      y1={axisY - (camera.id === 'alpa-12-max' ? 88 : 80)}
                      x2={rearMountX + 24}
                      y2={axisY - (camera.id === 'alpa-12-max' ? 76 : 68)}
                      stroke="#64748B"
                      strokeWidth="0.8"
                    />
                  </g>
                )}

                {isWrs && (
                  <g>
                    {/* Cambo WRS Contoured Black Grip + Rotary Shift Knob */}
                    <rect
                      x={rearMountX + 16}
                      y={axisY - 54}
                      width="24"
                      height="108"
                      rx="6"
                      fill="#181B20"
                      stroke="#475569"
                      strokeWidth="0.8"
                    />
                    <circle
                      cx={rearMountX + 28}
                      cy={axisY - 66}
                      r="8"
                      fill={`url(#${uid}-silver-metal)`}
                      stroke="#475569"
                      strokeWidth="0.8"
                    />
                  </g>
                )}

                {isRm3di && (
                  <g>
                    {/* Arca-Swiss Rm3di Signature Helical Focusing Collar & Brass Knob */}
                    <rect
                      x={rearMountX + 44}
                      y={axisY - 46}
                      width="16"
                      height="92"
                      rx="2"
                      fill={`url(#${uid}-silver-metal)`}
                      stroke="#64748B"
                      strokeWidth="0.8"
                    />
                    {/* Top Green Bubble Level */}
                    <rect
                      x={rearMountX + 22}
                      y={axisY - 74}
                      width="16"
                      height="6"
                      rx="2"
                      fill="#86EFAC"
                      stroke="#15803D"
                      strokeWidth="0.7"
                    />
                    {/* Warm Copper Micrometer Shift Dial */}
                    <circle
                      cx={rearMountX + 34}
                      cy={axisY + 52}
                      r="9"
                      fill={`url(#${uid}-copper)`}
                      stroke="#5C351E"
                      strokeWidth="0.8"
                    />
                  </g>
                )}

                {/* Pancake Movable Front Shift Carrier */}
                <g
                  style={{
                    transform: `translateY(${risePx}px)`,
                    transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <rect
                    x={frontStandardX - 2}
                    y={axisY - 52}
                    width="16"
                    height="104"
                    rx="1.5"
                    fill={`url(#${uid}-black-metal)`}
                    stroke="#3B4149"
                    strokeWidth="0.8"
                  />
                </g>
              </g>
            ) : isFolding ? (
              /* FOLDING DROP-BED FIELD CAMERAS (Linhof Techno / Master Technika 3000) */
              <g>
                {/* Rear Folding Shell / Standard */}
                <rect
                  x={rearMountX}
                  y={axisY - 64}
                  width="28"
                  height="128"
                  rx="2.5"
                  fill={`url(#${uid}-black-metal)`}
                  stroke="#0F1114"
                  strokeWidth="1.1"
                />
                {/* Silver Focus Geared Knob on Rear Frame */}
                <circle
                  cx={rearMountX + 14}
                  cy={axisY + 50}
                  r="10"
                  fill={`url(#${uid}-silver-metal)`}
                  stroke="#475569"
                  strokeWidth="1"
                />
                {isMt3000 && (
                  <rect
                    x={rearMountX + 7}
                    y={axisY - 54}
                    width="14"
                    height="8"
                    rx="1"
                    fill="#C8281E"
                  />
                )}

                {/* Open Horizontal Drop-Bed Focusing Track */}
                <rect
                  x={rearMountX - 6}
                  y={plinthY - 26}
                  width={Math.max(175, frontStandardX - rearMountX + 58)}
                  height="18"
                  rx="2"
                  fill={`url(#${uid}-black-metal)`}
                  stroke="#0F1114"
                  strokeWidth="1"
                />
                {/* Precision Chrome Focusing Rail Tracks on Drop Bed */}
                <rect
                  x={rearMountX + 14}
                  y={plinthY - 30}
                  width={Math.max(145, frontStandardX - rearMountX + 34)}
                  height="5"
                  rx="1"
                  fill={`url(#${uid}-silver-metal)`}
                />
                {/* Tripod Base Foot */}
                <rect
                  x={rearMountX + 42}
                  y={plinthY - 8}
                  width="64"
                  height="8"
                  rx="1"
                  fill="#181B20"
                />
                {/* Iconic Diagonal Satin-Chrome Bed Support Strut */}
                <line
                  x1={rearMountX + 24}
                  y1={axisY + 26}
                  x2={rearMountX + 94}
                  y2={plinthY - 24}
                  stroke={`url(#${uid}-silver-metal)`}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
                <circle cx={rearMountX + 94} cy={plinthY - 24} r="4.5" fill="#475569" />

                {/* Dynamic Pleated Leather Bellows */}
                {bellowsGeom && (
                  <g>
                    <polygon
                      points={bellowsGeom.polygon}
                      fill={`url(#${uid}-bellows)`}
                      stroke="#0D0F12"
                      strokeWidth="1"
                    />
                    {bellowsGeom.creaseLines.map((cl, idx) => (
                      <line
                        key={idx}
                        x1={cl.x1}
                        y1={cl.y1}
                        x2={cl.x2}
                        y2={cl.y2}
                        stroke={cl.light ? '#4B525E' : '#090A0C'}
                        strokeWidth={cl.light ? '0.9' : '1.1'}
                        opacity="0.72"
                      />
                    ))}
                  </g>
                )}

                {/* Front Standard Vertical Rise Column + Geared Carrier */}
                <rect
                  x={frontStandardX - 4}
                  y={axisY + 46}
                  width="22"
                  height={plinthY - 28 - (axisY + 46)}
                  rx="1.5"
                  fill={`url(#${uid}-black-metal)`}
                />
                <g
                  style={{
                    transform: `translateY(${risePx}px)`,
                    transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <rect
                    x={frontStandardX - 2}
                    y={axisY - 56}
                    width="18"
                    height="112"
                    rx="2"
                    fill={`url(#${uid}-black-metal)`}
                    stroke="#3B4149"
                    strokeWidth="0.9"
                  />
                  {/* Silver Geared Rise Micrometer Knob */}
                  <circle
                    cx={frontStandardX + 7}
                    cy={axisY - 54}
                    r="6.5"
                    fill={`url(#${uid}-silver-metal)`}
                    stroke="#475569"
                    strokeWidth="0.8"
                  />
                </g>
              </g>
            ) : (
              /* MONORAIL OPTICAL-BENCH CAMERAS (Arca Pico, Cambo Actus, F-Universalis, Linhof M679cs, Kardan re 45) */
              <g>
                {/* Tripod Clamp Block Resting on Plinth */}
                <rect
                  x={(railLeftX + railRightX) / 2 - 28}
                  y={plinthY - 22}
                  width="56"
                  height="22"
                  rx="2"
                  fill={`url(#${uid}-black-metal)`}
                  stroke="#0F1114"
                  strokeWidth="1"
                />

                {/* Precision Optical Monorail Bar */}
                {isKardan ? (
                  /* Classic Cylindrical Telescopic Chrome Optical Tube */
                  <rect
                    x={railLeftX}
                    y={plinthY - 38}
                    width={railRightX - railLeftX}
                    height="18"
                    rx="9"
                    fill={`url(#${uid}-silver-metal)`}
                    stroke="#64748B"
                    strokeWidth="1"
                  />
                ) : (
                  <g>
                    <rect
                      x={railLeftX}
                      y={plinthY - 39}
                      width={railRightX - railLeftX}
                      height={isActus ? 14 : 20}
                      rx="2"
                      fill={isActus ? `url(#${uid}-black-metal)` : `url(#${uid}-silver-metal)`}
                      stroke="#475569"
                      strokeWidth="1"
                    />
                    {/* Laser-Etched Millimeter Ruler Ticks on Monorail (Arca Pico / Universalis / M679cs) */}
                    {!isActus &&
                      Array.from({ length: Math.floor((railRightX - railLeftX - 20) / 10) }).map(
                        (_, i) => {
                          const tx = railLeftX + 12 + i * 10;
                          const isMajor = i % 5 === 0;
                          return (
                            <line
                              key={i}
                              x1={tx}
                              y1={plinthY - 20}
                              x2={tx}
                              y2={plinthY - (isMajor ? 28 : 24)}
                              stroke="#334155"
                              strokeWidth={isMajor ? '1' : '0.6'}
                              opacity="0.7"
                            />
                          );
                        }
                      )}
                  </g>
                )}

                {/* Rear Standard Riser Block & U-Frame */}
                <rect
                  x={rearMountX - 2}
                  y={axisY + 52}
                  width="24"
                  height={plinthY - 39 - (axisY + 52)}
                  rx="1.5"
                  fill={isPico ? `url(#${uid}-silver-metal)` : `url(#${uid}-black-metal)`}
                  stroke="#475569"
                  strokeWidth="0.8"
                />
                <rect
                  x={rearMountX}
                  y={axisY - (isKardan ? 72 : 62)}
                  width="18"
                  height={isKardan ? 144 : 124}
                  rx="2"
                  fill={`url(#${uid}-black-metal)`}
                  stroke="#334155"
                  strokeWidth="0.9"
                />

                {/* Dynamic Pleated Leather Bellows */}
                {bellowsGeom && (
                  <g>
                    <polygon
                      points={bellowsGeom.polygon}
                      fill={`url(#${uid}-bellows)`}
                      stroke="#0D0F12"
                      strokeWidth="1"
                    />
                    {bellowsGeom.creaseLines.map((cl, idx) => (
                      <line
                        key={idx}
                        x1={cl.x1}
                        y1={cl.y1}
                        x2={cl.x2}
                        y2={cl.y2}
                        stroke={cl.light ? '#4B525E' : '#090A0C'}
                        strokeWidth={cl.light ? '0.9' : '1.1'}
                        opacity="0.72"
                      />
                    ))}
                  </g>
                )}

                {/* Front Standard Riser & Focus Carrier Block */}
                <rect
                  x={frontStandardX - 4}
                  y={axisY + 46}
                  width="24"
                  height={plinthY - 39 - (axisY + 46)}
                  rx="1.5"
                  fill={isPico ? `url(#${uid}-silver-metal)` : `url(#${uid}-black-metal)`}
                  stroke="#475569"
                  strokeWidth="0.8"
                />
                <g
                  style={{
                    transform: `translateY(${risePx}px)`,
                    transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <rect
                    x={frontStandardX - 2}
                    y={axisY - (isKardan ? 66 : 56)}
                    width="18"
                    height={isKardan ? 132 : 112}
                    rx="2"
                    fill={`url(#${uid}-black-metal)`}
                    stroke="#3B4149"
                    strokeWidth="0.9"
                  />
                </g>

                {/* Signature Focus Knob on Rail Block (Copper for Arca Pico, Silver/Gold for others) */}
                <circle
                  cx={(railLeftX + railRightX) / 2}
                  cy={plinthY - 26}
                  r={isPico ? 13 : 10}
                  fill={isPico ? `url(#${uid}-copper)` : `url(#${uid}-silver-metal)`}
                  stroke={isPico ? '#5C351E' : '#475569'}
                  strokeWidth="1.2"
                />
                <circle
                  cx={(railLeftX + railRightX) / 2}
                  cy={plinthY - 26}
                  r={isPico ? 5 : 3.5}
                  fill="#1E2228"
                  opacity="0.35"
                />
              </g>
            )}

            {/* 4. LENS BOARD (Flat / Recessed Cone / Top-Hat Extension) + FRONT LENS OPTIC */}
            <g
              style={{
                transform: `translateY(${risePx}px)`,
                transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Recessed Board Pocket (when axialOffsetMm < 0) */}
              {recessDepthPx > 0 && (
                <path
                  d={`M ${frontStandardX + 14} ${axisY - 40} L ${lensMountX} ${axisY - 30} L ${lensMountX} ${axisY + 30} L ${frontStandardX + 14} ${axisY + 40} Z`}
                  fill="#2B3038"
                  stroke="#94A3B8"
                  strokeWidth="0.9"
                />
              )}

              {/* Extension Barrel / Top-Hat Spacer Tube (when axialOffsetMm > 0) */}
              {extensionLenPx > 0 && (
                <g>
                  <rect
                    x={frontStandardX + 14}
                    y={axisY - 33}
                    width={extensionLenPx}
                    height="66"
                    rx="1.5"
                    fill={`url(#${uid}-black-metal)`}
                    stroke="#475569"
                    strokeWidth="0.9"
                  />
                  {/* Knurled Spacer Ring Accent */}
                  <line
                    x1={frontStandardX + 14 + extensionLenPx * 0.5}
                    y1={axisY - 33}
                    x2={frontStandardX + 14 + extensionLenPx * 0.5}
                    y2={axisY + 33}
                    stroke="#64748B"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                </g>
              )}

              {/* Lens Mount Flange Ring */}
              <rect
                x={lensMountX - 2}
                y={axisY - 32}
                width="6"
                height="64"
                rx="1"
                fill={`url(#${uid}-silver-metal)`}
              />

              {/* LENS BODY RENDERING BY MOUNT STYLE */}
              {activeLens.mountStyle === 'canon-tse' ? (
                /* CANON TS-E 17mm f/4L & 24mm f/3.5L II */
                <g>
                  {/* Rear Tilt-Shift Mechanism Section + Knurled Lock Knob */}
                  <rect
                    x={lensMountX + 4}
                    y={axisY - 31}
                    width="28"
                    height="62"
                    rx="2"
                    fill={`url(#${uid}-black-metal)`}
                    stroke="#0F1114"
                    strokeWidth="0.9"
                  />
                  {/* Tilt/Shift Locking Knob */}
                  <rect
                    x={lensMountX + 11}
                    y={axisY - 42}
                    width="14"
                    height="11"
                    rx="2"
                    fill="#1F242B"
                    stroke="#64748B"
                    strokeWidth="0.8"
                  />
                  {/* Front Stepped Wide Barrel */}
                  <path
                    d={`M ${lensMountX + 32} ${axisY - 33} L ${lensMountX + lensBarrelLen} ${axisY - lensFrontRadius} L ${lensMountX + lensBarrelLen} ${axisY + lensFrontRadius} L ${lensMountX + 32} ${axisY + 33} Z`}
                    fill={`url(#${uid}-black-metal)`}
                    stroke="#0F1114"
                    strokeWidth="1"
                  />
                  {/* Ribbed Rubber Focus Grip Texture */}
                  {Array.from({ length: 7 }).map((_, i) => (
                    <line
                      key={i}
                      x1={lensMountX + 38 + i * 4.5}
                      y1={axisY - 33}
                      x2={lensMountX + 38 + i * 4.5}
                      y2={axisY + 33}
                      stroke="#3F4650"
                      strokeWidth="1.2"
                    />
                  ))}
                  {/* Signature Canon Crimson L-Series Red Ring */}
                  <rect
                    x={lensMountX + lensBarrelLen - 12}
                    y={axisY - lensFrontRadius + 2}
                    width="4"
                    height={(lensFrontRadius - 2) * 2}
                    fill="#C8281E"
                  />
                  {/* Front Multi-Coated Optical Glass Element */}
                  {activeLens.isBulbous ? (
                    /* Iconic Protruding Bulbous TS-E 17mm Glass Dome */
                    <g>
                      <path
                        d={`M ${lensMountX + lensBarrelLen} ${axisY - lensFrontRadius + 6} Q ${lensMountX + lensBarrelLen + 26} ${axisY} ${lensMountX + lensBarrelLen} ${axisY + lensFrontRadius - 6} Z`}
                        fill={`url(#${uid}-glass-coat)`}
                        stroke="#475569"
                        strokeWidth="1"
                      />
                      {/* Specular Coating Highlight Arc */}
                      <path
                        d={`M ${lensMountX + lensBarrelLen + 4} ${axisY - 22} Q ${lensMountX + lensBarrelLen + 15} ${axisY - 8} ${lensMountX + lensBarrelLen + 10} ${axisY + 6}`}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        opacity="0.68"
                      />
                    </g>
                  ) : (
                    /* Flat Front Filter Lip + Coated Glass (TS-E 24mm II) */
                    <g>
                      <rect
                        x={lensMountX + lensBarrelLen}
                        y={axisY - lensFrontRadius + 3}
                        width="6"
                        height={(lensFrontRadius - 3) * 2}
                        rx="1.5"
                        fill={`url(#${uid}-glass-coat)`}
                        stroke="#475569"
                        strokeWidth="0.9"
                      />
                    </g>
                  )}
                </g>
              ) : activeLens.mountStyle === 'phaseone-m645' ||
                activeLens.mountStyle === 'hasselblad-hc' ? (
                /* PHASE ONE BLUE RING LS / HASSELBLAD HC-HCD MEDIUM FORMAT LENS */
                <g>
                  <rect
                    x={lensMountX + 4}
                    y={axisY - 32}
                    width={lensBarrelLen * 0.45}
                    height="64"
                    rx="2"
                    fill={`url(#${uid}-black-metal)`}
                    stroke="#0F1114"
                    strokeWidth="0.9"
                  />
                  <rect
                    x={lensMountX + 4 + lensBarrelLen * 0.45}
                    y={axisY - lensFrontRadius}
                    width={lensBarrelLen * 0.55}
                    height={lensFrontRadius * 2}
                    rx="2.5"
                    fill={`url(#${uid}-black-metal)`}
                    stroke="#0F1114"
                    strokeWidth="1"
                  />
                  {/* Brand Signature Ring: Phase One Blue Ring vs Hasselblad Orange/Silver Index */}
                  <rect
                    x={lensMountX + lensBarrelLen - 14}
                    y={axisY - lensFrontRadius + 1}
                    width="4.5"
                    height={(lensFrontRadius - 1) * 2}
                    fill={activeLens.mountStyle === 'phaseone-m645' ? '#1D4ED8' : '#EA580C'}
                  />
                  {/* Front Optical Glass Element */}
                  <path
                    d={`M ${lensMountX + lensBarrelLen + 4} ${axisY - lensFrontRadius + 5} Q ${lensMountX + lensBarrelLen + 14} ${axisY} ${lensMountX + lensBarrelLen + 4} ${axisY + lensFrontRadius - 5} Z`}
                    fill={`url(#${uid}-glass-coat)`}
                    stroke="#475569"
                    strokeWidth="0.9"
                  />
                </g>
              ) : (
                /* SCHNEIDER-KREUZNACH COPAL #0 TECHNICAL LENS (35/38/47/90/120/180mm) */
                <g>
                  {/* Copal #0 Mechanical Leaf Shutter Body */}
                  <rect
                    x={lensMountX + 4}
                    y={axisY - 32}
                    width="20"
                    height="64"
                    rx="2"
                    fill={`url(#${uid}-black-metal)`}
                    stroke="#0F1114"
                    strokeWidth="0.9"
                  />
                  {/* Copal #0 Satin Silver Speed Dial Ring */}
                  <rect
                    x={lensMountX + 10}
                    y={axisY - 33}
                    width="6"
                    height="66"
                    rx="1"
                    fill={`url(#${uid}-silver-metal)`}
                  />
                  {/* Mechanical Shutter Cocking Lever */}
                  <line
                    x1={lensMountX + 14}
                    y1={axisY - 32}
                    x2={lensMountX + 19}
                    y2={axisY - 43}
                    stroke="#CBD5E1"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <circle cx={lensMountX + 19} cy={axisY - 43} r="2.2" fill="#C8281E" />

                  {/* Front Optical Cell (Flared Cone for 38XL/35XL vs Elongated Barrel for 90/120/180) */}
                  {activeLens.isFlaredWide ? (
                    <path
                      d={`M ${lensMountX + 24} ${axisY - 26} L ${lensMountX + lensBarrelLen} ${axisY - lensFrontRadius} L ${lensMountX + lensBarrelLen} ${axisY + lensFrontRadius} L ${lensMountX + 24} ${axisY + 26} Z`}
                      fill={`url(#${uid}-black-metal)`}
                      stroke="#0F1114"
                      strokeWidth="1"
                    />
                  ) : (
                    <g>
                      <rect
                        x={lensMountX + 24}
                        y={axisY - 27}
                        width={Math.max(16, lensBarrelLen - 24)}
                        height="54"
                        rx="2"
                        fill={`url(#${uid}-black-metal)`}
                        stroke="#0F1114"
                        strokeWidth="1"
                      />
                      {/* Front Filter / Hood Collar */}
                      <rect
                        x={lensMountX + lensBarrelLen - 10}
                        y={axisY - lensFrontRadius}
                        width="10"
                        height={lensFrontRadius * 2}
                        rx="1.5"
                        fill={`url(#${uid}-black-metal)`}
                        stroke="#3B4149"
                        strokeWidth="0.8"
                      />
                    </g>
                  )}

                  {/* Signature Schneider Fine Satin Silver Accent Band */}
                  <rect
                    x={lensMountX + lensBarrelLen - 15}
                    y={axisY - 26}
                    width="2.5"
                    height="52"
                    fill={`url(#${uid}-silver-metal)`}
                    opacity="0.85"
                  />

                  {/* Multi-Coated Front Lens Glass Reflection */}
                  <path
                    d={`M ${lensMountX + lensBarrelLen} ${axisY - lensFrontRadius + 5} Q ${lensMountX + lensBarrelLen + (activeLens.isFlaredWide ? 14 : 9)} ${axisY} ${lensMountX + lensBarrelLen} ${axisY + lensFrontRadius - 5} Z`}
                    fill={`url(#${uid}-glass-coat)`}
                    stroke="#475569"
                    strokeWidth="0.9"
                  />
                  <path
                    d={`M ${lensMountX + lensBarrelLen + 2} ${axisY - 14} Q ${lensMountX + lensBarrelLen + 7} ${axisY - 4} ${lensMountX + lensBarrelLen + 4} ${axisY + 6}`}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    opacity="0.6"
                  />
                </g>
              )}
            </g>

            {/* 5. REAL-TIME PHYSICAL COLLISION HIGHLIGHT (ONLY WHEN INTERFERENCE DETECTED) */}
            {hasInterference && (
              <g>
                <rect
                  x={rearMountX - 8}
                  y={axisY - 68}
                  width={Math.max(48, lensMountX - rearMountX + 24)}
                  height="136"
                  rx="3"
                  fill="#C8281E"
                  fillOpacity="0.07"
                  stroke="#C8281E"
                  strokeWidth="1.5"
                  strokeDasharray="5 3"
                />
                <rect
                  x={rearMountX}
                  y={axisY - 82}
                  width="134"
                  height="18"
                  rx="2"
                  fill="#C8281E"
                />
                <text
                  x={rearMountX + 67}
                  y={axisY - 70}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="#FFFFFF"
                >
                  {interferenceBadge ?? '检测到物理干涉风险'}
                </text>
              </g>
            )}

            {/* 6. SWISS DRAFTING DIMENSION CALLOUTS ON PLINTH */}
            {!compact && (
              <g>
                {/* Optical Chain Callout Line */}
                <line
                  x1={rearMountX - 66}
                  y1={plinthY + 24}
                  x2={lensMountX + lensBarrelLen}
                  y2={plinthY + 24}
                  stroke="#525866"
                  strokeWidth="0.9"
                />
                <line x1={rearMountX - 66} y1={plinthY + 19} x2={rearMountX - 66} y2={plinthY + 29} stroke="#525866" strokeWidth="1" />
                <line x1={lensMountX + lensBarrelLen} y1={plinthY + 19} x2={lensMountX + lensBarrelLen} y2={plinthY + 29} stroke="#525866" strokeWidth="1" />

                <text
                  x={rearMountX - 66}
                  y={plinthY + 41}
                  fontSize="9.5"
                  fontWeight="600"
                  fill="#334155"
                  fontFamily="JetBrains Mono, monospace"
                >
                  REAR: {backend.shortName.toUpperCase()}
                </text>
                <text
                  x={(rearMountX + frontStandardX) / 2}
                  y={plinthY + 41}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="#111315"
                  fontFamily="JetBrains Mono, monospace"
                >
                  FFD {activeLens.flangeFocalDistanceMm}MM · IC Ø{activeLens.imageCircleMm}MM
                </text>
                <text
                  x={Math.min(696, lensMountX + lensBarrelLen)}
                  y={plinthY + 41}
                  textAnchor="end"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="#1D4ED8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {activeLens.focalLengthMm}MM OPTIC
                </text>
              </g>
            )}
          </svg>

          {/* Compact Corner Studio Photo Quick-Switch Thumbnail */}
          {!compact && (
            <button
              type="button"
              onClick={() => setViewMode('photo')}
              title="点击切换为静物棚拍参考图"
              className="hidden sm:flex items-center gap-2 absolute right-3 bottom-3 p-1.5 pr-2.5 bg-white/95 backdrop-blur-sm border border-[#DEE2E6] hover:border-[#111315] rounded-[3px] shadow-sm transition-colors"
            >
              <img
                src={matchedPhoto.src}
                alt="静物棚拍缩略图"
                referrerPolicy="no-referrer"
                className="w-12 h-8 object-cover rounded-[2px] shrink-0"
              />
              <div className="text-left leading-tight">
                <div className="text-[10px] font-bold text-[#111315]">静物实拍参考</div>
                <div className="text-[9px] text-[#525866]">点击切换大图</div>
              </div>
            </button>
          )}
        </div>
      )}

      {/* Bottom Pairing Telemetry Strip */}
      <div className="px-3.5 sm:px-4 py-2 bg-[#F8F9FA] border-t border-[#DEE2E6] flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#525866]">
          <span className="font-semibold text-[#111315]">
            搭配：{camera.name}
          </span>
          <span>+ {activeLens.shortName}</span>
          <span>+ {backend.shortName}</span>
          {board && <span className="tabular-nums-mono">（{board.shortName}）</span>}
        </div>

        <div className="flex items-center gap-3 tabular-nums-mono shrink-0">
          {totalWeightGrams !== undefined && (
            <span className="text-[#525866]">
              整机 <strong className="text-[#111315]">{(totalWeightGrams / 1000).toFixed(2)} kg</strong>
            </span>
          )}
          {hasInterference ? (
            <span className="inline-flex items-center gap-1 font-semibold text-[#B91C1C]">
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              <span>存在干涉</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>实时合体预览</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
