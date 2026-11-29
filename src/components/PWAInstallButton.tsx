import React, { useState } from 'react';
import { Download, Share, PlusSquare, X, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Automatically hide when running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium bg-white text-[#111315] border border-[#DEE2E6] hover:border-[#111315] hover:bg-[#F1F3F5] transition-colors duration-150 rounded-[3px] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
        aria-label="安装 ArchTech Optics 应用到主屏幕"
      >
        <Download className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{isInstallable ? '安装应用' : '添加到桌面'}</span>
        <span className="sm:hidden">{isInstallable ? '安装' : '桌面版'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#111315]/50 backdrop-blur-[1px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white border-t sm:border border-[#DEE2E6] sm:rounded-[3px] p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#DEE2E6]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[3px] bg-[#111315] flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4 text-white" aria-hidden="true" />
                </div>
                <div>
                  <h3 id="pwa-guide-title" className="text-sm font-bold text-[#111315]">
                    安装 ArchTech Optics 到手机桌面
                  </h3>
                  <p className="text-[11px] text-[#525866] mt-0.5">
                    独立全屏运行 · 外拍无信号亦可离线查表与算像场
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 text-[#525866] hover:text-[#111315]"
                aria-label="关闭安装指引"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-xs text-[#111315] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-[2px] bg-[#F1F3F5] border border-[#DEE2E6] text-[#111315] font-bold tabular-nums-mono flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    在 iPhone / iPad 的 <strong>Safari 浏览器</strong>底部工具栏点击{' '}
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[2px] font-medium">
                      <Share className="w-3 h-3 text-[#1D4ED8]" aria-hidden="true" />
                      共享
                    </span>{' '}
                    按钮。
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-[2px] bg-[#F1F3F5] border border-[#DEE2E6] text-[#111315] font-bold tabular-nums-mono flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    向下滚动菜单并选择{' '}
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[2px] font-medium">
                      <PlusSquare className="w-3 h-3 text-[#111315]" aria-hidden="true" />
                      添加到主屏幕
                    </span>
                    ，点击右上角 <strong>添加</strong> 即可像原生 App 一样全屏启动。
                  </span>
                </li>
              </ol>
            ) : (
              <div className="space-y-3 text-xs text-[#525866] leading-relaxed">
                <div className="p-3 bg-[#F8F9FA] border border-[#DEE2E6] space-y-1">
                  <p className="font-semibold text-[#111315]">iOS Safari（iPhone / iPad）</p>
                  <p>
                    用 Safari 打开本应用链接 → 点击底部 <strong>共享</strong> 图标 → 选择{' '}
                    <strong>添加到主屏幕</strong>。
                  </p>
                </div>
                <div className="p-3 bg-[#F8F9FA] border border-[#DEE2E6] space-y-1">
                  <p className="font-semibold text-[#111315]">Android Chrome / Edge / 桌面浏览器</p>
                  <p>
                    在新标签页独立打开本应用链接后，点击浏览器右上角菜单或地址栏的{' '}
                    <strong>安装应用 / 添加到主屏幕</strong> 即可完成离线安装。
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 text-xs font-semibold bg-[#111315] text-white hover:bg-[#C8281E] rounded-[3px] transition-colors"
            >
              知道了
            </button>
          </div>
        </div>
      )}
    </>
  );
};
