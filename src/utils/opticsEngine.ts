import {
  CameraModel,
  CameraOfficialLensProfile,
  DigitalBackend,
  LensBoardOption,
  LensSpec,
  LENS_BOARDS,
  OFFICIAL_CAMERA_LENS_MATRIX,
  OfficialLensEntry,
} from '../data/equipment';

export type CompatibilityLevel = 'compatible' | 'conditional' | 'incompatible';

export interface AutoFixSuggestion {
  label: string;
  actionType: 'switch-backend' | 'switch-camera' | 'switch-board';
  targetId: string;
}

export interface InterferenceRecommendedBoard {
  board: LensBoardOption;
  reason: string;
}

export interface InterferenceWarning {
  active: boolean;
  level: 'critical' | 'high';
  code:
    | 'telephoto-short-rail-collision'
    | 'telephoto-recessed-collision'
    | 'pancake-missing-extension'
    | 'pancake-excess-extension'
    | 'bellows-tophat-wide-collision'
    | 'flange-collision'
    | 'bellows-crush'
    | 'backend-mount-collision';
  collisionPointMm: number;
  collisionSpanMm: [number, number];
  title: string;
  shortBadge: string;
  mechanicalReason: string;
  recommendedBoards: InterferenceRecommendedBoard[];
}

export interface RigCompatibilityReport {
  status: CompatibilityLevel;
  statusLabel: string;
  infinityFocusPossible: boolean;
  availableFlangeMarginMm: number; // Positive = can reach infinity with room; Negative = cannot reach infinity
  effectiveStackDepthMm: number; // Backend flange + camera min draw + board offset (+ X2D protrusion)
  maxDrawRequiredMm: number;
  bellowsOverstretched: boolean;
  shutterStrategy: string;
  requiredAccessories: string[];
  diagnostics: {
    severity: 'ok' | 'warning' | 'error';
    title: string;
    detail: string;
  }[];
  autoFixes: AutoFixSuggestion[];
  interferenceWarning: InterferenceWarning | null;
  officialSourceDomain: string;
  officialBackAdapter: string;
  officialLensEntry: OfficialLensEntry | null;
}

export interface ImageCircleResult {
  sensorW: number;
  sensorH: number;
  effectiveImageCircleMm: number;
  effectiveShiftX: number;
  effectiveShiftY: number;
  maxCornerRadiusMm: number;
  imageCircleRadiusMm: number;
  sweetSpotRadiusMm: number;
  radialMarginMm: number; // Positive = safe margin left before hard vignette; Negative = clipped
  sweetSpotMarginMm: number; // Positive = margin left inside 92% sweet spot
  remainingUpMm: number; // Usable extra Rise available from current position
  remainingDownMm: number; // Usable extra Fall available from current position
  remainingLeftMm: number; // Usable extra Left Shift available from current position
  remainingRightMm: number; // Usable extra Right Shift available from current position
  opticalRemainingUpMm: number;
  opticalRemainingDownMm: number;
  opticalRemainingLeftMm: number;
  opticalRemainingRightMm: number;
  mechRemainingUpMm: number;
  mechRemainingDownMm: number;
  mechRemainingLeftMm: number;
  mechRemainingRightMm: number;
  stitch2ShotHorizontal: {
    shiftEachSideMm: number;
    totalWidthMm: number;
    aspectRatioLabel: string;
    effectiveMegapixels: number;
    limitedBy: 'optical' | 'mechanical';
  };
  stitch2ShotVertical: {
    shiftUpMm: number;
    shiftDownMm: number;
    totalHeightMm: number;
    aspectRatioLabel: string;
    effectiveMegapixels: number;
    limitedBy: 'optical' | 'mechanical';
  };
  utilizationPct: number;
  zone: 'sweet-spot' | 'lcc-edge' | 'vignette-clip';
  zoneLabel: string;
  clippedCorners: string[];
  maxOpticalRiseMm: number;
  maxOpticalShiftMm: number;
  effectiveMaxRiseMm: number;
  effectiveMaxFallMm: number;
  effectiveMaxShiftMm: number;
  bottleneck: 'lens-circle' | 'camera-rail' | 'balanced';
  bottleneckLabel: string;
}

export interface DepthOfFieldResult {
  focalLengthMm: number;
  aperture: number;
  focusDistanceM: number;
  cocMm: number;
  tiltDeg: number;
  cameraHeightM: number;
  hyperfocalM: number;
  nearLimitM: number;
  farLimitM: number | null; // null represents Infinity (∞)
  totalDofM: number | null;
  frontSharePct: number;
  rearSharePct: number;
  airyDiskUm: number;
  diffractionStatus: 'optimal' | 'mild' | 'heavy';
  diffractionLabel: string;
  // Scheimpflug geometry
  hingeDistanceM: number | null; // J = f / sin(tilt)
  optimalGroundTiltDeg: number; // arcsin(f / cameraHeight) — pure flat ground plane
  optimalSceneTiltDeg: number; // Chebyshev minimax optimal tilt for 2.5m–45m architectural planes
  optimalSceneFocusM: number; // Optimal focus distance paired with optimalSceneTiltDeg
  optimalSceneRequiredAperture: number; // Minimum F-stop needed for all 3 planes sharp at optimal tilt
  wedgeHalfAngleDeg: number; // angular half-thickness of sharp wedge around tilted PoF
  wedgeDeltaTan: number; // exact Δ(tan α) = (N * c * J_mm) / f^2 for geometrically faithful SVG plotting
  planePitchDeg: number; // angle of tilted plane of focus relative to horizontal ground
  // Sample depth planes for real-time visual preview (blur in px: 0 = tack sharp)
  samplePlanes: {
    id: 'foreground' | 'midground' | 'background';
    label: string;
    distanceM: number;
    heightM: number;
    cocAtSensorMm: number;
    blurPx: number;
    isSharp: boolean;
  }[];
}

export interface PerspectiveResult {
  equiv35mm: number;
  horizontalFovDeg: number;
  verticalFovDeg: number;
  capturedHeightAtLevelMmShiftM: number; // building height visible from eye level (1.6m) up
  requiredTiltDegWithoutShift: number; // pitch up needed if shiftY = 0 to cover same top height
  keystoneCropLossPct: number; // estimated resolution lost when correcting tilt in post
  retainedMegapixelsPostCrop: number;
  shiftRetainedMegapixels: number;
  verticalRiseRatioPct: number; // shiftY / sensorH * 100
}

export interface KitMetrics {
  totalWeightGrams: number;
  breakdown: {
    camera: number;
    backend: number;
    lens: number;
    boardAndHardware: number;
  };
  portabilityGrade: '轻旅徒步级' | '城市建筑外拍级' | '车行脚架主力级' | '棚拍重载平台级';
  radarScores: {
    portability: number; // 0-100
    usableRise: number; // 0-100
    flangeHeadroom: number; // 0-100
    planeControl: number; // 0-100 (Tilt/Swing)
    boardReuse: number; // 0-100
  };
}

/**
 * Return all lens boards applicable to a given camera + lens, ordered with the recommended one first.
 */
export function getAvailableBoards(camera: CameraModel, lens: LensSpec): LensBoardOption[] {
  const isEF = lens.apertureControl === 'electronic-ef';
  const matches = LENS_BOARDS.filter((b) => {
    if (!b.compatibleCameraIds.includes(camera.id)) return false;
    return isEF ? b.supportsElectronicEF : b.supportsCopal0;
  });

  if (matches.length === 0) return [];

  // Score each board to place the best recommended board first
  const scoreBoard = (b: LensBoardOption): number => {
    let score = 50;
    if (isEF && b.supportsElectronicEF) score += 40;

    // For pancake cameras with long lenses (120 / 180mm), strongly prefer extension barrel
    if (camera.architecture === 'pancake') {
      if (lens.focalLengthMm >= 120 && b.category === 'extension-barrel') score += 60;
      if (lens.focalLengthMm < 120 && b.category === 'extension-barrel') score -= 80;
      if (lens.focalLengthMm < 120 && (b.category === 'flat' || b.category === 'short-barrel')) score += 40;
    } else {
      // Bellows cameras: short focal lengths (35mm / 47mm) prefer recessed boards;
      // 180mm on ultra-compact short-rail bodies (Pico / Actus) strongly prefers Top-Hat forward extension board
      if (lens.focalLengthMm <= 35 && b.category === 'recessed') {
        score += 55 + Math.abs(b.axialOffsetMm); // deeper recessed preferred on MT3000/Kardan
        if (camera.id === 'linhof-techno' && b.axialOffsetMm === -12) score += 20; // 12mm Comfort is sweet spot on Techno
      } else if (lens.focalLengthMm <= 50 && b.category === 'recessed') {
        score += 25;
      } else if (lens.focalLengthMm >= 180 && b.category === 'extension-barrel') {
        score += 75;
      } else if (lens.focalLengthMm < 120 && b.category === 'extension-barrel') {
        score -= 75;
      } else if (lens.focalLengthMm >= 90 && b.category === 'flat') {
        score += 45;
      } else if (lens.focalLengthMm >= 90 && b.category === 'recessed') {
        score -= 35;
      }
    }
    return score;
  };

  return [...matches].sort((a, b) => scoreBoard(b) - scoreBoard(a));
}

