import React from 'react';
import { X, Trash2, ArrowUpRight, Plus } from 'lucide-react';
import {
  BACKENDS,
  CAMERAS,
  LENS_BOARDS,
  LENSES,
} from '../data/equipment';
import {
  computeImageCircleCoverage,
  computeKitMetrics,
  evaluateRigCompatibility,
} from '../utils/opticsEngine';

export interface SavedKit {
  id: string;
  cameraId: string;
  backendId: 'cfv100c' | 'x2d100c';
  lensId: string;
  boardId: string;
}

interface ComparisonDrawerProps {
  isOpen: boolean;
  savedKits: SavedKit[];
  onClose: () => void;
  onRemoveKit: (id: string) => void;
  onLoadKit: (kit: SavedKit) => void;
  onSaveCurrent: () => void;
  isCurrentSaved: boolean;
}

const SERIES_COLORS = ['#111315', '#C8281E', '#1D4ED8', '#15803D'];

export const ComparisonDrawer: React.FC<ComparisonDrawerProps> = ({
  isOpen,
  savedKits,
  onClose,
  onRemoveKit,
  onLoadKit,
  onSaveCurrent,
  isCurrentSaved,
}) => {
  if (!isOpen) return null;

  const resolvedKits = savedKits
    .map((kit) => {
      const camera = CAMERAS.find((c) => c.id === kit.cameraId);
      const backend = BACKENDS.find((b) => b.id === kit.backendId);
      const lens = LENSES.find((l) => l.id === kit.lensId);
      const board = LENS_BOARDS.find((b) => b.id === kit.boardId);
      if (!camera || !backend || !lens || !board) return null;

      const compat = evaluateRigCompatibility(camera, backend, lens, board);
      const metrics = computeKitMetrics(camera, backend, lens, board);
      const cov = computeImageCircleCoverage(lens, camera, 'landscape', 0, 0, true);
      const maxSafeRise = Math.min(camera.maxRiseMm, cov.maxOpticalRiseMm);

      return { kit, camera, backend, lens, board, compat, metrics, maxSafeRise };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const axes = [
    { key: 'portability' as const, label: '便携负重' },
    { key: 'usableRise' as const, label: '有效竖移' },
    { key: 'flangeHeadroom' as const, label: '法兰距宽容' },
    { key: 'planeControl' as const, label: '焦面俯仰' },
    { key: 'boardReuse' as const, label: '接板复用' },
  ];

  const cx = 160;
  const cy = 138;
  const rMax = 88;
  const ptAt = (idx: number, val: number) => {
    const rad = (-90 + idx * 72) * (Math.PI / 180);
    const r = (val / 100) * rMax;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="多套技术相机装机方案横向对比"
    >
      <div className="w-full max-w-4xl bg-[#F8F9FA] h-full overflow-y-auto border-l border-[#DEE2E6] flex flex-col">
        {/* Drawer Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#DEE2E6] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#111315]">
              多套技术相机装机方案对比清单（{resolvedKits.length}/4）
            </h2>
            <p className="text-xs text-[#525866] mt-0.5">
              并排核对机身、哈苏后端、镜头与接板方案的总重、法兰距余量、最大安全竖向移轴及五维雷达图。
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {!isCurrentSaved && resolvedKits.length < 4 && (
              <button
                type="button"
                onClick={onSaveCurrent}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#111315] text-white hover:bg-[#C8281E] rounded-[3px] whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>加入当前配置</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭方案对比抽屉"
              className="p-2 text-[#525866] hover:text-[#111315] border border-[#DEE2E6] bg-white rounded-[3px]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {resolvedKits.length === 0 ? (
            <div className="bg-white border border-[#DEE2E6] p-12 text-center space-y-3">
              <p className="text-sm font-medium text-[#111315]">尚未收藏装机方案</p>
              <p className="text-xs text-[#525866]">
                在「装机与校验」工作台选好机身、后端、镜头与接板后，点击「保存当前配置」即可加入此处进行最多 4 套横向对比。
              </p>
            </div>
          ) : (
            <>
              {/* Multi-Series 5-Axis Overlay Radar */}
              <div className="bg-white border border-[#DEE2E6] p-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-6 flex justify-center">
                  <svg
                    viewBox="0 0 320 276"
                    className="w-full max-w-[320px] h-auto"
                    role="img"
                    aria-label="多套装机方案五维能力叠加雷达图"
                  >
                    {[25, 50, 75, 100].map((lvl) => (
                      <polygon
                        key={lvl}
                        points={axes
                          .map((_, idx) => {
                            const p = ptAt(idx, lvl);
                            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                          })
                          .join(' ')}
                        fill="none"
                        stroke="#DEE2E6"
                        strokeWidth="1"
                      />
                    ))}

                    {axes.map((a, idx) => {
                      const out = ptAt(idx, 100);
                      const lbl = ptAt(idx, 122);
                      return (
                        <g key={a.key}>
                          <line x1={cx} y1={cy} x2={out.x} y2={out.y} stroke="#DEE2E6" strokeWidth="1" />
                          <text
                            x={lbl.x}
                            y={lbl.y}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fontSize="10.5"
                            fontWeight="500"
                            fill="#111315"
                          >
                            {a.label}
                          </text>
                        </g>
                      );
                    })}

                    {resolvedKits.map((item, sIdx) => {
                      const color = SERIES_COLORS[sIdx % SERIES_COLORS.length];
                      const pts = axes
                        .map((a, idx) => {
                          const p = ptAt(idx, item.metrics.radarScores[a.key]);
                          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                        })
                        .join(' ');
                      return (
                        <g key={item.kit.id}>
                          <polygon
                            points={pts}
                            fill={color}
                            fillOpacity={0.1}
                            stroke={color}
                            strokeWidth="2"
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Legend */}
                <div className="md:col-span-6 space-y-3">
                  <p className="text-xs font-semibold text-[#111315]">已叠加对比方案</p>
                  <div className="space-y-2.5">
                    {resolvedKits.map((item, sIdx) => {
                      const color = SERIES_COLORS[sIdx % SERIES_COLORS.length];
                      return (
                        <div
                          key={item.kit.id}
                          className="p-3 bg-[#F8F9FA] border border-[#DEE2E6] flex items-start justify-between gap-3"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className="inline-block w-2.5 h-2.5 shrink-0"
                                style={{ backgroundColor: color }}
                                aria-hidden="true"
                              />
                              <span className="text-xs font-semibold text-[#111315] truncate">
                                {item.camera.name} + {item.backend.shortName}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#525866] pl-4.5">
                              {item.lens.shortName} · {item.board.shortName}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                onLoadKit(item.kit);
                                onClose();
                              }}
                              title="载回主工作台"
                              className="p-1.5 text-[#525866] hover:text-[#111315] bg-white border border-[#DEE2E6] rounded-[2px]"
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveKit(item.kit.id)}
                              title="移除方案"
                              className="p-1.5 text-[#525866] hover:text-[#C8281E] bg-white border border-[#DEE2E6] rounded-[2px]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Side-by-Side Precision Tabular Matrix */}
              <div className="bg-white border border-[#DEE2E6] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs min-w-[640px]">
                  <thead>
                    <tr className="bg-[#F1F3F5] border-b border-[#DEE2E6] text-[#525866]">
                      <th className="py-3 px-4 w-36">核心参数维度</th>
                      {resolvedKits.map((item, idx) => (
                        <th key={item.kit.id} className="py-3 px-4 font-semibold text-[#111315]">
                          <span
                            className="inline-block w-2 h-2 mr-1.5"
                            style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                          />
                          方案 {idx + 1} · {item.camera.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DEE2E6]">
                    <tr>
                      <td className="py-3 px-4 text-[#525866]">机身 / 后端上市年份</td>
                      {resolvedKits.map((i) => (
                        <td key={i.kit.id} className="py-3 px-4 tabular-nums-mono text-[#111315]">
                          {i.camera.releaseYear} 年 · {i.backend.releaseYear} 年
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#525866]">后端与镜头</td>
                      {resolvedKits.map((i) => (
                        <td key={i.kit.id} className="py-3 px-4 text-[#111315]">
                          {i.backend.shortName} · {i.lens.shortName}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#525866]">镜头接板 / 偏移</td>
                      {resolvedKits.map((i) => (
                        <td key={i.kit.id} className="py-3 px-4 tabular-nums-mono text-[#111315]">
                          {i.board.shortName}（
                          {i.board.axialOffsetMm > 0
                            ? `+${i.board.axialOffsetMm}`
                            : i.board.axialOffsetMm}
                          mm）
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#525866]">装机校验结论</td>
                      {resolvedKits.map((i) => (
                        <td
                          key={i.kit.id}
                          className={`py-3 px-4 font-medium ${
                            i.compat.status === 'compatible'
                              ? 'text-[#15803D]'
                              : i.compat.status === 'conditional'
                              ? 'text-[#B45309]'
                              : 'text-[#B91C1C]'
                          }`}
                        >
                          {i.compat.statusLabel}（余量 {i.compat.availableFlangeMarginMm >= 0 ? '+' : ''}
                          {i.compat.availableFlangeMarginMm}mm）
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#525866]">最大安全竖移 (横拍)</td>
                      {resolvedKits.map((i) => (
                        <td key={i.kit.id} className="py-3 px-4 tabular-nums-mono font-semibold text-[#111315]">
                          +{i.maxSafeRise.toFixed(1)} mm
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#525866]">整机总重与评级</td>
                      {resolvedKits.map((i) => (
                        <td key={i.kit.id} className="py-3 px-4 tabular-nums-mono text-[#111315]">
                          <strong>{i.metrics.totalWeightGrams.toLocaleString()} g</strong> ·{' '}
                          {i.metrics.portabilityGrade}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#525866]">跨机接板复用度</td>
                      {resolvedKits.map((i) => (
                        <td key={i.kit.id} className="py-3 px-4 tabular-nums-mono text-[#111315]">
                          {i.board.crossBrandReuseScore} / 100
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
