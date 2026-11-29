import { useEffect, useMemo, useState } from 'react';
import {
  BACKENDS,
  BackendId,
  CAMERAS,
  LENS_BOARDS,
  LENSES,
} from './data/equipment';
import {
  AutoFixSuggestion,
  computeDepthOfFieldAndTilt,
  computeImageCircleCoverage,
  computeKitMetrics,
  computePerspectiveAndFOV,
  evaluateRigCompatibility,
  getAvailableBoards,
} from './utils/opticsEngine';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CameraMatrixSection, MatrixSubTab } from './components/CameraMatrixSection';
import { RigConfiguratorSection } from './components/RigConfiguratorSection';
import { TechnicalSpecRadarSection } from './components/TechnicalSpecRadarSection';
import { ImageCircleSimulator } from './components/ImageCircleSimulator';
import { DepthOfFieldPreviewSection } from './components/DepthOfFieldPreviewSection';
import { PerspectiveAndPortabilitySection } from './components/PerspectiveAndPortabilitySection';
import { ComparisonDrawer, SavedKit } from './components/ComparisonDrawer';
import { MobileBottomNav, MobileTabId } from './components/MobileBottomNav';
import { MobileHomeHub } from './components/MobileHomeHub';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEY = 'archtech_optics_saved_kits_v1';

const DEFAULT_SAVED_KITS: SavedKit[] = [
  {
    id: 'preset-pico-x2d-47',
    cameraId: 'arca-pico',
    backendId: 'x2d100c',
    lensId: 'schneider-47-xl',
    boardId: 'arca-b-rec10',
  },
  {
    id: 'preset-techno-cfv-35',
    cameraId: 'linhof-techno',
    backendId: 'cfv100c',
    lensId: 'schneider-35-xl',
    boardId: 'linhof-rec12',
  },
  {
    id: 'preset-alpa-cfv-47',
    cameraId: 'alpa-12-max',
    backendId: 'cfv100c',
    lensId: 'schneider-47-xl',
    boardId: 'alpa-sb17',
  },
];

function loadSavedKits(): SavedKit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVED_KITS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.slice(0, 4);
    return DEFAULT_SAVED_KITS;
  } catch {
    return DEFAULT_SAVED_KITS;
  }
}

function isMobileViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 768;
}