/**
 * Evaluate full 4-way compatibility (Camera × Backend × Lens × Lens Board)
 */
export function evaluateRigCompatibility(
  camera: CameraModel,
  backend: DigitalBackend,
  lens: LensSpec,
  board: LensBoardOption
): RigCompatibilityReport {
  const diagnostics: RigCompatibilityReport['diagnostics'] = [];
  const requiredAccessories: string[] = [];
  const autoFixes: AutoFixSuggestion[] = [];

  const isBackendSupported = camera.supportedBackends.includes(backend.id);
  const isEF = lens.apertureControl === 'electronic-ef';

  // Calculate effective minimum stack depth from sensor plane to lens flange
  // Backend depth + X2D grip/bayonet clearance (when on bellows) + camera min draw + board axial offset
  const backendStack =
    backend.id === 'x2d100c'
      ? backend.flangeDepthMm + backend.rearBodyProtrusionMm
      : backend.flangeDepthMm;

  // For pancake cameras, lens helical + board directly match FFD; extension barrel adds ~85mm
  let effectiveStackDepthMm = Number(
    (backendStack + camera.minMechanicalDrawMm + board.axialOffsetMm).toFixed(1)
  );
  // Keep physical stack positive for display
  if (effectiveStackDepthMm < 14) effectiveStackDepthMm = 14;

  let availableFlangeMarginMm = Number((lens.flangeFocalDistanceMm - effectiveStackDepthMm).toFixed(1));

  // Pancake cameras need extension barrels for >= 120mm lenses
  const pancakeMissingExtension =
    camera.architecture === 'pancake' &&
    lens.focalLengthMm >= 120 &&
    board.category !== 'extension-barrel';

  const pancakeExcessExtension =
    camera.architecture === 'pancake' &&
    lens.focalLengthMm < 120 &&
    board.category === 'extension-barrel';

  const bellowsOverstretched =
    camera.architecture !== 'pancake' &&
    lens.flangeFocalDistanceMm > camera.maxMechanicalDrawMm + Math.abs(Math.min(0, board.axialOffsetMm));

  let infinityFocusPossible = availableFlangeMarginMm >= 0 && !pancakeMissingExtension && !pancakeExcessExtension && !bellowsOverstretched;

  const officialProfile: CameraOfficialLensProfile | undefined = OFFICIAL_CAMERA_LENS_MATRIX.find(
    (p) => p.cameraId === camera.id
  );
  const officialLensEntry: OfficialLensEntry | null = officialProfile?.entries[lens.id] ?? null;
  const officialSourceDomain = officialProfile?.officialSourceDomain ?? '';
  const officialBackAdapter =
    backend.id === 'cfv100c'
      ? officialProfile?.officialCfvAdapter ?? `${camera.brand} 专用 Hasselblad V 口数字后背转接板`
      : officialProfile?.officialX2dAdapter ?? `${camera.brand} 专用 Hasselblad X 无反后组接环`;
  const officialStatusForBackend = officialLensEntry
    ? backend.id === 'cfv100c'
      ? officialLensEntry.cfvStatus
      : officialLensEntry.x2dStatus
    : null;

  // 1. Check Backend physical compatibility first
  if (!isBackendSupported) {
    diagnostics.push({
      severity: 'error',
      title: `${backend.shortName} 无原厂接口直装于 ${camera.name}`,
      detail: `${officialBackAdapter}。请切换为 CFV 100C 数字后背，或改用官方提供 XCD 卡口转接器的 Linhof Techno（001707）/ Arca-Swiss Pico（010115）/ Cambo Actus-XCD（AC-793）/ ALPA 12（HXD）。`,
    });
    autoFixes.push(
      { label: '切换后端为 CFV 100C', actionType: 'switch-backend', targetId: 'cfv100c' },
      { label: '改用 Linhof Techno（官方 001707 接 X2D）', actionType: 'switch-camera', targetId: 'linhof-techno' },
      { label: '改用 Arca-Swiss Pico（官方 010115 接 X2D）', actionType: 'switch-camera', targetId: 'arca-pico' },
      { label: '改用 Cambo Actus-XCD（官方 AC-793 接 X2D）', actionType: 'switch-camera', targetId: 'cambo-actus' }
    );
  } else {
    requiredAccessories.push(officialBackAdapter);
  }

  // Official manufacturer compatibility audit note
  if (isBackendSupported && officialLensEntry && officialStatusForBackend === 'unsupported') {
    diagnostics.push({
      severity: 'error',
      title: `官网适配表标注不支持（来源：${officialSourceDomain}）`,
      detail: `${backend.id === 'cfv100c' ? officialLensEntry.cfvNote : officialLensEntry.x2dNote} 官方接板/限制说明：${officialLensEntry.officialBoardSku}。`,
    });
  } else if (isBackendSupported && officialLensEntry) {
    diagnostics.push({
      severity: officialStatusForBackend === 'official' ? 'ok' : 'warning',
      title: `官网核验：${
        officialStatusForBackend === 'official' ? '原厂认证支持' : '原厂条件支持'
      }（${officialSourceDomain}）`,
      detail: `${backend.id === 'cfv100c' ? officialLensEntry.cfvNote : officialLensEntry.x2dNote} 官方指定接板：${officialLensEntry.officialBoardSku}。`,
    });
  }

  // 2. Check Flange Focal Distance & Infinity Focus
  if (isBackendSupported) {
    if (pancakeMissingExtension) {
      diagnostics.push({
        severity: 'error',
        title: `平板机身缺少长焦延伸镜筒（${lens.focalLengthMm}mm 无法合焦）`,
        detail: `${lens.shortName} 法兰距达 ${lens.flangeFocalDistanceMm}mm，在无皮腔的 ${camera.name} 上使用标准镜板无法拉长焦距，必须换装长焦延伸镜筒（+85mm Spacer/Long Barrel）。`,
      });
      const extBoard = LENS_BOARDS.find(
        (b) => b.compatibleCameraIds.includes(camera.id) && b.category === 'extension-barrel'
      );
      if (extBoard) {
        autoFixes.push({
          label: `切换为 ${extBoard.shortName}`,
          actionType: 'switch-board',
          targetId: extBoard.id,
        });
      }
    } else if (pancakeExcessExtension) {
      diagnostics.push({
        severity: 'error',
        title: `当前选用了长焦延伸筒（${lens.focalLengthMm}mm 无法合焦无穷远）`,
        detail: `延伸筒额外增加 +${board.axialOffsetMm}mm 轴向距离，导致 ${lens.shortName}（FFD ${lens.flangeFocalDistanceMm}mm）只能极近距微距成像。请换回标准镜板/短镜筒。`,
      });
      const stdBoard = LENS_BOARDS.find(
        (b) =>
          b.compatibleCameraIds.includes(camera.id) &&
          (b.category === 'flat' || b.category === 'short-barrel')
      );
      if (stdBoard) {
        autoFixes.push({
          label: `换回 ${stdBoard.shortName}`,
          actionType: 'switch-board',
          targetId: stdBoard.id,
        });
      }
    } else if (availableFlangeMarginMm < 0) {
      if (backend.id === 'x2d100c' && isEF) {
        diagnostics.push({
          severity: 'error',
          title: `X2D + 皮腔叠加超限（净余量 ${availableFlangeMarginMm}mm，无法合焦无穷远）`,
          detail: `佳能 TS-E 法兰距为 44.0mm，而 X2D 机身喉口与皮腔后组最小占位约 ${effectiveStackDepthMm}mm。实战建议：绕过技术相机皮腔，直接通过 EF-XCD 电子转接环将佳能 TS-E 装在 X2D 上使用镜头自带 ±12mm 移轴；或改用 CFV 100C 后背。`,
        });
        autoFixes.push({
          label: '改用 CFV 100C 后背以匹配技术相机',
          actionType: 'switch-backend',
          targetId: 'cfv100c',
        });
      } else if (backend.id === 'x2d100c' && lens.focalLengthMm <= 47) {
        const deeperBoard = LENS_BOARDS.find(
          (b) =>
            b.compatibleCameraIds.includes(camera.id) &&
            b.supportsCopal0 &&
            b.axialOffsetMm < board.axialOffsetMm
        );
        diagnostics.push({
          severity: 'error',
          title: `后焦空间不足（净余量 ${availableFlangeMarginMm}mm，无穷远合焦受限）`,
          detail: `X2D 100C 机身喉口与后组接环总占位约 ${backendStack.toFixed(1)}mm，叠加 ${camera.name} 最小压缩距后超出 ${lens.shortName} 的 ${lens.flangeFocalDistanceMm}mm 法兰距。${
            deeperBoard
              ? `可尝试换装 ${deeperBoard.shortName}（${deeperBoard.axialOffsetMm}mm）释放后焦。`
              : '该组合在 X2D 上存在物理限制，建议改用 CFV 100C 后背或换用 47mm/90mm 以上焦段。'
          }`,
        });
        if (deeperBoard) {
          autoFixes.push({
            label: `换装 ${deeperBoard.shortName}`,
            actionType: 'switch-board',
            targetId: deeperBoard.id,
          });
        }
        autoFixes.push({
          label: '切换后端为 CFV 100C',
          actionType: 'switch-backend',
          targetId: 'cfv100c',
        });
      } else {
        const recessedBoard = LENS_BOARDS.find(
          (b) =>
            b.compatibleCameraIds.includes(camera.id) &&
            b.supportsCopal0 &&
            b.axialOffsetMm < board.axialOffsetMm
        );
        diagnostics.push({
          severity: 'error',
          title: `当前接板法兰距余量不足（${availableFlangeMarginMm}mm）`,
          detail: `使用 ${board.shortName} 时最小结构距离（${effectiveStackDepthMm}mm）大于 ${lens.shortName} 法兰距（${lens.flangeFocalDistanceMm}mm），无法达到无穷远合焦。${
            recessedBoard ? `请切换为 ${recessedBoard.shortName} 向内缩进释放后焦。` : ''
          }`,
        });
        if (recessedBoard) {
          autoFixes.push({
            label: `改用 ${recessedBoard.shortName}（释放后焦）`,
            actionType: 'switch-board',
            targetId: recessedBoard.id,
          });
        }
      }
    } else if (availableFlangeMarginMm < 8 && camera.architecture !== 'pancake') {
      const deeperBoard = LENS_BOARDS.find(
        (b) =>
          b.compatibleCameraIds.includes(camera.id) &&
          b.supportsCopal0 &&
          b.axialOffsetMm < board.axialOffsetMm
      );
      diagnostics.push({
        severity: 'warning',
        title: `皮腔极度压缩（仅剩 ${availableFlangeMarginMm}mm 净余量）`,
        detail: `虽可勉强合焦无穷远，但标准褶皱皮腔会被压死从而显著限制 Rise / Shift 移轴行程。必须换装广角袋式皮腔（Wide-angle Bag Bellows）${
          deeperBoard ? `，并强烈推荐改用 ${deeperBoard.shortName} 解放皮腔弹性` : ''
        }。`,
      });
      requiredAccessories.push('广角袋式皮腔（Wide-angle Bag Bellows）');
      if (deeperBoard) {
        autoFixes.push({
          label: `升级为 ${deeperBoard.shortName}`,
          actionType: 'switch-board',
          targetId: deeperBoard.id,
        });
      }
    } else {
      diagnostics.push({
        severity: 'ok',
        title: `法兰距与无穷远合焦校验通过（净余量 +${availableFlangeMarginMm}mm）`,
        detail: `${lens.shortName}（FFD ${lens.flangeFocalDistanceMm}mm）配合 ${board.shortName} 在 ${camera.name} + ${backend.shortName} 上拥有充裕后焦余量，可顺利完成建筑无穷远及近景精准合焦。`,
      });
    }
  }

  // 3. Lens Board ergonomics, electronic aperture & long barrel advisories
  requiredAccessories.push(board.name);

  if (board.category === 'recessed') {
    diagnostics.push({
      severity: board.axialOffsetMm <= -20 ? 'warning' : 'ok',
      title: `凹陷接板工程提示（${board.axialOffsetMm}mm）`,
      detail: board.ergonomicNote,
    });
    requiredAccessories.push('90° 弯头机械快门线 / 延长拨杆');
  }

  if (board.category === 'extension-barrel' && !pancakeExcessExtension) {
    diagnostics.push({
      severity: 'warning',
      title: '长焦延伸镜筒重心与防微震提示',
      detail: `平板机搭配 ${lens.focalLengthMm}mm 需叠加 +${board.axialOffsetMm}mm 延伸镜筒（增重 ${board.weightGrams}g），整机前伸显著；建议启用电子快门或 2 秒定时曝光，并选用高承重齿轮云台。`,
    });
  }

  if (isEF && isBackendSupported) {
    diagnostics.push({
      severity: 'warning',
      title: '佳能 TS-E 电子光圈与像场上限提示',
      detail: `佳能 TS-E 镜头无机械光圈环且无镜间快门，必须依靠 ${board.shortName} 独立供电调节光圈，并使用 ${backend.shortName} 电子快门拍摄；67.2mm 像场在 44×33mm 画幅上建议将移轴控制在 ±6~8mm 内。`,
    });
    requiredAccessories.push('独立供电 EF 电子光圈控制盒（含锂电池）');
  }

  if (backend.id === 'x2d100c' && isBackendSupported) {
    diagnostics.push({
      severity: 'warning',
      title: 'X2D 100C 机身手柄间隙与快门模式提示',
      detail: `${camera.x2dAdapterNote || backend.gripInterferenceNote} 拍摄时需将 X2D 切换至电子快门（E-Shutter）并关闭 IBIS 防抖（脚架状态）。`,
    });
  }

  if (camera.id === 'arca-pico' && lens.focalLengthMm >= 180) {
    requiredAccessories.push('切换使用 Arca-Swiss Pico 套装自带的 15cm 单轨（原厂标配含 10cm & 15cm 双单轨）');
    if (board.category !== 'extension-barrel') {
      diagnostics.push({
        severity: 'error',
        title: '物理撞击预警：Arca-Swiss Pico 短法兰距框体搭配 180mm T 缺少礼帽前伸接板',
        detail:
          'Arca-Swiss Pico 原厂套装已标配 10cm 与 15cm 双单轨，但 L 型紧凑磁吸皮腔空间有限。直接以平接板或凹板挂载 180mm T（FFD 173.2mm）将导致后镜组与皮腔/L 型框体发生物理挤压撞击，并在移轴或满轨对焦时触碰限位端。请切换套装自带的 15cm 单轨并换装 B-Mount +45mm 礼帽前伸接板（Top-Hat）。',
      });
    } else {
      diagnostics.push({
        severity: 'ok',
        title: '已启用 +45mm 礼帽前伸板：180mm T 后组撞击风险已消除',
        detail:
          'B-Mount +45mm Top-Hat 接板已将 180mm T 镜组安全前移，消除后镜组与皮腔折褶/L 型框体的物理撞击风险；请确认已安装套装自带的 15cm 单轨以获得充裕近摄行程。',
      });
    }
  }

  if (camera.id === 'cambo-actus' && lens.focalLengthMm >= 180 && board.category !== 'extension-barrel') {
    diagnostics.push({
      severity: 'error',
      title: '物理撞击预警：Cambo Actus 紧凑短轨搭配 180mm T 存在后组干涉与过伸风险',
      detail:
        '180mm T（FFD 173.2mm）在 Cambo Actus 紧凑导轨上使用平接板/凹板会导致后镜组顶压皮腔前框并逼近导轨机械极限，存在移轴撞击风险。建议更换为 ACB +40mm 礼帽式长焦前伸接板（Top-Hat）。',
    });
  }

  if (lens.lccAdvisory === 'high' && isBackendSupported) {
    requiredAccessories.push('乳白色亚克力 LCC 校准板（大移轴必备）');
  }

  // 4. Real-Time Physical Interference Warning Engine
  const camBoards = getAvailableBoards(camera, lens);
  const findBoards = (predicate: (b: LensBoardOption) => boolean) =>
    camBoards.filter((b) => b.id !== board.id && predicate(b));

  let interferenceWarning: InterferenceWarning | null = null;

  const isCompactShortRailBellows = camera.id === 'arca-pico' || camera.id === 'cambo-actus';
  const bellowsTopHatOnWide =
    camera.architecture !== 'pancake' &&
    board.category === 'extension-barrel' &&
    lens.focalLengthMm <= 90;
  const telephotoRecessedCollision =
    camera.architecture !== 'pancake' &&
    lens.focalLengthMm >= 90 &&
    board.category === 'recessed';
  const compactTelephotoCollision =
    isBackendSupported &&
    isCompactShortRailBellows &&
    lens.focalLengthMm >= 180 &&
    board.axialOffsetMm <= 0;

  if (!isBackendSupported) {
    interferenceWarning = {
      active: true,
      level: 'critical',
      code: 'backend-mount-collision',
      collisionPointMm: Number((backendStack / 2).toFixed(1)),
      collisionSpanMm: [0, Number(backendStack.toFixed(1))],
      title: `后端卡口物理冲突：${backend.shortName} 无法安装于 ${camera.name}`,
      shortBadge: '后端机械撞击',
      mechanicalReason: `${backend.name} 为带深握柄的一体式 XCD 无反机身，与 ${camera.name} 的纯数字后背接口存在刚性结构干涉，无法物理锁紧。`,
      recommendedBoards: [],
    };
  } else if (compactTelephotoCollision) {
    const topHats = findBoards((b) => b.category === 'extension-barrel');
    const recommendedBoards: InterferenceRecommendedBoard[] = topHats.map((b) => ({
      board: b,
      reason: `将 180mm T 光学后组安全前移 +${b.axialOffsetMm}mm，彻底避开短法兰距紧凑皮腔与 L 型框体撞击，同时释放导轨伸展余量。`,
    }));
    if (topHats[0]) {
      autoFixes.unshift({
        label: `立即换装 ${topHats[0].shortName}（消除撞击）`,
        actionType: 'switch-board',
        targetId: topHats[0].id,
      });
    }
    const colStart = Math.max(backendStack, effectiveStackDepthMm - 14);
    const colEnd = Math.min(lens.flangeFocalDistanceMm, effectiveStackDepthMm + 22);
    interferenceWarning = {
      active: true,
      level: 'critical',
      code: 'telephoto-short-rail-collision',
      collisionPointMm: Number(effectiveStackDepthMm.toFixed(1)),
      collisionSpanMm: [Number(colStart.toFixed(1)), Number(colEnd.toFixed(1))],
      title: `物理撞击预警：${lens.shortName} 与短法兰距机身 ${camera.name} 产生干涉风险`,
      shortBadge: '长焦前组/皮腔撞击风险',
      mechanicalReason: `${lens.name}（FFD ${lens.flangeFocalDistanceMm}mm）体积与后镜组突出量大，在 ${camera.name} 超紧凑短法兰距框架上使用 ${board.shortName}（${board.axialOffsetMm}mm）会导致后镜组压迫磁吸/窄口皮腔折褶，并在大行程移轴或满轨对焦时与框架/导轨止点发生物理撞击。`,
      recommendedBoards,
    };
  } else if (pancakeMissingExtension) {
    const extBoards = findBoards((b) => b.category === 'extension-barrel');
    interferenceWarning = {
      active: true,
      level: 'critical',
      code: 'pancake-missing-extension',
      collisionPointMm: Number(effectiveStackDepthMm.toFixed(1)),
      collisionSpanMm: [
        Number(effectiveStackDepthMm.toFixed(1)),
        Number(Math.min(lens.flangeFocalDistanceMm, effectiveStackDepthMm + 48).toFixed(1)),
      ],
      title: `短法兰距平板机冲突：${lens.shortName} 在 ${camera.name} 上缺少长焦延伸筒`,
      shortBadge: '缺少长焦延伸筒',
      mechanicalReason: `${camera.name} 为超薄短法兰距平板机身（最小占位仅 ${camera.minMechanicalDrawMm}mm），直接安装 ${board.shortName} 无法匹配 ${lens.shortName} 的 ${lens.flangeFocalDistanceMm}mm 法兰距，不仅无法合焦无穷远，后镜组也存在顶碰机身后背遮光框的物理风险。`,
      recommendedBoards: extBoards.map((b) => ({
        board: b,
        reason: `补足 +${b.axialOffsetMm}mm 轴向法兰距，确保 ${lens.focalLengthMm}mm 后镜组远离后背遮光框并恢复无穷远合焦。`,
      })),
    };
  } else if (pancakeExcessExtension) {
    const stdBoards = findBoards((b) => b.category === 'flat' || b.category === 'short-barrel');
    interferenceWarning = {
      active: true,
      level: 'critical',
      code: 'pancake-excess-extension',
      collisionPointMm: Number(lens.flangeFocalDistanceMm.toFixed(1)),
      collisionSpanMm: [
        Number(lens.flangeFocalDistanceMm.toFixed(1)),
        Number(effectiveStackDepthMm.toFixed(1)),
      ],
      title: `延伸筒过长干涉：${board.shortName} 超出 ${lens.shortName} 法兰距`,
      shortBadge: '延伸筒超限',
      mechanicalReason: `当前长焦延伸筒额外增加 +${board.axialOffsetMm}mm，使机械安装面（${effectiveStackDepthMm}mm）远超 ${lens.shortName} 标称法兰距（${lens.flangeFocalDistanceMm}mm），完全无法对焦建筑无穷远。`,
      recommendedBoards: stdBoards.map((b) => ({
        board: b,
        reason: `恢复 0mm 基准法兰面，立即释放 ${lens.shortName} 无穷远对焦与全向移轴空间。`,
      })),
    };
  } else if (bellowsTopHatOnWide) {
    const replacements = findBoards((b) =>
      lens.focalLengthMm <= 47 ? b.category === 'recessed' || b.category === 'flat' : b.category === 'flat'
    );
    interferenceWarning = {
      active: true,
      level: 'critical',
      code: 'bellows-tophat-wide-collision',
      collisionPointMm: Number(lens.flangeFocalDistanceMm.toFixed(1)),
      collisionSpanMm: [
        Number(Math.min(lens.flangeFocalDistanceMm, effectiveStackDepthMm).toFixed(1)),
        Number(Math.max(lens.flangeFocalDistanceMm, effectiveStackDepthMm).toFixed(1)),
      ],
      title: `礼帽前伸板焦段错配：${board.shortName} 导致 ${lens.shortName} 无法后退合焦`,
      shortBadge: '前伸板过长冲突',
      mechanicalReason: `${board.shortName}（+${board.axialOffsetMm}mm）专用于 180mm 超长焦；用于 ${lens.shortName}（FFD ${lens.flangeFocalDistanceMm}mm）会使皮腔撞击最小机械止点仍无法合焦无穷远。`,
      recommendedBoards: replacements.map((b) => ({
        board: b,
        reason:
          b.category === 'recessed'
            ? `向后缩进 ${b.axialOffsetMm}mm 释放皮腔后焦，保障广角无穷远合焦与充沛移轴。`
            : `切换回 0mm 标准平接板，消除多余前伸量并恢复精准合焦。`,
      })),
    };
  } else if (telephotoRecessedCollision) {
    const replacements = findBoards((b) => b.category === 'flat' || (lens.focalLengthMm >= 180 && b.category === 'extension-barrel'));
    const colStart = Math.max(backendStack, effectiveStackDepthMm - 10);
    const colEnd = effectiveStackDepthMm + 16;
    interferenceWarning = {
      active: true,
      level: 'critical',
      code: 'telephoto-recessed-collision',
      collisionPointMm: Number(effectiveStackDepthMm.toFixed(1)),
      collisionSpanMm: [Number(colStart.toFixed(1)), Number(colEnd.toFixed(1))],
      title: `后镜组物理撞击风险：${board.shortName} 不适配长焦 ${lens.shortName}`,
      shortBadge: '凹板后镜组撞击',
      mechanicalReason: `${lens.shortName} 后镜筒口径与轴向深度较大，强行装入 ${board.axialOffsetMm}mm 凹陷接板会将后镜组顶入窄口皮腔与后组框架内，执行 Rise/Shift/Tilt 动作时极易撞击皮腔折褶并产生硬暗角。`,
      recommendedBoards: replacements.map((b) => ({
        board: b,
        reason:
          b.category === 'extension-barrel'
            ? `前伸 +${b.axialOffsetMm}mm 礼帽结构，彻底隔离长焦后镜组与皮腔框体干涉。`
            : `采用 0mm 标准平接板，令长焦后镜组处于开放安全区，拨杆与移轴零阻碍。`,
      })),
    };
  } else if (availableFlangeMarginMm < 0) {
    const recessedOptions = findBoards((b) => b.axialOffsetMm < board.axialOffsetMm);
    interferenceWarning = {
      active: true,
      level: 'critical',
      code: 'flange-collision',
      collisionPointMm: Number(lens.flangeFocalDistanceMm.toFixed(1)),
      collisionSpanMm: [
        Number(lens.flangeFocalDistanceMm.toFixed(1)),
        Number(effectiveStackDepthMm.toFixed(1)),
      ],
      title: `法兰距硬干涉撞击：前后组压缩触底仍超出 ${Math.abs(availableFlangeMarginMm)}mm`,
      shortBadge: `法兰距冲突 ${availableFlangeMarginMm}mm`,
      mechanicalReason: `在 ${camera.name} + ${backend.shortName} 上使用 ${board.shortName} 时，最小机械厚度达 ${effectiveStackDepthMm}mm，大于 ${lens.shortName} 的 ${lens.flangeFocalDistanceMm}mm 无穷远法兰距，前后标准组与后镜组会产生刚性撞击且无法合焦无穷远。`,
      recommendedBoards: recessedOptions.map((b) => ({
        board: b,
        reason: `通过 ${b.axialOffsetMm}mm 凹陷结构将镜片后移，直接多释放 ${Math.abs(b.axialOffsetMm - board.axialOffsetMm)}mm 轴向法兰空间。`,
      })),
    };
  } else if (camera.architecture !== 'pancake' && availableFlangeMarginMm < 6) {
    const deeperOptions = findBoards((b) => b.axialOffsetMm < board.axialOffsetMm);
    if (deeperOptions.length > 0) {
      interferenceWarning = {
        active: true,
        level: 'high',
        code: 'bellows-crush',
        collisionPointMm: Number(effectiveStackDepthMm.toFixed(1)),
        collisionSpanMm: [
          Number(Math.max(backendStack, effectiveStackDepthMm - 6).toFixed(1)),
          Number(lens.flangeFocalDistanceMm.toFixed(1)),
        ],
        title: `皮腔挤压干涉预警：仅剩 +${availableFlangeMarginMm}mm 余量，移轴存在碰框风险`,
        shortBadge: '皮腔过压干涉',
        mechanicalReason: `${lens.shortName} 搭配 ${board.shortName} 在 ${camera.name} 上虽勉强合焦无穷远，但皮腔被极度压扁至 ${availableFlangeMarginMm}mm，执行建筑大上升（Rise）或俯仰（Tilt）时前后框架极易发生物理顶碰与皮腔卡阻。`,
        recommendedBoards: deeperOptions.map((b) => ({
          board: b,
          reason: `更换为 ${b.axialOffsetMm}mm 凹板后可瞬间多解放 ${Math.abs(b.axialOffsetMm - board.axialOffsetMm)}mm 皮腔弹性行程，大幅降低碰框风险。`,
        })),
      };
    }
  }

  // Determine shutter strategy
  let shutterStrategy = '';
  if (isEF || backend.id === 'x2d100c') {
    shutterStrategy = `机身/后背电子快门（E-Shutter）——${
      isEF ? '佳能 TS-E 无机械镜间快门' : 'X2D 挂载皮腔时脱离 XCD 触点'
    }，静态建筑无果冻效应风险，风中树叶或移动行人需留意读取速度。`;
  } else {
    shutterStrategy =
      'Copal #0 机械镜间快门（同步线触发 CFV 100C）或直接开启 CFV 100C 电子快门（E-Shutter，彻底消除机械快门微震，100MP 静态建筑强烈推荐）。';
  }

  // Final status resolution
  let status: CompatibilityLevel = 'compatible';
  let statusLabel = '官网认证 · 原生合焦兼容';

  if (
    !isBackendSupported ||
    !infinityFocusPossible ||
    interferenceWarning?.level === 'critical' ||
    officialStatusForBackend === 'unsupported'
  ) {
    status = 'incompatible';
    if (!isBackendSupported) {
      statusLabel = '后端物理不兼容';
    } else if (interferenceWarning?.level === 'critical') {
      statusLabel = `物理干涉预警 · ${interferenceWarning.shortBadge}`;
    } else if (officialStatusForBackend === 'unsupported') {
      statusLabel = `官网不支持此组合（${officialSourceDomain}）`;
    } else {
      statusLabel = '无法合焦无穷远';
    }
  } else if (
    officialStatusForBackend === 'conditional' ||
    interferenceWarning?.level === 'high' ||
    isEF ||
    backend.id === 'x2d100c' ||
    board.category === 'recessed' ||
    board.category === 'extension-barrel' ||
    availableFlangeMarginMm < 8 ||
    (camera.id === 'arca-pico' && lens.focalLengthMm >= 180)
  ) {
    status = 'conditional';
    statusLabel =
      interferenceWarning?.level === 'high'
        ? `干涉风险预警 · ${interferenceWarning.shortBadge}`
        : '条件兼容 · 需特定接板/附件';
  }

  return {
    status,
    statusLabel,
    infinityFocusPossible:
      infinityFocusPossible &&
      interferenceWarning?.code !== 'bellows-tophat-wide-collision',
    availableFlangeMarginMm,
    effectiveStackDepthMm,
    maxDrawRequiredMm: lens.flangeFocalDistanceMm,
    bellowsOverstretched,
    shutterStrategy,
    requiredAccessories: Array.from(new Set(requiredAccessories)),
    diagnostics,
    autoFixes,
    interferenceWarning,
    officialSourceDomain,
    officialBackAdapter,
    officialLensEntry,
  };
}

