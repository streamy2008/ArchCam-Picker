import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Wrench,
  BookmarkPlus,
  Check,
  ShieldAlert,
  X,
  ArrowRight,
  Zap,
} from 'lucide-react';
import {
  BACKENDS,
  BackendId,
  CAMERAS,
  CameraModel,
  DigitalBackend,
  LENSES,
  LensBoardOption,
  LensSpec,
} from '../data/equipment';
import { AutoFixSuggestion, RigCompatibilityReport } from '../utils/opticsEngine';
import { RigAssemblyVisualizer } from './RigAssemblyVisualizer';

interface RigConfiguratorSectionProps {
  camera: CameraModel;
  backend: DigitalBackend;
  lens: LensSpec;
  board: LensBoardOption;
  availableBoards: LensBoardOption[];
  report: RigCompatibilityReport;
  totalWeightGrams: number;
  isCurrentSaved: boolean;
  onSelectCamera: (id: string) => void;
  onSelectBackend: (id: BackendId) => void;
  onSelectLens: (id: string) => void;
  onSelectBoard: (id: string) => void;
  onApplyAutoFix: (fix: AutoFixSuggestion) => void;
  onLoadScenario: (
    camId: string,
    backendId: BackendId,
    lensId: string,
    boardId: string
  ) => void;
  onSaveKit: () => void;
}