export default function App() {
  const [selectedCameraId, setSelectedCameraId] = useState<string>('arca-pico');
  const [selectedBackendId, setSelectedBackendId] = useState<BackendId>('cfv100c');
  const [selectedLensId, setSelectedLensId] = useState<string>('schneider-47-xl');
  const [selectedBoardId, setSelectedBoardId] = useState<string>('arca-b-flat');

  // Mobile PWA 4-Tab Navigation & Sub-View State (Desktop ignores these and renders full workbench)
  const [mobileTab, setMobileTab] = useState<MobileTabId>('home');
  const [catalogSubTab, setCatalogSubTab] = useState<MatrixSubTab>('official-charts');
  const [catalogChartCameraId, setCatalogChartCameraId] = useState<string>('arca-pico');
  const [mobileRigView, setMobileRigView] = useState<'configurator' | 'radar'>('configurator');
  const [mobileOpticsView, setMobileOpticsView] = useState<'simulator' | 'dof' | 'perspective'>(
    'simulator'
  );

  // Optical & perspective interactive state
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [shiftX, setShiftX] = useState<number>(0);
  const [shiftY, setShiftY] = useState<number>(12);
  const [lockToBodyLimits, setLockToBodyLimits] = useState<boolean>(true);
  const [customImageCircleMm, setCustomImageCircleMm] = useState<number | null>(null);
  const [distanceM, setDistanceM] = useState<number>(35);
  const [buildingHeightM, setBuildingHeightM] = useState<number>(45);

  // Depth of Field & Scheimpflug Tilt interactive state
  const [aperture, setAperture] = useState<number>(8);
  const [focusDistanceM, setFocusDistanceM] = useState<number>(12);
  const [cocMode, setCocMode] = useState<'standard' | 'pixel-100mp'>('pixel-100mp');
  const [tiltDeg, setTiltDeg] = useState<number>(0);
  const [cameraHeightM, setCameraHeightM] = useState<number>(1.6);

  // Comparison drawer & persistence
  const [savedKits, setSavedKits] = useState<SavedKit[]>(loadSavedKits);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedKits));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedKits]);

  // Trigger a resize pulse when switching into the Radar sub-view on mobile so Recharts recalculates cleanly
  useEffect(() => {
    if (mobileTab === 'rig' && mobileRigView === 'radar') {
      const id = window.setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 40);
      return () => window.clearTimeout(id);
    }
  }, [mobileTab, mobileRigView]);

  const scrollMobileToTop = () => {
    if (isMobileViewport()) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const selectMobileTab = (tab: MobileTabId) => {
    setMobileTab(tab);
    scrollMobileToTop();
  };

  const handleOpenCatalogSubTab = (subTab: MatrixSubTab, chartCameraId?: string) => {
    setCatalogSubTab(subTab);
    if (chartCameraId) {
      setCatalogChartCameraId(chartCameraId);
    }
    setMobileTab('catalog');
    scrollMobileToTop();
  };

  const handleOpenRigSubView = (view: 'configurator' | 'radar') => {
    setMobileRigView(view);
    setMobileTab('rig');
    scrollMobileToTop();
  };

  const handleOpenOpticsSubView = (view: 'simulator' | 'dof' | 'perspective') => {
    setMobileOpticsView(view);
    setMobileTab('optics');
    scrollMobileToTop();
  };

  const camera = useMemo(
    () => CAMERAS.find((c) => c.id === selectedCameraId) ?? CAMERAS[0],
    [selectedCameraId]
  );
  const backend = useMemo(
    () => BACKENDS.find((b) => b.id === selectedBackendId) ?? BACKENDS[0],
    [selectedBackendId]
  );
  const lens = useMemo(
    () => LENSES.find((l) => l.id === selectedLensId) ?? LENSES[0],
    [selectedLensId]
  );

  const availableBoards = useMemo(() => getAvailableBoards(camera, lens), [camera, lens]);

  const board = useMemo(() => {
    const found = availableBoards.find((b) => b.id === selectedBoardId);
    return found ?? availableBoards[0] ?? LENS_BOARDS[0];
  }, [availableBoards, selectedBoardId]);

  // Keep selectedBoardId realistic when camera or lens changes so physical interference is detected in real time
  const handleSelectCamera = (camId: string) => {
    setSelectedCameraId(camId);
    const nextCam = CAMERAS.find((c) => c.id === camId) ?? CAMERAS[0];
    const nextBoards = getAvailableBoards(nextCam, lens);
    // Default to the camera's standard flat/short-barrel board (for Copal #0) so users see real-time
    // collision alerts whenever a specialized recessed / Top-Hat / extension board is required.
    const standardBoard = nextBoards.find(
      (b) => b.category === 'flat' || b.category === 'short-barrel'
    );
    const chosen = standardBoard ?? nextBoards[0];
    if (chosen) setSelectedBoardId(chosen.id);
  };

  const handleSelectLens = (lensId: string) => {
    setSelectedLensId(lensId);
    setCustomImageCircleMm(null);
    const nextLens = LENSES.find((l) => l.id === lensId) ?? LENSES[0];
    const nextBoards = getAvailableBoards(camera, nextLens);
    // Keep currently mounted board if mechanically compatible (Copal #0 vs EF) to expose real-time collision risks
    const keepCurrent = nextBoards.find((b) => b.id === selectedBoardId);
    if (keepCurrent) return;
    const standardBoard = nextBoards.find(
      (b) => b.category === 'flat' || b.category === 'short-barrel'
    );
    const chosen = standardBoard ?? nextBoards[0];
    if (chosen) setSelectedBoardId(chosen.id);
  };

  const handleSelectLensAndOpenOptics = (lensId: string) => {
    handleSelectLens(lensId);
    handleOpenOpticsSubView('simulator');
  };

  const handleLoadScenario = (
    camId: string,
    nextBackendId: BackendId,
    lensId: string,
    boardId: string
  ) => {
    setSelectedCameraId(camId);
    setSelectedBackendId(nextBackendId);
    setSelectedLensId(lensId);
    setSelectedBoardId(boardId);
  };

  const handleLoadCameraToRig = (camId: string) => {
    handleSelectCamera(camId);
    if (isMobileViewport()) {
      handleOpenRigSubView('configurator');
      return;
    }
    const el = document.getElementById('configurator');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLoadOfficialRig = (
    camId: string,
    nextBackendId: BackendId,
    lensId: string,
    boardId: string
  ) => {
    handleLoadScenario(camId, nextBackendId, lensId, boardId);
    if (isMobileViewport()) {
      handleOpenRigSubView('configurator');
      return;
    }
    const el = document.getElementById('configurator');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleApplyAutoFix = (fix: AutoFixSuggestion) => {
    if (fix.actionType === 'switch-backend') {
      setSelectedBackendId(fix.targetId as BackendId);
    } else if (fix.actionType === 'switch-camera') {
      handleSelectCamera(fix.targetId);
    } else if (fix.actionType === 'switch-board') {
      setSelectedBoardId(fix.targetId);
    }
  };

  const compatibilityReport = useMemo(
    () => evaluateRigCompatibility(camera, backend, lens, board),
    [camera, backend, lens, board]
  );

  const coverage = useMemo(
    () =>
      computeImageCircleCoverage(
        lens,
        camera,
        orientation,
        shiftX,
        shiftY,
        lockToBodyLimits,
        customImageCircleMm
      ),
    [lens, camera, orientation, shiftX, shiftY, lockToBodyLimits, customImageCircleMm]
  );

  const effectiveAperture = useMemo(() => {
    const minF = parseFloat(lens.maxAperture.replace(/[^0-9.]/g, '')) || 5.6;
    return Math.max(aperture, minF);
  }, [aperture, lens.maxAperture]);

  const dofResult = useMemo(
    () =>
      computeDepthOfFieldAndTilt(
        lens,
        effectiveAperture,
        focusDistanceM,
        cocMode === 'pixel-100mp' ? 0.015 : 0.03,
        tiltDeg,
        cameraHeightM
      ),
    [lens, effectiveAperture, focusDistanceM, cocMode, tiltDeg, cameraHeightM]
  );

  const perspective = useMemo(
    () =>
      computePerspectiveAndFOV(
        lens,
        orientation,
        coverage.effectiveShiftY,
        distanceM,
        buildingHeightM
      ),
    [lens, orientation, coverage.effectiveShiftY, distanceM, buildingHeightM]
  );

  const kitMetrics = useMemo(
    () => computeKitMetrics(camera, backend, lens, board),
    [camera, backend, lens, board]
  );

  const currentKitSignature = `${camera.id}|${backend.id}|${lens.id}|${board.id}`;
  const isCurrentSaved = savedKits.some(
    (k) => `${k.cameraId}|${k.backendId}|${k.lensId}|${k.boardId}` === currentKitSignature
  );

  const handleSaveCurrentKit = () => {
    if (isCurrentSaved) {
      setDrawerOpen(true);
      return;
    }
    const newKit: SavedKit = {
      id: `kit-${Date.now()}`,
      cameraId: camera.id,
      backendId: backend.id,
      lensId: lens.id,
      boardId: board.id,
    };
    setSavedKits((prev) => (prev.length >= 4 ? [...prev.slice(1), newKit] : [...prev, newKit]));
    setDrawerOpen(true);
  };

  const handleRemoveKit = (id: string) => {
    setSavedKits((prev) => prev.filter((k) => k.id !== id));
  };

  const handleLoadKit = (kit: SavedKit) => {
    setSelectedCameraId(kit.cameraId);
    setSelectedBackendId(kit.backendId);
    setSelectedLensId(kit.lensId);
    setSelectedBoardId(kit.boardId);
    setDrawerOpen(false);
    if (isMobileViewport()) {
      handleOpenRigSubView('configurator');
      return;
    }
    const el = document.getElementById('configurator');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#111315]">
      <Header
        savedCount={savedKits.length}
        onOpenComparison={() => setDrawerOpen(true)}
        onMobileBrandClick={() => selectMobileTab('home')}
      />

      <main className="flex-1">
        {/* Mobile Tab 1: Native PWA Command Hub (Search + Backend Switch + Feature Directory) */}
        {mobileTab === 'home' && (
          <MobileHomeHub
            camera={camera}
            backend={backend}
            lens={lens}
            board={board}
            report={compatibilityReport}
            totalWeightGrams={kitMetrics.totalWeightGrams}
            selectedBackendId={selectedBackendId}
            onSelectBackend={setSelectedBackendId}
            onNavigateTab={selectMobileTab}
            onOpenCatalogSubTab={handleOpenCatalogSubTab}
            onOpenRigSubView={handleOpenRigSubView}
            onOpenOpticsSubView={handleOpenOpticsSubView}
            onLoadScenario={handleLoadScenario}
            onSelectLensAndOpenOptics={handleSelectLensAndOpenOptics}
          />
        )}

        {/* Desktop Hero Section (Mobile replaces tall Hero with MobileHomeHub) */}
        <div className="hidden md:block">
          <HeroSection
            selectedBackendId={selectedBackendId}
            onSelectBackend={setSelectedBackendId}
          />
        </div>

        {/* Mobile Tab 2: Camera & Lens Catalog / Desktop Section 01 */}
        <div className={mobileTab === 'catalog' ? 'block pb-20 md:pb-0' : 'hidden md:block'}>
          <CameraMatrixSection
            selectedBackendId={selectedBackendId}
            selectedCameraId={camera.id}
            activeSubTab={catalogSubTab}
            onChangeSubTab={setCatalogSubTab}
            selectedChartCameraId={catalogChartCameraId}
            onChangeChartCameraId={setCatalogChartCameraId}
            onLoadCameraToRig={handleLoadCameraToRig}
            onLoadOfficialRig={handleLoadOfficialRig}
          />
        </div>

        {/* Mobile Tab 3 Sub-Switcher: Configurator vs 4-Axis Radar */}
        {mobileTab === 'rig' && (
          <div className="md:hidden bg-white border-b border-[#DEE2E6] px-4 py-2.5">
            <div
              className="grid grid-cols-2 p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]"
              role="tablist"
              aria-label="装机与雷达子视图"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileRigView === 'configurator'}
                onClick={() => handleOpenRigSubView('configurator')}
                className={`min-h-[38px] text-xs font-semibold rounded-[2px] transition-colors ${
                  mobileRigView === 'configurator'
                    ? 'bg-[#111315] text-white'
                    : 'text-[#525866] active:text-[#111315]'
                }`}
              >
                装机与法兰距校验
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileRigView === 'radar'}
                onClick={() => handleOpenRigSubView('radar')}
                className={`min-h-[38px] text-xs font-semibold rounded-[2px] transition-colors ${
                  mobileRigView === 'radar'
                    ? 'bg-[#111315] text-white'
                    : 'text-[#525866] active:text-[#111315]'
                }`}
              >
                四维参数雷达对比
              </button>
            </div>
          </div>
        )}

        {/* Mobile Tab 3A / Desktop Section 02: Rig Configurator */}
        <div
          className={
            mobileTab === 'rig' && mobileRigView === 'configurator'
              ? 'block pb-20 md:pb-0'
              : 'hidden md:block'
          }
        >
          <RigConfiguratorSection
            camera={camera}
            backend={backend}
            lens={lens}
            board={board}
            availableBoards={availableBoards}
            report={compatibilityReport}
            totalWeightGrams={kitMetrics.totalWeightGrams}
            isCurrentSaved={isCurrentSaved}
            onSelectCamera={handleSelectCamera}
            onSelectBackend={setSelectedBackendId}
            onSelectLens={handleSelectLens}
            onSelectBoard={setSelectedBoardId}
            onApplyAutoFix={handleApplyAutoFix}
            onLoadScenario={handleLoadScenario}
            onSaveKit={handleSaveCurrentKit}
          />
        </div>

        {/* Mobile Tab 3B / Desktop Section 03: Technical Spec Radar */}
        <div
          className={
            mobileTab === 'rig' && mobileRigView === 'radar'
              ? 'block pb-20 md:pb-0'
              : 'hidden md:block'
          }
        >
          <TechnicalSpecRadarSection
            selectedCameraId={camera.id}
            onSelectCamera={handleSelectCamera}
          />
        </div>

        {/* Mobile Tab 4 Sub-Switcher: Image Circle / DoF & Tilt / Perspective */}
        {mobileTab === 'optics' && (
          <div className="md:hidden bg-white border-b border-[#DEE2E6] px-4 py-2.5 space-y-2">
            <div
              className="grid grid-cols-3 p-1 bg-[#F1F3F5] border border-[#DEE2E6] rounded-[3px]"
              role="tablist"
              aria-label="光学工具子视图"
            >
              {(
                [
                  { id: 'simulator', label: '像场余量' },
                  { id: 'dof', label: '景深与沙姆' },
                  { id: 'perspective', label: '透视与便携' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={mobileOpticsView === item.id}
                  onClick={() => handleOpenOpticsSubView(item.id)}
                  className={`min-h-[38px] text-xs font-semibold rounded-[2px] transition-colors ${
                    mobileOpticsView === item.id
                      ? 'bg-[#111315] text-white'
                      : 'text-[#525866] active:text-[#111315]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {/* Compact Active Rig Context Strip */}
            <div className="flex items-center justify-between gap-2 text-[11px] px-0.5">
              <span className="text-[#525866] truncate">
                当前方案：
                <strong className="text-[#111315] font-semibold">
                  {camera.name} · {lens.shortName}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => handleOpenRigSubView('configurator')}
                className="text-[#1D4ED8] font-semibold whitespace-nowrap shrink-0 py-1 px-1.5"
              >
                更换机身/镜头
              </button>
            </div>
          </div>
        )}

        {/* Mobile Tab 4A / Desktop Section 04: Image Circle Simulator */}
        <div
          className={
            mobileTab === 'optics' && mobileOpticsView === 'simulator'
              ? 'block pb-20 md:pb-0'
              : 'hidden md:block'
          }
        >
          <ImageCircleSimulator
            camera={camera}
            lens={lens}
            orientation={orientation}
            shiftX={shiftX}
            shiftY={shiftY}
            lockToBodyLimits={lockToBodyLimits}
            customImageCircleMm={customImageCircleMm}
            coverage={coverage}
            onSelectLens={handleSelectLens}
            onChangeOrientation={setOrientation}
            onChangeShift={(x, y) => {
              setShiftX(x);
              setShiftY(y);
            }}
            onToggleLock={() => setLockToBodyLimits((v) => !v)}
            onChangeCustomImageCircle={setCustomImageCircleMm}
          />
        </div>

        {/* Mobile Tab 4B / Desktop Section 05: Depth of Field & Scheimpflug */}
        <div
          className={
            mobileTab === 'optics' && mobileOpticsView === 'dof'
              ? 'block pb-20 md:pb-0'
              : 'hidden md:block'
          }
        >
          <DepthOfFieldPreviewSection
            camera={camera}
            lens={lens}
            aperture={effectiveAperture}
            focusDistanceM={focusDistanceM}
            cocMode={cocMode}
            tiltDeg={tiltDeg}
            cameraHeightM={cameraHeightM}
            dof={dofResult}
            onChangeAperture={setAperture}
            onChangeFocusDistance={setFocusDistanceM}
            onChangeCocMode={setCocMode}
            onChangeTiltDeg={setTiltDeg}
            onChangeCameraHeight={setCameraHeightM}
          />
        </div>

        {/* Mobile Tab 4C / Desktop Section 06: Perspective & Portability */}
        <div
          className={
            mobileTab === 'optics' && mobileOpticsView === 'perspective'
              ? 'block pb-20 md:pb-0'
              : 'hidden md:block'
          }
        >
          <PerspectiveAndPortabilitySection
            camera={camera}
            backend={backend}
            lens={lens}
            board={board}
            shiftY={coverage.effectiveShiftY}
            distanceM={distanceM}
            buildingHeightM={buildingHeightM}
            perspective={perspective}
            coverage={coverage}
            kitMetrics={kitMetrics}
            isCurrentSaved={isCurrentSaved}
            onChangeShiftY={(y) => setShiftY(y)}
            onChangeDistance={setDistanceM}
            onChangeBuildingHeight={setBuildingHeightM}
            onSaveKit={handleSaveCurrentKit}
            onOpenComparison={() => setDrawerOpen(true)}
          />
        </div>
      </main>

      <footer className="hidden md:block border-t border-[#DEE2E6] bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#525866]">
          <p>
            ArchTech Optics · 建筑摄影技术相机光学与机械选型参考（ALPA · Cambo · Arca-Swiss · Linhof）
          </p>
          <p className="tabular-nums-mono">
            数据基准：Hasselblad 43.8×32.9mm 100MP · 光学与法兰距公差以原厂实测接板为准
          </p>
        </div>
      </footer>

      <MobileBottomNav activeTab={mobileTab} onSelectTab={selectMobileTab} />
      <OfflineIndicator />

      <ComparisonDrawer
        isOpen={drawerOpen}
        savedKits={savedKits}
        onClose={() => setDrawerOpen(false)}
        onRemoveKit={handleRemoveKit}
        onLoadKit={handleLoadKit}
        onSaveCurrent={handleSaveCurrentKit}
        isCurrentSaved={isCurrentSaved}
      />
    </div>
  );
}