/**
 * Exact 2D Image Circle & Shift Coverage math on 43.8 x 32.9 mm sensor
 */
export function computeImageCircleCoverage(
  lens: LensSpec,
  camera: CameraModel,
  orientation: 'landscape' | 'portrait',
  shiftX: number,
  shiftY: number,
  lockToBodyLimits: boolean,
  customImageCircleMm?: number | null
): ImageCircleResult {
  const sensorW = orientation === 'landscape' ? 43.8 : 32.9;
  const sensorH = orientation === 'landscape' ? 32.9 : 43.8;

  const effectiveImageCircleMm =
    customImageCircleMm && customImageCircleMm >= 55 ? customImageCircleMm : lens.imageCircleMm;
  const effectiveSweetSpotMm = Number((effectiveImageCircleMm * 0.92).toFixed(1));

  // Determine effective mechanical limits
  const effectiveMaxRiseMm = camera.maxRiseMm;
  const effectiveMaxFallMm = camera.maxFallMm;
  const effectiveMaxShiftMm = camera.maxShiftMm;

  const clampedX = lockToBodyLimits
    ? Math.max(-effectiveMaxShiftMm, Math.min(effectiveMaxShiftMm, shiftX))
    : shiftX;
  const clampedY = lockToBodyLimits
    ? Math.max(-effectiveMaxFallMm, Math.min(effectiveMaxRiseMm, shiftY))
    : shiftY;

  const halfW = sensorW / 2;
  const halfH = sensorH / 2;
  const imageCircleRadiusMm = effectiveImageCircleMm / 2;
  const sweetSpotRadiusMm = effectiveSweetSpotMm / 2;

  const corners = [
    { name: '左上', x: clampedX - halfW, y: clampedY + halfH },
    { name: '右上', x: clampedX + halfW, y: clampedY + halfH },
    { name: '左下', x: clampedX - halfW, y: clampedY - halfH },
    { name: '右下', x: clampedX + halfW, y: clampedY - halfH },
  ];

  let maxCornerRadiusMm = 0;
  const clippedCorners: string[] = [];

  for (const c of corners) {
    const r = Math.hypot(c.x, c.y);
    if (r > maxCornerRadiusMm) maxCornerRadiusMm = r;
    if (r > imageCircleRadiusMm + 0.05) {
      clippedCorners.push(c.name);
    }
  }

  const radialMarginMm = Number((imageCircleRadiusMm - maxCornerRadiusMm).toFixed(1));
  const sweetSpotMarginMm = Number((sweetSpotRadiusMm - maxCornerRadiusMm).toFixed(1));

  // Exact analytical remaining optical shift along each cardinal axis from the CURRENT (clampedX, clampedY)
  const farthestXEdge = Math.abs(clampedX) + halfW;
  const maxYAllowedAtCurrentX =
    farthestXEdge < imageCircleRadiusMm
      ? Math.sqrt(imageCircleRadiusMm ** 2 - farthestXEdge ** 2) - halfH
      : -Infinity;

  const farthestYEdge = Math.abs(clampedY) + halfH;
  const maxXAllowedAtCurrentY =
    farthestYEdge < imageCircleRadiusMm
      ? Math.sqrt(imageCircleRadiusMm ** 2 - farthestYEdge ** 2) - halfW
      : -Infinity;

  const opticalRemainingUpMm = Number(
    Math.max(0, maxYAllowedAtCurrentX - clampedY).toFixed(1)
  );
  const opticalRemainingDownMm = Number(
    Math.max(0, maxYAllowedAtCurrentX + clampedY).toFixed(1)
  );
  const opticalRemainingRightMm = Number(
    Math.max(0, maxXAllowedAtCurrentY - clampedX).toFixed(1)
  );
  const opticalRemainingLeftMm = Number(
    Math.max(0, maxXAllowedAtCurrentY + clampedX).toFixed(1)
  );

  const mechRemainingUpMm = Number(Math.max(0, effectiveMaxRiseMm - clampedY).toFixed(1));
  const mechRemainingDownMm = Number(Math.max(0, effectiveMaxFallMm + clampedY).toFixed(1));
  const mechRemainingRightMm = Number(Math.max(0, effectiveMaxShiftMm - clampedX).toFixed(1));
  const mechRemainingLeftMm = Number(Math.max(0, effectiveMaxShiftMm + clampedX).toFixed(1));

  const remainingUpMm = Number(
    (lockToBodyLimits
      ? Math.min(opticalRemainingUpMm, mechRemainingUpMm)
      : opticalRemainingUpMm
    ).toFixed(1)
  );
  const remainingDownMm = Number(
    (lockToBodyLimits
      ? Math.min(opticalRemainingDownMm, mechRemainingDownMm)
      : opticalRemainingDownMm
    ).toFixed(1)
  );
  const remainingRightMm = Number(
    (lockToBodyLimits
      ? Math.min(opticalRemainingRightMm, mechRemainingRightMm)
      : opticalRemainingRightMm
    ).toFixed(1)
  );
  const remainingLeftMm = Number(
    (lockToBodyLimits
      ? Math.min(opticalRemainingLeftMm, mechRemainingLeftMm)
      : opticalRemainingLeftMm
    ).toFixed(1)
  );

  const utilizationPct = Math.round((maxCornerRadiusMm / imageCircleRadiusMm) * 100);

  let zone: ImageCircleResult['zone'] = 'sweet-spot';
  let zoneLabel = '光学甜蜜区（锐度与色准最优）';
  if (maxCornerRadiusMm > imageCircleRadiusMm + 0.05) {
    zone = 'vignette-clip';
    zoneLabel = `超出像场硬暗角（${clippedCorners.join('、')}越界）`;
  } else if (maxCornerRadiusMm > sweetSpotRadiusMm) {
    zone = 'lcc-edge';
    zoneLabel = '像场边缘过渡区（建议拍 LCC 修正暗角/色偏）';
  }

  // Max pure vertical rise & pure horizontal shift allowed by optical image circle
  const maxOpticalRiseRaw = Math.sqrt(Math.max(0, imageCircleRadiusMm ** 2 - halfW ** 2)) - halfH;
  const maxOpticalShiftRaw = Math.sqrt(Math.max(0, imageCircleRadiusMm ** 2 - halfH ** 2)) - halfW;
  const maxOpticalRiseMm = Math.max(0, Number(maxOpticalRiseRaw.toFixed(1)));
  const maxOpticalShiftMm = Math.max(0, Number(maxOpticalShiftRaw.toFixed(1)));

  // Multi-shot flat-stitch capacity (2-shot horizontal & 2-shot vertical)
  const hStitchShift = Number(
    Math.min(maxOpticalShiftMm, effectiveMaxShiftMm).toFixed(1)
  );
  const hTotalWidth = Number((sensorW + hStitchShift * 2).toFixed(1));
  const hRatio = hTotalWidth / sensorH;
  const hStitchMp = Math.round(100 * (hTotalWidth / sensorW));

  const vStitchUp = Number(Math.min(maxOpticalRiseMm, effectiveMaxRiseMm).toFixed(1));
  const vStitchDown = Number(Math.min(maxOpticalRiseMm, effectiveMaxFallMm).toFixed(1));
  const vTotalHeight = Number((sensorH + vStitchUp + vStitchDown).toFixed(1));
  const vRatio = vTotalHeight / sensorW;
  const vStitchMp = Math.round(100 * (vTotalHeight / sensorH));

  let bottleneck: ImageCircleResult['bottleneck'] = 'balanced';
  let bottleneckLabel = '镜头像场与机身导轨行程高度匹配';
  if (maxOpticalRiseMm < effectiveMaxRiseMm - 2) {
    bottleneck = 'lens-circle';
    bottleneckLabel = `受限于镜头像场（光学极限 ${maxOpticalRiseMm}mm < 机身机械 +${effectiveMaxRiseMm}mm）`;
  } else if (maxOpticalRiseMm > effectiveMaxRiseMm + 3) {
    bottleneck = 'camera-rail';
    bottleneckLabel = `像场充裕，受限于机身机械行程（机身 +${effectiveMaxRiseMm}mm < 光学极限 ${maxOpticalRiseMm}mm）`;
  }

  return {
    sensorW,
    sensorH,
    effectiveImageCircleMm,
    effectiveShiftX: Number(clampedX.toFixed(1)),
    effectiveShiftY: Number(clampedY.toFixed(1)),
    maxCornerRadiusMm: Number(maxCornerRadiusMm.toFixed(1)),
    imageCircleRadiusMm: Number(imageCircleRadiusMm.toFixed(1)),
    sweetSpotRadiusMm: Number(sweetSpotRadiusMm.toFixed(1)),
    radialMarginMm,
    sweetSpotMarginMm,
    remainingUpMm,
    remainingDownMm,
    remainingLeftMm,
    remainingRightMm,
    opticalRemainingUpMm,
    opticalRemainingDownMm,
    opticalRemainingLeftMm,
    opticalRemainingRightMm,
    mechRemainingUpMm,
    mechRemainingDownMm,
    mechRemainingLeftMm,
    mechRemainingRightMm,
    stitch2ShotHorizontal: {
      shiftEachSideMm: hStitchShift,
      totalWidthMm: hTotalWidth,
      aspectRatioLabel: `${hRatio.toFixed(2)} : 1`,
      effectiveMegapixels: hStitchMp,
      limitedBy: maxOpticalShiftMm <= effectiveMaxShiftMm ? 'optical' : 'mechanical',
    },
    stitch2ShotVertical: {
      shiftUpMm: vStitchUp,
      shiftDownMm: vStitchDown,
      totalHeightMm: vTotalHeight,
      aspectRatioLabel: `1 : ${vRatio.toFixed(2)}`,
      effectiveMegapixels: vStitchMp,
      limitedBy: maxOpticalRiseMm <= effectiveMaxRiseMm ? 'optical' : 'mechanical',
    },
    utilizationPct,
    zone,
    zoneLabel,
    clippedCorners,
    maxOpticalRiseMm,
    maxOpticalShiftMm,
    effectiveMaxRiseMm,
    effectiveMaxFallMm,
    effectiveMaxShiftMm,
    bottleneck,
    bottleneckLabel,
  };
}