export const RigConfiguratorSection: React.FC<RigConfiguratorSectionProps> = ({
  camera,
  backend,
  lens,
  board,
  availableBoards,
  report,
  totalWeightGrams,
  isCurrentSaved,
  onSelectCamera,
  onSelectBackend,
  onSelectLens,
  onSelectBoard,
  onApplyAutoFix,
  onLoadScenario,
  onSaveKit,
}) => {
  const currentSignature = `${camera.id}|${backend.id}|${lens.id}|${board.id}`;
  const [dismissedSignature, setDismissedSignature] = useState<string | null>(null);

  const interference = report.interferenceWarning;
  const hasInterference = Boolean(interference?.active);
  const showPopup = hasInterference && dismissedSignature !== currentSignature;

  useEffect(() => {
    if (!showPopup) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDismissedSignature(currentSignature);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPopup, currentSignature]);

  const recommendedBoardIds = new Set(
    (interference?.recommendedBoards ?? []).map((r) => r.board.id)
  );

  // Proportional SVG scale for Flange Focal Distance blueprint (0mm to 190mm mapped across 540px)
  const scaleMaxMm = Math.max(190, lens.flangeFocalDistanceMm + 16);
  const xStart = 76;
  const xTrackWidth = 540;
  const mmToX = (mm: number) => xStart + (Math.max(0, Math.min(scaleMaxMm, mm)) / scaleMaxMm) * xTrackWidth;

  const backendDepth =
    backend.id === 'x2d100c'
      ? backend.flangeDepthMm + backend.rearBodyProtrusionMm
      : backend.flangeDepthMm;
  const camBodyEndMm = backendDepth + camera.minMechanicalDrawMm;
  const effectiveMountMm = report.effectiveStackDepthMm;
  const lensFfdMm = lens.flangeFocalDistanceMm;

  const statusTone = hasInterference
    ? {
        text: 'text-[#B91C1C]',
        border: 'border-[#C8281E]',
        bg: 'bg-[#C8281E]/[0.06]',
        Icon: ShieldAlert,
      }
    : report.status === 'compatible'
    ? {
        text: 'text-[#15803D]',
        border: 'border-[#15803D]',
        bg: 'bg-[#15803D]/[0.05]',
        Icon: CheckCircle2,
      }
    : report.status === 'conditional'
    ? {
        text: 'text-[#B45309]',
        border: 'border-[#B45309]',
        bg: 'bg-[#B45309]/[0.05]',
        Icon: AlertTriangle,
      }
    : {
        text: 'text-[#B91C1C]',
        border: 'border-[#B91C1C]',
        bg: 'bg-[#B91C1C]/[0.05]',
        Icon: XCircle,
      };

  const StatusIcon = statusTone.Icon;

  const formatOffsetLabel = (offsetMm: number) => {
    if (offsetMm === 0) return '0 mm 平接板';
    if (offsetMm < 0) return `${offsetMm} mm 凹陷接板`;
    return `+${offsetMm} mm 前伸/延伸`;
  };

  return (
    <section id="configurator" className="border-b border-[#DEE2E6] bg-[#F8F9FA]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 md:py-14">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DEE2E6]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#525866]">
              02. 四元装机配置与法兰距干涉校验 · Camera × Backend × Lens × Board
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]">
              实时光路法兰距剖面与物理干涉诊断台
            </h2>
            <p className="text-sm text-[#525866] leading-relaxed">
              手动切换机身、哈苏后端、镜头与不同偏移量的接板/凹板/延伸筒，即时观测无穷远合焦净余量、皮腔压缩空间、佳能 TS-E 电子光圈需求与凹板人体工学提示。
            </p>
          </div>

          <button
            type="button"
            onClick={onSaveKit}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-[3px] border transition-colors duration-150 whitespace-nowrap shrink-0 self-start md:self-auto ${
              isCurrentSaved
                ? 'bg-white text-[#15803D] border-[#15803D]'
                : 'bg-[#111315] text-white border-[#111315] hover:bg-[#C8281E] hover:border-[#C8281E]'
            }`}
          >
            {isCurrentSaved ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>已加入对比清单</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>保存当前配置至对比清单（{totalWeightGrams.toLocaleString()} g）</span>
              </>
            )}
          </button>
        </div>

        {/* Real-Time Interference Quick Verification Strip */}
        <div className="pt-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#DEE2E6] pb-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#111315] mr-1">
              <Zap className="w-3.5 h-3.5 text-[#C8281E]" aria-hidden="true" />
              <span>典型物理干涉验证：</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setDismissedSignature(null);
                onLoadScenario('arca-pico', 'cfv100c', 'schneider-180-t', 'arca-b-flat');
              }}
              className="px-2.5 py-1.5 text-xs bg-white border border-[#DEE2E6] hover:border-[#C8281E] hover:text-[#B91C1C] rounded-[3px] transition-colors duration-150"
            >
              Arca Pico × 180mm T（短轨撞击）
            </button>
            <button
              type="button"
              onClick={() => {
                setDismissedSignature(null);
                onLoadScenario('alpa-12-plus', 'cfv100c', 'schneider-180-t', 'alpa-sb17');
              }}
              className="px-2.5 py-1.5 text-xs bg-white border border-[#DEE2E6] hover:border-[#C8281E] hover:text-[#B91C1C] rounded-[3px] transition-colors duration-150"
            >
              ALPA 12 PLUS × 180mm T（平板缺延伸筒）
            </button>
            <button
              type="button"
              onClick={() => {
                setDismissedSignature(null);
                onLoadScenario('linhof-mt-3000', 'cfv100c', 'schneider-35-xl', 'linhof-flat');
              }}
              className="px-2.5 py-1.5 text-xs bg-white border border-[#DEE2E6] hover:border-[#C8281E] hover:text-[#B91C1C] rounded-[3px] transition-colors duration-150"
            >
              Linhof MT3000 × 35mm XL（法兰距撞击）
            </button>
          </div>

          {hasInterference && (
            <button
              type="button"
              onClick={() => setDismissedSignature(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#C8281E] text-white rounded-[3px] hover:bg-[#A61E16] transition-colors duration-150 whitespace-nowrap"
            >
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              <span>查看实时干涉预警与换板建议</span>
            </button>
          )}
        </div>

        {/* Mobile-First Paired Camera + Lens Live Visual Stage */}
        <div className="lg:hidden pt-6">
          <RigAssemblyVisualizer
            camera={camera}
            backend={backend}
            lens={lens}
            board={board}
            hasInterference={hasInterference}
            interferenceBadge={interference?.shortBadge}
            totalWeightGrams={totalWeightGrams}
          />
        </div>

        {/* Asymmetric Split Console: Left 4-step Selector (420px) + Right Blueprint & Diagnostics */}
        <div className="pt-6 lg:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Control Column */}
          <div className="lg:col-span-5 space-y-6">
            {/* Step 1: Camera Selection */}
            <div
              className={`bg-white border p-5 space-y-3 transition-colors duration-150 ${
                hasInterference ? 'border-[#C8281E]/75' : 'border-[#DEE2E6]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="rig-camera-select" className="text-xs font-semibold text-[#111315]">
                  1. 技术相机机身（12 款可选）
                </label>
                <span
                  className={`text-[11px] tabular-nums-mono ${
                    hasInterference ? 'text-[#B91C1C] font-semibold' : 'text-[#525866]'
                  }`}
                >
                  {hasInterference
                    ? `✕ ${camera.brand} · 最小机械距 ${camera.minMechanicalDrawMm}mm`
                    : `${camera.brand} · ${camera.releaseYear} 年 · ${camera.weightGrams} g`}
                </span>
              </div>
              <select
                id="rig-camera-select"
                value={camera.id}
                onChange={(e) => onSelectCamera(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#F8F9FA] border border-[#DEE2E6] rounded-[3px] text-[#111315] focus:outline-none focus:border-[#111315]"
              >
                {(['ALPA', 'Cambo', 'Arca-Swiss', 'Linhof'] as const).map((brand) => (
                  <optgroup key={brand} label={brand}>
                    {CAMERAS.filter((c) => c.brand === brand).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}（{c.releaseYear} · {c.architectureLabel} · {c.weightGrams}g）
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <p className="text-xs text-[#525866] leading-snug">{camera.movementBreakdown}</p>
            </div>

            {/* Step 2: Digital Backend Selection */}
            <div className="bg-white border border-[#DEE2E6] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#111315]">2. 哈苏数字后端</span>
                <span className="text-[11px] tabular-nums-mono text-[#525866]">
                  43.8×32.9 mm · 100 MP
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {BACKENDS.map((b) => {
                  const active = b.id === backend.id;
                  const camSupports = camera.supportedBackends.includes(b.id);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onSelectBackend(b.id)}
                      className={`p-3 text-left border rounded-[3px] transition-colors duration-150 ${
                        active
                          ? 'bg-[#111315] text-white border-[#111315]'
                          : 'bg-[#F8F9FA] text-[#111315] border-[#DEE2E6] hover:border-[#111315]'
                      }`}
                    >
                      <div className="text-xs font-semibold">{b.shortName}</div>
                      <div
                        className={`text-[11px] mt-1 tabular-nums-mono ${
                          active
                            ? 'text-white/75'
                            : camSupports
                            ? 'text-[#15803D]'
                            : 'text-[#B91C1C]'
                        }`}
                      >
                        {camSupports ? `✓ 适配 · ${b.weightGrams}g` : '✕ 与当前机身不兼容'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Lens Selection (7 Specified Lenses) */}
            <div
              className={`bg-white border p-5 space-y-3 transition-colors duration-150 ${
                hasInterference && interference?.code !== 'backend-mount-collision'
                  ? 'border-[#C8281E]/75'
                  : 'border-[#DEE2E6]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#111315]">
                  3. 建筑镜头群（8 支指定焦段）
                </span>
                <span className="text-[11px] tabular-nums-mono text-[#525866]">
                  像场 Ø{lens.imageCircleMm}mm · FFD {lens.flangeFocalDistanceMm}mm
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {LENSES.map((l) => {
                  const active = l.id === lens.id;
                  const activeConflict =
                    active && hasInterference && interference?.code !== 'backend-mount-collision';
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => onSelectLens(l.id)}
                      className={`px-3 py-2 text-left border rounded-[3px] flex items-center justify-between gap-2 transition-colors duration-150 ${
                        activeConflict
                          ? 'bg-[#C8281E]/[0.08] border-[#C8281E] text-[#111315]'
                          : active
                          ? 'bg-[#1D4ED8]/[0.07] border-[#1D4ED8] text-[#111315]'
                          : 'bg-[#F8F9FA] border-[#DEE2E6] text-[#525866] hover:text-[#111315] hover:border-[#ADB5BD]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span
                          className={`text-xs font-semibold ${
                            activeConflict ? 'text-[#B91C1C]' : 'text-[#111315]'
                          }`}
                        >
                          {activeConflict ? '✕ ' : ''}
                          {l.shortName}
                        </span>
                        <span className="text-[11px] text-[#525866] ml-2">
                          {l.maxAperture} · 等效 {l.equiv35mmMm}mm
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="tabular-nums-mono text-[11px] font-bold text-[#C8281E] whitespace-nowrap">
                          闲鱼 {l.xianyuPriceLabel}
                        </div>
                        <div className="tabular-nums-mono text-[10px] text-[#525866] whitespace-nowrap">
                          Ø{l.imageCircleMm} / FFD {l.flangeFocalDistanceMm}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Lens Board / Barrel Selector (Crucial User Revision Feature!) */}
            <div
              className={`bg-white border p-5 space-y-3 transition-colors duration-150 ${
                hasInterference
                  ? 'border-2 border-[#C8281E] bg-[#C8281E]/[0.02]'
                  : 'border-[#DEE2E6]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-xs font-semibold ${
                    hasInterference ? 'text-[#B91C1C]' : 'text-[#111315]'
                  }`}
                >
                  4. 镜头接板 / 凹板 / 礼帽延伸板选型
                </span>
                <span
                  className={`text-[11px] tabular-nums-mono ${
                    hasInterference ? 'text-[#B91C1C] font-semibold' : 'text-[#525866]'
                  }`}
                >
                  偏移 {board.axialOffsetMm > 0 ? `+${board.axialOffsetMm}` : board.axialOffsetMm} mm
                </span>
              </div>

              {/* Inline Red Collision Alert Banner inside Step 4 */}
              {hasInterference && interference && (
                <div className="p-3 bg-[#C8281E]/[0.08] border border-[#C8281E] space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#B91C1C]">
                      <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>实时物理干涉：{interference.shortBadge}</span>
                    </div>
                    {!showPopup && (
                      <button
                        type="button"
                        onClick={() => setDismissedSignature(null)}
                        className="text-[11px] font-semibold text-[#B91C1C] underline underline-offset-2 shrink-0"
                      >
                        弹出换板建议
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#7F1D1D] leading-relaxed">
                    {interference.recommendedBoards.length > 0
                      ? '当前所选接板与机身/镜头存在物理撞击或限位冲突，请直接点击下方绿色标示的建议替换接板。'
                      : '当前后端与机身存在结构冲突，请查看右侧快捷修正或弹窗方案。'}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                {availableBoards.map((b, idx) => {
                  const active = b.id === board.id;
                  const isRecommended = idx === 0;
                  const isFixTarget = recommendedBoardIds.has(b.id);
                  const isActiveConflicting = active && hasInterference;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onSelectBoard(b.id)}
                      className={`w-full p-3 text-left border rounded-[3px] transition-colors duration-150 ${
                        isActiveConflicting
                          ? 'bg-[#C8281E]/[0.08] border-2 border-[#C8281E]'
                          : isFixTarget
                          ? 'bg-[#15803D]/[0.05] border-[#15803D] hover:bg-[#15803D]/[0.10]'
                          : active
                          ? 'bg-white border-[#111315]'
                          : 'bg-[#F8F9FA] border-[#DEE2E6] hover:border-[#111315]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold ${
                            isActiveConflicting ? 'text-[#B91C1C]' : 'text-[#111315]'
                          }`}
                        >
                          {isActiveConflicting ? '✕ ' : ''}
                          {b.shortName}
                          {isActiveConflicting ? (
                            <span className="ml-2 text-[11px] font-semibold text-[#B91C1C]">
                              · 存在物理撞击风险
                            </span>
                          ) : isFixTarget ? (
                            <span className="ml-2 text-[11px] font-semibold text-[#15803D]">
                              · ✓ 建议更换以消除干涉
                            </span>
                          ) : isRecommended ? (
                            <span className="ml-2 text-[11px] font-medium text-[#15803D]">
                              · 推荐匹配
                            </span>
                          ) : null}
                        </span>
                        <span className="tabular-nums-mono text-[11px] text-[#525866] whitespace-nowrap shrink-0">
                          {b.axialOffsetMm === 0
                            ? '0 mm 平板'
                            : b.axialOffsetMm < 0
                            ? `${b.axialOffsetMm} mm 凹陷`
                            : `+${b.axialOffsetMm} mm 前伸`}{' '}
                          · {b.weightGrams} g
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525866] mt-1 leading-snug">
                        {b.ergonomicNote}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Viewport: Live Assembled Camera + Lens Visual + Optical Blueprint & Diagnostics */}
          <div className="lg:col-span-7 space-y-6">
            {/* Desktop Live Paired Camera + Lens Studio Preview */}
            <div className="hidden lg:block">
              <RigAssemblyVisualizer
                camera={camera}
                backend={backend}
                lens={lens}
                board={board}
                hasInterference={hasInterference}
                interferenceBadge={interference?.shortBadge}
                totalWeightGrams={totalWeightGrams}
              />
            </div>

            {/* Status Banner */}
            <div className={`p-5 border ${statusTone.border} ${statusTone.bg} bg-white`}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <StatusIcon className={`w-5 h-5 shrink-0 ${statusTone.text}`} aria-hidden="true" />
                  <div>
                    <p className={`text-sm font-bold ${statusTone.text}`}>{report.statusLabel}</p>
                    <p className="text-xs text-[#525866] mt-0.5">
                      {camera.name} + {backend.shortName} + {lens.shortName} + {board.shortName}
                    </p>
                  </div>
                </div>

                <div className="flex items-baseline gap-5">
                  <div className="text-right">
                    <p className="text-[11px] text-[#525866]">无穷远后焦余量</p>
                    <p
                      className={`text-xl font-bold tabular-nums-mono ${
                        report.availableFlangeMarginMm >= 8
                          ? 'text-[#15803D]'
                          : report.availableFlangeMarginMm >= 0
                          ? 'text-[#B45309]'
                          : 'text-[#B91C1C]'
                      }`}
                    >
                      {report.availableFlangeMarginMm >= 0
                        ? `+${report.availableFlangeMarginMm}`
                        : report.availableFlangeMarginMm}
                      <span className="text-xs font-normal text-[#525866] ml-1">mm</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[#525866]">镜头标称 FFD</p>
                    <p className="text-xl font-bold tabular-nums-mono text-[#111315]">
                      {lens.flangeFocalDistanceMm}
                      <span className="text-xs font-normal text-[#525866] ml-1">mm</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* One-Click Auto-Fix Actions */}
              {report.autoFixes.length > 0 && (
                <div className="mt-4 pt-4 border-t border-[#DEE2E6] flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111315]">
                    <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>快捷修正：</span>
                  </span>
                  {report.autoFixes.map((fix, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => onApplyAutoFix(fix)}
                      className="px-3 py-1.5 text-xs font-medium bg-white text-[#111315] border border-[#111315] hover:bg-[#111315] hover:text-white rounded-[3px] transition-colors duration-150"
                    >
                      {fix.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Arca-Swiss Pico Official Hardware SKU & Calibration Quick-Reference (arca-swiss-magasin.com) */}
            {camera.id === 'arca-pico' && (
              <div className="border border-[#DEE2E6] bg-white p-4 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DEE2E6] pb-2">
                  <span className="font-bold text-[#111315]">
                    Arca-Swiss Pico 原厂配套 SKU 与精密操作核验（{backend.shortName}）
                  </span>
                  <span className="tabular-nums-mono text-[11px] text-[#15803D] font-semibold">
                    {backend.id === 'x2d100c'
                      ? '套装 010015 · 独立接环 010115 · 无反皮腔 010710'
                      : '套装 010029 · 独立接环 010229 · 后背皮腔 010720'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] text-[#525866] leading-relaxed">
                  <div>
                    <strong className="text-[#111315] block mb-0.5">标配双轨与双云台板</strong>
                    出厂已含 <span className="tabular-nums-mono text-[#111315]">10cm + 15cm</span> 单轨、3 支管状水平仪，以及 Classic 与 monoball®Fix 双快装板。
                  </div>
                  <div>
                    <strong className="text-[#111315] block mb-0.5">齿轮档位与前组 HDMI</strong>
                    后组移轴 ±20mm（每 <span className="tabular-nums-mono text-[#111315]">3mm</span> 定位），Micro-Orbix® ±10°（每 <span className="tabular-nums-mono text-[#111315]">1°</span> 定位）；前组 HDMI 口接 <span className="tabular-nums-mono text-[#111315]">010500</span> 控电子光圈。
                  </div>
                  <div>
                    <strong className="text-[#111315] block mb-0.5">浮动镜组与 R 口互通</strong>
                    ARCA 24/30/50mm 须先在导轨合焦无穷远并锁定止点卡位，再用镜身对焦；已有 R-Mount 镜头可配 <span className="tabular-nums-mono text-[#111315]">010907</span> 直转 Pico。
                  </div>
                </div>
              </div>
            )}

            {/* Proportional SVG Flange Focal Distance Cross-Section Blueprint */}
            <div
              className={`bg-white border transition-colors duration-150 ${
                hasInterference ? 'border-2 border-[#C8281E]' : 'border-[#DEE2E6]'
              }`}
            >
              <div
                className={`px-4 py-2.5 border-b flex items-center justify-between text-[11px] tabular-nums-mono ${
                  hasInterference
                    ? 'bg-[#C8281E] text-white border-[#C8281E]'
                    : 'bg-[#F1F3F5] text-[#525866] border-[#DEE2E6]'
                }`}
              >
                <span>
                  {hasInterference
                    ? 'COLLISION WARNING · 检测到物理干涉与撞击风险区域'
                    : 'OPTICAL AXIS CROSS-SECTION · FLANGE FOCAL DISTANCE CHAIN'}
                </span>
                <span>0 MM (SENSOR PLANE) → {scaleMaxMm.toFixed(0)} MM</span>
              </div>

              <div className="p-4 drafting-grid overflow-x-auto">
                <svg
                  viewBox="0 0 660 250"
                  className="w-full min-w-[540px] h-auto"
                  role="img"
                  aria-label="传感器至镜头法兰距轴向剖面示意图"
                >
                  <defs>
                    <pattern
                      id="collisionHatch"
                      width="8"
                      height="8"
                      patternTransform="rotate(45 0 0)"
                      patternUnits="userSpaceOnUse"
                    >
                      <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="8"
                        stroke="#C8281E"
                        strokeWidth="2.2"
                        strokeOpacity="0.48"
                      />
                    </pattern>
                  </defs>

                  {/* Optical Centerline */}
                  <line
                    x1={xStart - 20}
                    y1={122}
                    x2={xStart + xTrackWidth + 24}
                    y2={122}
                    stroke="#94A3B8"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />

                  {/* Millimeter Ruler Axis at Bottom */}
                  <line
                    x1={xStart}
                    y1={212}
                    x2={xStart + xTrackWidth}
                    y2={212}
                    stroke="#111315"
                    strokeWidth="1"
                  />
                  {[0, 20, 40, 60, 80, 100, 120, 140, 160, 180].map((tick) => {
                    if (tick > scaleMaxMm) return null;
                    const tx = mmToX(tick);
                    return (
                      <g key={tick}>
                        <line x1={tx} y1={212} x2={tx} y2={218} stroke="#111315" strokeWidth="1" />
                        <text
                          x={tx}
                          y={232}
                          textAnchor="middle"
                          fontSize="10"
                          fontFamily="IBM Plex Mono, monospace"
                          fill="#525866"
                        >
                          {tick}
                        </text>
                      </g>
                    );
                  })}
                  <text
                    x={xStart + xTrackWidth + 14}
                    y={232}
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#525866"
                  >
                    mm
                  </text>

                  {/* 1. Sensor Plane (X = 0mm) */}
                  <rect
                    x={xStart - 24}
                    y={64}
                    width={24}
                    height={116}
                    fill="#111315"
                    opacity={0.92}
                  />
                  <line
                    x1={xStart}
                    y1={42}
                    x2={xStart}
                    y2={212}
                    stroke="#1D4ED8"
                    strokeWidth="2"
                  />
                  <text
                    x={xStart}
                    y={32}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#1D4ED8"
                  >
                    SENSOR 0.0
                  </text>

                  {/* 2. Backend Flange Depth Block */}
                  <rect
                    x={xStart}
                    y={72}
                    width={Math.max(4, mmToX(backendDepth) - xStart)}
                    height={100}
                    fill={backend.id === 'x2d100c' ? '#C8281E' : '#1D4ED8'}
                    fillOpacity={0.14}
                    stroke={backend.id === 'x2d100c' ? '#C8281E' : '#1D4ED8'}
                    strokeWidth="1"
                  />
                  <text
                    x={(xStart + mmToX(backendDepth)) / 2}
                    y={119}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#111315"
                  >
                    {backend.id === 'cfv100c' ? 'CFV' : 'X2D'}
                  </text>
                  <text
                    x={(xStart + mmToX(backendDepth)) / 2}
                    y={132}
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#525866"
                  >
                    {backendDepth.toFixed(1)}
                  </text>

                  {/* 3. Camera Body / Bellows Minimum Compression Block */}
                  <rect
                    x={mmToX(backendDepth)}
                    y={78}
                    width={Math.max(4, mmToX(camBodyEndMm) - mmToX(backendDepth))}
                    height={88}
                    fill="#525866"
                    fillOpacity={0.12}
                    stroke="#525866"
                    strokeWidth="1"
                  />
                  {/* Bellows pleats decoration if bellows camera */}
                  {camera.architecture !== 'pancake' && (
                    <path
                      d={`M ${mmToX(backendDepth) + 4} 82 L ${mmToX(camBodyEndMm) - 4} 88 L ${mmToX(backendDepth) + 4} 96 L ${mmToX(camBodyEndMm) - 4} 104`}
                      fill="none"
                      stroke="#525866"
                      strokeWidth="0.75"
                      opacity={0.45}
                    />
                  )}

                  {/* 4. Lens Board / Recessed Cup / Extension Barrel Indicator */}
                  {board.axialOffsetMm !== 0 && (
                    <rect
                      x={Math.min(mmToX(camBodyEndMm), mmToX(effectiveMountMm))}
                      y={90}
                      width={Math.max(3, Math.abs(mmToX(effectiveMountMm) - mmToX(camBodyEndMm)))}
                      height={64}
                      fill={board.axialOffsetMm < 0 ? '#15803D' : '#B45309'}
                      fillOpacity={0.22}
                      stroke={board.axialOffsetMm < 0 ? '#15803D' : '#B45309'}
                      strokeWidth="1.2"
                    />
                  )}

                  {/* Effective Mechanical Mount Plane Line */}
                  <line
                    x1={mmToX(effectiveMountMm)}
                    y1={62}
                    x2={mmToX(effectiveMountMm)}
                    y2={188}
                    stroke="#111315"
                    strokeWidth="2"
                  />
                  <text
                    x={mmToX(effectiveMountMm)}
                    y={54}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontFamily="IBM Plex Mono, Noto Serif SC, Source Han Serif SC, serif"
                    fill="#111315"
                  >
                    接板面 {effectiveMountMm.toFixed(1)}mm
                  </text>

                  {/* 5. Target Lens Flange Focal Distance Plane */}
                  <line
                    x1={mmToX(lensFfdMm)}
                    y1={42}
                    x2={mmToX(lensFfdMm)}
                    y2={212}
                    stroke={report.infinityFocusPossible ? '#15803D' : '#C8281E'}
                    strokeWidth="2"
                    strokeDasharray="5 3"
                  />
                  {/* Lens optical schematic symbol at FFD */}
                  <ellipse
                    cx={mmToX(lensFfdMm)}
                    cy={122}
                    rx={6}
                    ry={34}
                    fill={report.infinityFocusPossible ? '#15803D' : '#C8281E'}
                    fillOpacity={0.14}
                    stroke={report.infinityFocusPossible ? '#15803D' : '#C8281E'}
                    strokeWidth="1.5"
                  />
                  <text
                    x={mmToX(lensFfdMm)}
                    y={32}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                    fill={report.infinityFocusPossible ? '#15803D' : '#C8281E'}
                  >
                    {lens.focalLengthMm}mm FFD {lensFfdMm}
                  </text>

                  {/* Margin Arrow between Mount Plane and Lens FFD */}
                  <line
                    x1={mmToX(effectiveMountMm)}
                    y1={196}
                    x2={mmToX(lensFfdMm)}
                    y2={196}
                    stroke={
                      hasInterference
                        ? '#C8281E'
                        : report.availableFlangeMarginMm >= 0
                        ? '#15803D'
                        : '#C8281E'
                    }
                    strokeWidth="2"
                  />
                  <text
                    x={(mmToX(effectiveMountMm) + mmToX(lensFfdMm)) / 2}
                    y={191}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, Noto Serif SC, Source Han Serif SC, serif"
                    fill={
                      hasInterference
                        ? '#C8281E'
                        : report.availableFlangeMarginMm >= 0
                        ? '#15803D'
                        : '#C8281E'
                    }
                  >
                    {report.availableFlangeMarginMm >= 0
                      ? `净余量 +${report.availableFlangeMarginMm}mm`
                      : `干涉差 ${report.availableFlangeMarginMm}mm`}
                  </text>

                  {/* Real-Time Hatched Red Physical Collision Zone Overlay */}
                  {hasInterference && interference && (() => {
                    const [spanStart, spanEnd] = interference.collisionSpanMm;
                    const x1 = mmToX(Math.min(spanStart, spanEnd));
                    const x2 = mmToX(Math.max(spanStart, spanEnd));
                    const boxW = Math.max(18, x2 - x1);
                    const centerX = Math.min(xStart + xTrackWidth - 52, Math.max(xStart + 52, x1 + boxW / 2));
                    return (
                      <g>
                        <rect
                          x={x1}
                          y={66}
                          width={boxW}
                          height={112}
                          fill="url(#collisionHatch)"
                          stroke="#C8281E"
                          strokeWidth="1.8"
                          strokeDasharray="4 2"
                        />
                        <rect
                          x={centerX - 58}
                          y={110}
                          width={116}
                          height={22}
                          fill="#C8281E"
                          rx={2}
                        />
                        <text
                          x={centerX}
                          y={124}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fontFamily="IBM Plex Mono, Noto Serif SC, Source Han Serif SC, serif"
                          fill="#FFFFFF"
                        >
                          ✕ 物理撞击/干涉区
                        </text>
                      </g>
                    );
                  })()}
                </svg>

                {/* Legend Row (Unboxed clean text) */}
                <div className="mt-2 pt-3 border-t border-[#DEE2E6] flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-[#525866]">
                  <span>
                    <strong className="text-[#1D4ED8]">蓝线</strong>：43.8×32.9mm 传感器平面
                  </span>
                  <span>
                    <strong className="text-[#111315]">黑实线</strong>：当前接板最小机械占位（含
                    {board.axialOffsetMm < 0
                      ? ` ${board.axialOffsetMm}mm 凹板缩进`
                      : board.axialOffsetMm > 0
                      ? ` +${board.axialOffsetMm}mm 延伸`
                      : ' 0mm 平板'}
                    ）
                  </span>
                  <span>
                    <strong className={report.infinityFocusPossible ? 'text-[#15803D]' : 'text-[#C8281E]'}>
                      虚线镜片
                    </strong>
                    ：镜头无穷远法兰距（必须在黑实线右侧方可合焦无穷远）
                  </span>
                </div>
              </div>
            </div>

            {/* Detailed Diagnostics List */}
            <div className="bg-white border border-[#DEE2E6] divide-y divide-[#DEE2E6]">
              {report.diagnostics.map((d, idx) => (
                <div key={idx} className="p-4 flex items-start gap-3">
                  {d.severity === 'ok' && (
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  {d.severity === 'warning' && (
                    <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  {d.severity === 'error' && (
                    <XCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold text-[#111315]">{d.title}</h4>
                    <p className="text-xs text-[#525866] leading-relaxed">{d.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Shutter Strategy & Required Accessory BOM */}
            <div className="grid grid-cols-1 md:grid-cols-2 border border-[#DEE2E6] bg-white divide-y md:divide-y-0 md:divide-x divide-[#DEE2E6]">
              <div className="p-5 space-y-2">
                <h4 className="text-xs font-semibold text-[#111315]">推荐快门触发策略</h4>
                <p className="text-xs text-[#525866] leading-relaxed">{report.shutterStrategy}</p>
                <p className="text-[11px] text-[#525866] pt-2 border-t border-[#DEE2E6]">
                  <strong className="text-[#111315]">LCC 校色建议：</strong>
                  {lens.lccNote}
                </p>
              </div>
              <div className="p-5 space-y-2">
                <h4 className="text-xs font-semibold text-[#111315]">装机必备接板与附件清单</h4>
                <ul className="space-y-1.5 text-xs text-[#525866]">
                  {report.requiredAccessories.map((item, i) => (
                    <li key={i} className="leading-snug">
                      · {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-Time Interference Alert Pop-Up Panel (Non-Blocking Dismissible Alert Dialog) */}
      {showPopup && interference && (
        <div
          role="alertdialog"
          aria-live="assertive"
          aria-labelledby="interference-alert-title"
          className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-[448px] bg-white border-2 border-[#C8281E] shadow-[0_18px_44px_rgba(17,19,21,0.22)]"
        >
          {/* Vermilion Header Bar */}
          <div className="bg-[#C8281E] text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-xs font-bold tracking-wide truncate">
                实时物理干涉预警 · COLLISION RISK
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDismissedSignature(currentSignature)}
              aria-label="关闭干涉预警弹窗"
              className="p-1 text-white/85 hover:text-white hover:bg-black/15 rounded-[2px] transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-4 space-y-3.5 max-h-[75vh] overflow-y-auto">
            {/* Active Conflicting Pair Summary */}
            <div className="px-3 py-2 bg-[#C8281E]/[0.06] border border-[#C8281E]/30 text-[11px] tabular-nums-mono text-[#7F1D1D] flex flex-wrap items-center justify-between gap-1">
              <span>
                {camera.name} × {lens.shortName}
              </span>
              <span className="font-semibold">当前：{board.shortName}</span>
            </div>

            <div className="space-y-1.5">
              <h3
                id="interference-alert-title"
                className="text-sm font-bold text-[#B91C1C] leading-snug"
              >
                {interference.title}
              </h3>
              <p className="text-xs text-[#525866] leading-relaxed">
                {interference.mechanicalReason}
              </p>
            </div>

            {/* Recommended Replacement Lens Boards */}
            {interference.recommendedBoards.length > 0 ? (
              <div className="space-y-2 pt-2 border-t border-[#DEE2E6]">
                <p className="text-[11px] font-semibold text-[#111315]">
                  建议更换以下接板类型以消除物理撞击：
                </p>
                <div className="space-y-2">
                  {interference.recommendedBoards.map(({ board: recBoard, reason }) => (
                    <div
                      key={recBoard.id}
                      className="p-3 bg-[#F8F9FA] border border-[#DEE2E6] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#111315]">{recBoard.name}</p>
                          <p className="text-[11px] tabular-nums-mono text-[#525866] mt-0.5">
                            {formatOffsetLabel(recBoard.axialOffsetMm)} · {recBoard.weightGrams} g ·{' '}
                            {recBoard.costTier}
                          </p>
                        </div>
                      </div>
                      <p className="text-[11px] text-[#525866] leading-relaxed">{reason}</p>
                      <button
                        type="button"
                        onClick={() => onSelectBoard(recBoard.id)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#111315] text-white hover:bg-[#C8281E] rounded-[3px] transition-colors duration-150"
                      >
                        <span>立即更换为 {recBoard.shortName}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : report.autoFixes.length > 0 ? (
              <div className="space-y-2 pt-2 border-t border-[#DEE2E6]">
                <p className="text-[11px] font-semibold text-[#111315]">
                  该冲突无法仅靠换接板解决，推荐以下硬件替换方案：
                </p>
                <div className="flex flex-col gap-2">
                  {report.autoFixes.map((fix, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onApplyAutoFix(fix)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#111315] text-white hover:bg-[#C8281E] rounded-[3px] transition-colors duration-150"
                    >
                      <span>{fix.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="pt-1 flex items-center justify-between text-[11px] text-[#525866]">
              <span>切换至安全接板后预警将自动解除</span>
              <button
                type="button"
                onClick={() => setDismissedSignature(currentSignature)}
                className="text-[#525866] hover:text-[#111315] underline underline-offset-2"
              >
                暂忽略（ESC）
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
