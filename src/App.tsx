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
import { CameraMatrixSection } from './components/CameraMatrixSection';
import { RigConfiguratorSection } from './components/RigConfiguratorSection';
import { TechnicalSpecRadarSection } from './components/TechnicalSpecRadarSection';
import { ImageCircleSimulator } from './components/ImageCircleSimulator';
import { DepthOfFieldPreviewSection } from './components/DepthOfFieldPreviewSection';
import { PerspectiveAndPortabilitySection } from './components/PerspectiveAndPortabilitySection';
import { ComparisonDrawer, SavedKit } from './components/ComparisonDrawer';
import { MobileBottomNav } from './components/MobileBottomNav';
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

export default function App() {
  const [selectedCameraId, setSelectedCameraId] = useState<string>('arca-pico');
  const [selectedBackendId, setSelectedBackendId] = useState<BackendId>('cfv100c');
  const [selectedLensId, setSelectedLensId] = useState<string>('schneider-47-xl');
  const [selectedBoardId, setSelectedBoardId] = useState<string>('arca-b-flat');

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
    const el = document.getElementById('configurator');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#111315]">
      <Header savedCount={savedKits.length} onOpenComparison={() => setDrawerOpen(true)} />

      <main className="flex-1">
        <HeroSection
          selectedBackendId={selectedBackendId}
          onSelectBackend={setSelectedBackendId}
        />

        <CameraMatrixSection
          selectedBackendId={selectedBackendId}
          selectedCameraId={camera.id}
          onLoadCameraToRig={handleLoadCameraToRig}
          onLoadOfficialRig={handleLoadOfficialRig}
        />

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

        <TechnicalSpecRadarSection
          selectedCameraId={camera.id}
          onSelectCamera={handleSelectCamera}
        />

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
      </main>

      <footer className="border-t border-[#DEE2E6] bg-white pb-20 md:pb-0">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#525866]">
          <p>
            ArchTech Optics · 建筑摄影技术相机光学与机械选型参考（ALPA · Cambo · Arca-Swiss · Linhof）
          </p>
          <p className="tabular-nums-mono">
            数据基准：Hasselblad 43.8×32.9mm 100MP · 光学与法兰距公差以原厂实测接板为准
          </p>
        </div>
      </footer>

      <MobileBottomNav />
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