/**
 * Exact Medium-Format 100MP Depth of Field + Scheimpflug Tilt Optical Calculator
 * Uses standard thin-lens DoF equations and Merklinger's Scheimpflug Hinge Rule (J = f / sin(θ))
 */
export function computeDepthOfFieldAndTilt(
  lens: LensSpec,
  aperture: number,
  focusDistanceM: number,
  cocMm: number,
  tiltDeg: number,
  cameraHeightM: number
): DepthOfFieldResult {
  const f = lens.focalLengthMm; // mm
  const sMm = focusDistanceM * 1000; // focus distance in mm

  // Hyperfocal distance H = f^2 / (N * c) + f (in mm -> convert to m)
  const hyperfocalMm = (f * f) / (aperture * cocMm) + f;
  const hyperfocalM = Number((hyperfocalMm / 1000).toFixed(2));

  // Near & Far focus limits (standard parallel planes when tilt = 0)
  const nearMm = (hyperfocalMm * sMm) / (hyperfocalMm + (sMm - f));
  const nearLimitM = Number((nearMm / 1000).toFixed(2));

  let farLimitM: number | null = null;
  let totalDofM: number | null = null;
  let frontSharePct = 50;
  let rearSharePct = 50;

  if (sMm < hyperfocalMm) {
    const farMm = (hyperfocalMm * sMm) / (hyperfocalMm - (sMm - f));
    farLimitM = Number((farMm / 1000).toFixed(2));
    const total = Math.max(0.01, farLimitM - nearLimitM);
    totalDofM = Number(total.toFixed(2));
    frontSharePct = Math.round(((focusDistanceM - nearLimitM) / total) * 100);
    rearSharePct = 100 - frontSharePct;
  } else {
    farLimitM = null;
    totalDofM = null;
    frontSharePct = 0;
    rearSharePct = 100;
  }

  // Diffraction Airy disk diameter at 550nm green light: d = 2.44 * 0.55 * N (in µm)
  // Hasselblad 100MP sensor pixel pitch is 3.76 µm -> diffraction begins noticeable > f/11
  const airyDiskUm = Number((2.44 * 0.55 * aperture).toFixed(1));
  let diffractionStatus: DepthOfFieldResult['diffractionStatus'] = 'optimal';
  let diffractionLabel = '100MP 衍射安全区间（3.76µm 像素微反差最佳）';
  if (aperture >= 22) {
    diffractionStatus = 'heavy';
    diffractionLabel = `显著衍射柔化（艾里斑 ${airyDiskUm}µm，建议改用 f/8–f/11 配合前组俯仰）`;
  } else if (aperture >= 16) {
    diffractionStatus = 'mild';
    diffractionLabel = `轻度衍射临界（艾里斑 ${airyDiskUm}µm，100% 放大边缘略柔）`;
  }

  // Scheimpflug Hinge Rule: J = f / sin(tilt) (distance below lens axis to hinge line)
  // 1) Pure flat-ground tilt: sin(θ) = f / (H_cam * 1000)
  const optimalGroundTiltDeg = Number(
    ((Math.asin(Math.min(0.99, f / (cameraHeightM * 1000))) * 180) / Math.PI).toFixed(2)
  );

  // 2) Architectural 3-plane Chebyshev minimax optimal tilt & focus across:
  //    FG (2.5m, 0.25m), MG (12m, 2.2m), BG (45m, 16.0m)
  //    Minimizes worst-case CoC = (f^2 / (N * 1000)) * |1/x_i + ((y_i - H)/x_i) * (1/J) - 1/s|
  const rawSamples: {
    id: 'foreground' | 'midground' | 'background';
    label: string;
    distanceM: number;
    heightM: number;
  }[] = [
    { id: 'foreground', label: '前景石材/广场 (2.5m)', distanceM: 2.5, heightM: 0.25 },
    { id: 'midground', label: '中景廊柱/入口 (12m)', distanceM: 12, heightM: 2.2 },
    { id: 'background', label: '远景建筑主立面 (45m)', distanceM: 45, heightM: 16.0 },
  ];

  const a1 = 1 / rawSamples[0].distanceM;
  const b1 = (rawSamples[0].heightM - cameraHeightM) / rawSamples[0].distanceM;
  const a2 = 1 / rawSamples[1].distanceM;
  const b2 = (rawSamples[1].heightM - cameraHeightM) / rawSamples[1].distanceM;
  const a3 = 1 / rawSamples[2].distanceM;
  const b3 = (rawSamples[2].heightM - cameraHeightM) / rawSamples[2].distanceM;

  const optInvJ = Math.max(0.05, (a1 - a3) / Math.max(0.05, b3 - b1));
  const optJ = 1 / optInvJ;
  const val13 = a1 + b1 * optInvJ;
  const val2 = a2 + b2 * optInvJ;
  const optInvS = Math.max(1 / 60, (val13 + val2) / 2);
  const optimalSceneFocusM = Number(Math.min(60, Math.max(1.5, 1 / optInvS)).toFixed(1));
  const optimalSceneTiltDeg = Number(
    ((Math.asin(Math.min(0.99, f / (optJ * 1000))) * 180) / Math.PI).toFixed(2)
  );
  const minimaxResidualInvM = Math.abs(val13 - val2) / 2;
  const optimalSceneRequiredAperture = Number(
    (((f * f) * minimaxResidualInvM) / (cocMm * 1000)).toFixed(1)
  );

  const tiltRad = (tiltDeg * Math.PI) / 180;
  const hingeDistanceM =
    tiltDeg > 0.02 ? Number((f / 1000 / Math.sin(tiltRad)).toFixed(2)) : null;

  // Exact Merklinger Scheimpflug wedge angular half-thickness:
  // Perturbing sensor image distance by ±(N * c) pivots the Plane of Focus around the Hinge Line (J)
  // by Δ(tan α) = ± (N * c * J_mm) / f^2
  const hingeMm = hingeDistanceM !== null ? hingeDistanceM * 1000 : null;
  const pofTan = hingeDistanceM !== null ? hingeDistanceM / Math.max(0.1, focusDistanceM) : 0;
  const wedgeDeltaTan =
    hingeMm !== null ? (aperture * cocMm * hingeMm) / (f * f) : (aperture * cocMm) / f;
  const wedgeHalfAngleRad =
    hingeMm !== null
      ? (Math.atan(pofTan + wedgeDeltaTan) - Math.atan(pofTan - wedgeDeltaTan)) / 2
      : Math.atan((aperture * cocMm) / f);
  const wedgeHalfAngleDeg = Number(((wedgeHalfAngleRad * 180) / Math.PI).toFixed(2));

  // Angle of Plane of Focus relative to horizontal:
  // PoF passes through Hinge Point (x=0, y = H_cam - J) and Focus Point (x=focusDistanceM, y = H_cam)
  const planePitchDeg =
    hingeDistanceM !== null
      ? Number(((Math.atan2(hingeDistanceM, focusDistanceM) * 180) / Math.PI).toFixed(1))
      : 90;

  const samplePlanes = rawSamples.map((sample) => {
    let cocAtSensorMm: number;
    if (tiltDeg <= 0.02 || hingeDistanceM === null || hingeMm === null) {
      // Standard thin-lens defocus CoC: c = (f^2 / (N * (s - f))) * |d - s| / d
      const dMm = sample.distanceM * 1000;
      cocAtSensorMm =
        (f * f) / (aperture * Math.max(10, sMm - f)) * (Math.abs(dMm - sMm) / dMm);
    } else {
      // Exact Merklinger Scheimpflug defocus CoC:
      // c_sensor = (f^2 / (N * J_mm)) * |(y - yHinge) / x - J / s|
      // Continuously reduces to standard thin-lens CoC as tilt -> 0 (J -> ∞)
      const yHinge = cameraHeightM - hingeDistanceM;
      const sampleTan = (sample.heightM - yHinge) / sample.distanceM;
      const tanDiff = Math.abs(sampleTan - pofTan);
      cocAtSensorMm = ((f * f) / (aperture * hingeMm)) * tanDiff;
    }

    const isSharp = cocAtSensorMm <= cocMm * 1.05;
    // Map CoC ratio to tasteful visual CSS blur (0px when sharp, up to 9.5px when heavily out of focus)
    const ratio = Math.max(0, cocAtSensorMm / cocMm - 0.85);
    const blurPx = Number(Math.min(9.5, ratio * 1.45).toFixed(2));

    return {
      ...sample,
      cocAtSensorMm: Number(cocAtSensorMm.toFixed(3)),
      blurPx,
      isSharp,
    };
  });

  return {
    focalLengthMm: f,
    aperture,
    focusDistanceM,
    cocMm,
    tiltDeg,
    cameraHeightM,
    hyperfocalM,
    nearLimitM,
    farLimitM,
    totalDofM,
    frontSharePct,
    rearSharePct,
    airyDiskUm,
    diffractionStatus,
    diffractionLabel,
    hingeDistanceM,
    optimalGroundTiltDeg,
    optimalSceneTiltDeg,
    optimalSceneFocusM,
    optimalSceneRequiredAperture,
    wedgeHalfAngleDeg,
    wedgeDeltaTan,
    planePitchDeg,
    samplePlanes,
  };
}

/**
 * Exact architectural vertical FOV, building coverage height, and keystone crop loss math
 */
export function computePerspectiveAndFOV(
  lens: LensSpec,
  orientation: 'landscape' | 'portrait',
  shiftYMm: number,
  distanceM: number,
  buildingHeightM: number
): PerspectiveResult {
  const sensorW = orientation === 'landscape' ? 43.8 : 32.9;
  const sensorH = orientation === 'landscape' ? 32.9 : 43.8;
  const f = lens.focalLengthMm;

  const horizontalFovDeg = Number(((2 * Math.atan(sensorW / (2 * f)) * 180) / Math.PI).toFixed(1));
  const verticalFovDeg = Number(((2 * Math.atan(sensorH / (2 * f)) * 180) / Math.PI).toFixed(1));

  // Level camera at eye height 1.6m: top edge of shifted sensor corresponds to sensorH/2 + rise
  const effectiveRise = Math.max(0, shiftYMm);
  const topRaySlope = (sensorH / 2 + effectiveRise) / f;
  const capturedHeightAtLevelMmShiftM = Number((1.6 + distanceM * topRaySlope).toFixed(1));

  // If unshifted (shiftY = 0), how much upward pitch angle (deg) is needed to frame the target building height?
  const targetTopDelta = Math.max(0, buildingHeightM - 1.6);
  const targetTopAngleDeg = (Math.atan(targetTopDelta / distanceM) * 180) / Math.PI;
  const halfVFov = verticalFovDeg / 2;
  const requiredTiltDegWithoutShift = Number(
    Math.max(0, Math.min(35, targetTopAngleDeg - halfVFov)).toFixed(1)
  );

  // Keystone correction crop loss increases nonlinearly with pitch angle and wide-angle FOV
  const tiltRad = (requiredTiltDegWithoutShift * Math.PI) / 180;
  const wideFactor = Math.min(1.6, 35 / Math.max(17, f));
  const rawCropLoss =
    requiredTiltDegWithoutShift <= 0.5
      ? 0
      : Math.min(48, Math.round((1 - Math.cos(tiltRad) * (1 - 0.55 * Math.sin(tiltRad) * wideFactor)) * 100));

  const retainedMegapixelsPostCrop = Number((100 * (1 - rawCropLoss / 100)).toFixed(1));

  return {
    equiv35mm: lens.equiv35mmMm,
    horizontalFovDeg,
    verticalFovDeg,
    capturedHeightAtLevelMmShiftM,
    requiredTiltDegWithoutShift,
    keystoneCropLossPct: rawCropLoss,
    retainedMegapixelsPostCrop,
    shiftRetainedMegapixels: 100,
    verticalRiseRatioPct: Number(((effectiveRise / sensorH) * 100).toFixed(1)),
  };
}

/**
 * Total Kit Weight, Portability & 5-axis Radar Metrics
 */
export function computeKitMetrics(
  camera: CameraModel,
  backend: DigitalBackend,
  lens: LensSpec,
  board: LensBoardOption
): KitMetrics {
  const extraAdapterWeight = backend.id === 'cfv100c' ? 140 : 120; // rear back plate / X mount adapter
  const boardAndHardware = board.weightGrams + extraAdapterWeight;
  const totalWeightGrams = camera.weightGrams + backend.weightGrams + lens.weightGrams + boardAndHardware;

  let portabilityGrade: KitMetrics['portabilityGrade'] = '城市建筑外拍级';
  if (totalWeightGrams <= 2200) {
    portabilityGrade = '轻旅徒步级';
  } else if (totalWeightGrams <= 3100) {
    portabilityGrade = '城市建筑外拍级';
  } else if (totalWeightGrams <= 4400) {
    portabilityGrade = '车行脚架主力级';
  } else {
    portabilityGrade = '棚拍重载平台级';
  }

  // Normalized 0-100 scores for 5-axis comparison radar
  const portability = Math.max(15, Math.min(100, Math.round(115 - (totalWeightGrams - 1500) / 48)));

  const maxOptRise = Math.max(
    0,
    Math.sqrt(Math.max(0, (lens.imageCircleMm / 2) ** 2 - (43.8 / 2) ** 2)) - 32.9 / 2
  );
  const effectiveRise = Math.min(camera.maxRiseMm, maxOptRise);
  const usableRise = Math.max(15, Math.min(100, Math.round((effectiveRise / 30) * 100)));

  const compat = evaluateRigCompatibility(camera, backend, lens, board);
  const flangeHeadroom = !compat.infinityFocusPossible
    ? 10
    : Math.max(30, Math.min(100, Math.round(45 + Math.min(55, compat.availableFlangeMarginMm * 1.4))));

  const planeControl = camera.hasNativeTilt
    ? camera.architecture === 'monorail-bellows' || camera.id === 'linhof-techno' || camera.id === 'linhof-mt-3000'
      ? 96
      : 82
    : 38;

  const boardReuse = board.crossBrandReuseScore;

  return {
    totalWeightGrams,
    breakdown: {
      camera: camera.weightGrams,
      backend: backend.weightGrams,
      lens: lens.weightGrams,
      boardAndHardware,
    },
    portabilityGrade,
    radarScores: {
      portability,
      usableRise,
      flangeHeadroom,
      planeControl,
      boardReuse,
    },
  };
}

export interface CameraFourAxisRadarProfile {
  cameraId: string;
  cameraName: string;
  brand: CameraModel['brand'];
  weightScore: number; // 重量轻量化评分 (0-100, 越轻越高)
  shiftRangeScore: number; // 移轴范围评分 (0-100)
  flangeCompatScore: number; // 法兰距兼容性评分 (0-100)
  portabilityScore: number; // 综合便携性评分 (0-100)
  overallScore: number;
  rawMetrics: {
    weight: string;
    shiftRange: string;
    flangeCompat: string;
    portability: string;
  };
}

/**
 * Compute standardized 4-axis technical parameter scores for any camera model:
 * 重量 / 移轴范围 / 法兰距兼容性 / 便携性
 */
export function computeCameraFourAxisRadar(camera: CameraModel): CameraFourAxisRadarProfile {
  const clamp = (v: number, lo = 15, hi = 99) => Math.max(lo, Math.min(hi, Math.round(v)));

  // 1. 重量评分 (540g -> ~98, 4500g -> ~18)
  const weightScore = clamp(100 - ((camera.weightGrams - 500) / 4000) * 84);

  // 2. 移轴范围评分 (结合 Rise + Fall + 2*Shift 总包络 + 后组独立移轴加权)
  const totalEnvelopeMm = camera.maxRiseMm + camera.maxFallMm + camera.maxShiftMm * 2;
  const decoupledBonus = camera.hasDecoupledRearShift ? 6 : 0;
  const shiftRangeScore = clamp(24 + (totalEnvelopeMm / 145) * 68 + decoupledBonus);

  // 3. 法兰距兼容性评分 (双后端适配 + 官网 8 镜头适配率 + 最小压缩距 + 最大延伸行程)
  const dualBackendPts = camera.supportedBackends.length >= 2 ? 22 : 9;
  const officialProfile = OFFICIAL_CAMERA_LENS_MATRIX.find((p) => p.cameraId === camera.id);
  let lensRate = 0.65;
  if (officialProfile) {
    const entries = Object.values(officialProfile.entries);
    if (entries.length > 0) {
      let sum = 0;
      let count = 0;
      for (const e of entries) {
        sum += e.cfvStatus === 'official' ? 1 : e.cfvStatus === 'conditional' ? 0.65 : 0;
        count += 1;
        if (camera.supportedBackends.includes('x2d100c')) {
          sum += e.x2dStatus === 'official' ? 1 : e.x2dStatus === 'conditional' ? 0.65 : 0;
          count += 1;
        }
      }
      lensRate = count > 0 ? sum / count : 0.65;
    }
  }
  const officialLensPts = lensRate * 40;
  const shortFlangePts =
    camera.architecture === 'pancake'
      ? 19
      : Math.max(6, Math.min(20, 22 - (camera.minMechanicalDrawMm - 15) * 0.45));
  const longDrawPts =
    camera.maxMechanicalDrawMm >= 250
      ? 18
      : camera.maxMechanicalDrawMm >= 140
      ? 13
      : 7;
  const flangeCompatScore = clamp(dualBackendPts + officialLensPts + shortFlangePts + longDrawPts);

  // 4. 综合便携性评分 (结构紧凑度/收纳体积 + 裸机重量 + 现场构图切换速度)
  let archCompactPts = 22;
  if (camera.architecture === 'pancake') {
    archCompactPts = 42;
  } else if (camera.id === 'arca-pico' || camera.id === 'cambo-actus') {
    archCompactPts = 36;
  } else if (camera.id === 'linhof-techno') {
    archCompactPts = 31;
  } else if (camera.id === 'linhof-mt-3000') {
    archCompactPts = 24;
  } else if (camera.id === 'arca-f-universalis') {
    archCompactPts = 20;
  } else {
    archCompactPts = 11;
  }
  const weightPortabilityPts = Math.max(4, Math.min(38, 40 - ((camera.weightGrams - 500) / 4000) * 36));
  const speedPts = (camera.rotationSpeedScore / 100) * 20;
  const portabilityScore = clamp(archCompactPts + weightPortabilityPts + speedPts);

  const overallScore = Math.round(
    (weightScore + shiftRangeScore + flangeCompatScore + portabilityScore) / 4
  );

  const drawLabel =
    camera.architecture === 'pancake'
      ? '固定平板法兰距'
      : `压缩 ${camera.minMechanicalDrawMm}–${camera.maxMechanicalDrawMm}mm`;

  return {
    cameraId: camera.id,
    cameraName: camera.name,
    brand: camera.brand,
    weightScore,
    shiftRangeScore,
    flangeCompatScore,
    portabilityScore,
    overallScore,
    rawMetrics: {
      weight: `${camera.weightGrams.toLocaleString()} g`,
      shiftRange: `+${camera.maxRiseMm}/-${camera.maxFallMm}/±${camera.maxShiftMm} mm`,
      flangeCompat: `${camera.supportedBackends.length === 2 ? 'CFV+X2D' : '仅 CFV'} · ${drawLabel}`,
      portability: `${camera.architectureLabel.split('·')[0].trim()} · ${camera.dimensionsLabel}`,
    },
  };
}

