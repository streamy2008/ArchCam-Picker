// Authoritative per-camera Official Lens Identification & Compatibility Charts
// Covers all 12 cameras across Arca-Swiss, ALPA, Cambo, and Linhof
// Status codes follow the exact official ARCA-SWISS / manufacturer chart convention:
//   'OK'           — 原厂官方标准直装完全适配（平接板 / 标准镜筒）
//   'OK*'          — 原厂官方适配，但需配指定凹板 / 广角皮腔 / 延伸筒 / 电控板
//   'NO TILT*'     — 可合焦与移轴，但俯仰受限（需凹板）
//   'NO MOVEMENT*' — 仅可合焦无穷远，移轴/俯仰受物理间隙严格受限（需凹板或广角皮腔）
//   'X'            — 官方不支持 / 物理法兰距无法合焦无穷远

export type ChartCellStatus = 'OK' | 'OK*' | 'NO TILT*' | 'NO MOVEMENT*' | 'X';

export interface OfficialChartLensRow {
  lensGroup:
    | 'Arca-Swiss 原厂'
    | 'Rodenstock HR'
    | 'Other Rodenstock'
    | 'Schneider'
    | 'Canon TS-E'
    | 'Hasselblad H'
    | '中画幅转接体系'
    | 'Cambo Actar';
  lensName: string;
  hbdV: ChartCellStatus; // Hasselblad CFV 100C (Digital Back / V-Mount)
  hbdX: ChartCellStatus; // Hasselblad X2D 100C (Mirrorless / X-Mount)
  boardOrNote: string;
  /** Optional mapping to our interactive configurator lensId if one of the 7 core lenses */
  configuratorLensId?: string;
  recommendedBoardIdV?: string;
  recommendedBoardIdX?: string;
}

export interface CameraOfficialLensChart {
  cameraId: string;
  cameraName: string;
  brand: 'Arca-Swiss' | 'ALPA' | 'Cambo' | 'Linhof';
  sourceLabel: string;
  asteriskRule: string; // e.g. "*带星号需要配 10 毫米凹板，编号 010905"
  hbdVLabel: string;
  hbdXLabel: string;
  referenceImageUrl?: string;
  referenceImageCaption?: string;
  systemNotes: string[];
  rows: OfficialChartLensRow[];
}

// ============================================================================
// 1. ARCA-SWISS PICO — Transcribed 100% from the official ARCA-SWISS Pico Chart
//    (*带星号需要配10毫米凹板，编号 010905)
// ============================================================================
const ARCA_PICO_CHART: CameraOfficialLensChart = {
  cameraId: 'arca-pico',
  cameraName: 'Arca-Swiss Pico',
  brand: 'Arca-Swiss',
  sourceLabel: 'ARCA-SWISS 法国官方商城 d105_Chambre_Pico.html & arca-swiss-usa.com 官方镜头清单',
  asteriskRule: '*带星号（OK* / NO MOVEMENT*）需配 10mm 凹板（SKU 010905）或专用卡口接板；Copal #0 标准直装用 010900 平接板，电子光圈镜头须配 010500（经前组 HDMI 传输）',
  hbdVLabel: 'HBD - V（CFV 100C · 010229 / 010720）',
  hbdXLabel: 'HBD - X（X2D 100C · 010115 / 010710）',
  referenceImageUrl: '/assets/aistudio/pico_official_lens_chart_clean.jpg',
  referenceImageCaption: 'ARCA-SWISS Pico 官方原版镜头列表（含 Fuji GFX / Sony E / Nikon Z / HBD-X / HBD-V / Phase One IQ 完整对照）',
  systemNotes: [
    '关键勘误核实：根据官方清单，Schneider 47 XL Digitar 在 HBD-X（X2D 100C）上为「OK*」（配 010905 10mm 凹板即全功能适配），仅在 Fuji GFX / Sony E / L-Mount / Canon R 上受限为 NO MOVEMENT*、Nikon Z 为 NO TILT*！',
    'Arca-Swiss 原厂 B-Mount 镜头新增 2026 款 ARCA 30mm f/5.6（SKU 010530，Ø90mm 像场、725g、105mm 滤镜，另提供 010530.1 Fuji 30mm 改口），全系无反与数字后背均全动作无限制；ARCA 24/30/50mm 均带浮动后镜组，须配合机身止点校准卡位（cliquet）与 010500 光圈盒。',
    'Rodenstock HR 原厂提供 B-Mount 预装三版本：Aperture Only（纯光圈筒 504...11）、X-Shutter（504...12）与客户自供 Copal #0（504...10）；105 Macro / 138 SW 亦配有专用接板 010910 / 010913。',
    '多卡口电子与机械扩展：经 010909（哈苏 H 12 支）、010915（飞思蓝圈/M645 22 支）、010914（康泰时 645 蔡司 9 支）+ 010500 控制盒完整支持三大电控中画幅体系；另经 010912（Pentax 645 纯机械接板）免 010500 直装宾得 645 A/FA 27 支带光圈环镜头（全系 32 支），并可通过 010907 复用 Arca R-Mount、091015 反向复用于 F-Line / M-Line。',
  ],
  rows: [
    // Arca-Swiss Native B-Mount Lenses (3 — verified on arca-swiss-magasin.com)
    { lensGroup: 'Arca-Swiss 原厂', lensName: 'ARCA 24mm B-Mount (SKU 010524)', hbdV: 'OK*', hbdX: 'OK*', boardOrNote: 'Ø67.2mm 像场（对标 Canon TS-E 24 II），浮动后镜组配止点校准 + 必配 010500 光圈控制盒' },
    { lensGroup: 'Arca-Swiss 原厂', lensName: 'ARCA 30mm f/5.6 B-Mount (SKU 010530 · 2026 新品)', hbdV: 'OK*', hbdX: 'OK*', boardOrNote: 'Ø90mm 像场 / 725g / Ø105mm 滤镜，全无反与数字后背全动作无限制；另支持 010530.1 Fuji 30mm 改口；必配 010500（老盒免费升级）' },
    { lensGroup: 'Arca-Swiss 原厂', lensName: 'ARCA 50mm B-Mount (SKU 010550)', hbdV: 'OK*', hbdX: 'OK*', boardOrNote: 'Ø67.2mm 像场（对标 Canon TS-E 50），浮动后镜组配止点校准 + 必配 010500 光圈控制盒' },

    // Rodenstock HR (12) — exact row-by-row transcription from official Pico chart + magasin B-Mount SKUs
    { lensGroup: 'Rodenstock HR', lensName: '23 HR Digaron-S', hbdV: 'OK', hbdX: 'X', boardOrNote: 'HBD-V 平板 010900 或原厂 B-Mount (50412311/12/10)；HBD-X 不支持' },
    { lensGroup: 'Rodenstock HR', lensName: '28 HR Digaron-S', hbdV: 'OK', hbdX: 'NO MOVEMENT*', boardOrNote: 'HBD-V 平板 OK；HBD-X 仅可合焦无移轴（原表 NO MOVEMENT）' },
    { lensGroup: 'Rodenstock HR', lensName: '32 HR Digaron-W', hbdV: 'OK', hbdX: 'NO MOVEMENT*', boardOrNote: 'HBD-V 平板 / B-Mount (50403211/12/10) OK；HBD-X 仅可合焦无移轴' },
    { lensGroup: 'Rodenstock HR', lensName: '35 HR Digaron-S', hbdV: 'OK', hbdX: 'NO MOVEMENT*', boardOrNote: 'HBD-V 平板 OK；HBD-X 需 010905 凹板且无移轴（NO MOVEMENT*）' },
    { lensGroup: 'Rodenstock HR', lensName: '40 HR Digaron-W', hbdV: 'OK', hbdX: 'NO MOVEMENT*', boardOrNote: 'HBD-V 平板 / B-Mount (50404011/12/10) OK；HBD-X 仅可合焦无移轴' },
    { lensGroup: 'Rodenstock HR', lensName: '50 HR Digaron-W', hbdV: 'OK', hbdX: 'OK', boardOrNote: 'HBD-V / HBD-X 均以 010900 平板或 B-Mount (50405011/12/10) 完全适配' },
    { lensGroup: 'Rodenstock HR', lensName: '60 HR Digaron-S', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（010900 平接板）' },
    { lensGroup: 'Rodenstock HR', lensName: '70 HR Digaron-W', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（010900 平板或 B-Mount 50407011/12/10）' },
    { lensGroup: 'Rodenstock HR', lensName: '90 HR Digaron-SW', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（010900 平板或 B-Mount 50429011/12/10）' },
    { lensGroup: 'Rodenstock HR', lensName: '100 HR Digaron-S', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（010900 平接板）' },
    { lensGroup: 'Rodenstock HR', lensName: '105 HR Digaron Macro float', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（专用接板 SKU 010910 或原厂 B-Mount 50408011，带浮动镜组）' },
    { lensGroup: 'Rodenstock HR', lensName: '138 HR Digaron SW float', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（无穷远 Ø110mm，专用接板 SKU 010913 或 B-Mount 50421311/12，建议 15cm 长轨）' },

    // Other Rodenstock (6)
    { lensGroup: 'Other Rodenstock', lensName: '35 Apo-Sironar digital', hbdV: 'OK*', hbdX: 'X', boardOrNote: 'HBD-V 需 010905 10mm 凹板（OK*）；HBD-X 不支持' },
    { lensGroup: 'Other Rodenstock', lensName: '45 Apo-Sironar digital', hbdV: 'OK', hbdX: 'X', boardOrNote: 'HBD-V 平板 OK；HBD-X 不支持' },
    { lensGroup: 'Other Rodenstock', lensName: '55 Apo-Sironar digital', hbdV: 'OK', hbdX: 'OK', boardOrNote: 'HBD-V / HBD-X 均以 010900 平板 OK' },
    { lensGroup: 'Other Rodenstock', lensName: '105 Apo-Sironar digital', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（010900 平接板）' },
    { lensGroup: 'Other Rodenstock', lensName: '120 Apo-Sironar digital', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（010900 平接板）' },
    { lensGroup: 'Other Rodenstock', lensName: '135 Apo-Sironar digital', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（建议切换套装标配 15cm 单轨）' },

    // Schneider (13 official table rows + 38 XL & 180 T advisory rows)
    { lensGroup: 'Schneider', lensName: '24 XL Apo-Digitar', hbdV: 'X', hbdX: 'X', boardOrNote: '全系统不支持（后焦过短）' },
    { lensGroup: 'Schneider', lensName: '28 XL Super-Digitar', hbdV: 'OK*', hbdX: 'X', boardOrNote: 'HBD-V 需 010905 10mm 凹板（OK*）；HBD-X 不支持' },
    {
      lensGroup: 'Schneider',
      lensName: '35 XL Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: 'HBD-V 需 010905 10mm 凹板（OK*）；HBD-X 不支持（X）',
      configuratorLensId: 'schneider-35-xl',
      recommendedBoardIdV: 'arca-b-rec10',
      recommendedBoardIdX: 'arca-b-rec10',
    },
    {
      lensGroup: 'Schneider',
      lensName: '38 XL Super-Angulon（经典胶片广角，不在纯数码原表内）',
      hbdV: 'OK',
      hbdX: 'OK*',
      boardOrNote: 'FFD 52.1mm 接近 47 XL (52.3mm)：HBD-V 平板直装；HBD-X 配 010905 10mm 凹板可用（留意后镜组间隙与 LCC）',
      configuratorLensId: 'schneider-38-xl',
      recommendedBoardIdV: 'arca-b-flat',
      recommendedBoardIdX: 'arca-b-rec10',
    },
    { lensGroup: 'Schneider', lensName: '43 XL Apo-Digitar', hbdV: 'OK', hbdX: 'NO MOVEMENT*', boardOrNote: 'HBD-V 平板 OK；HBD-X 需 010905 凹板且无移轴（NO MOVEMENT*）' },
    {
      lensGroup: 'Schneider',
      lensName: '47 XL Digitar',
      hbdV: 'OK',
      hbdX: 'OK*',
      boardOrNote: 'HBD-V 平板 010900 OK；HBD-X 配 010905 10mm 凹板完全 OK*（无反中唯独哈苏 X 可全动作！）',
      configuratorLensId: 'schneider-47-xl',
      recommendedBoardIdV: 'arca-b-flat',
      recommendedBoardIdX: 'arca-b-rec10',
    },
    { lensGroup: 'Schneider', lensName: '60 XL Apo-Digitar', hbdV: 'OK', hbdX: 'OK', boardOrNote: 'HBD-V / HBD-X 均以 010900 平板 OK' },
    { lensGroup: 'Schneider', lensName: '60 N Apo-Digitar', hbdV: 'OK', hbdX: 'OK*', boardOrNote: 'HBD-V 平板 OK；HBD-X 需 010905 10mm 凹板（OK*）' },
    { lensGroup: 'Schneider', lensName: '80 N Apo-Digitar', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（010900 平接板）' },
    {
      lensGroup: 'Schneider',
      lensName: '90 N Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: '全卡口 OK（010900 平接板）',
      configuratorLensId: 'schneider-90-n',
      recommendedBoardIdV: 'arca-b-flat',
      recommendedBoardIdX: 'arca-b-flat',
    },
    { lensGroup: 'Schneider', lensName: '100 N Apo-Digitar', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（010900 平接板）' },
    { lensGroup: 'Schneider', lensName: '100 asph. Apo-Digitar', hbdV: 'OK', hbdX: 'OK', boardOrNote: '全卡口 OK（010900 平接板）' },
    {
      lensGroup: 'Schneider',
      lensName: '120 N Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: '全卡口 OK（010900 平接板，近摄可直接切换套装标配 15cm 单轨）',
      configuratorLensId: 'schneider-120-m',
      recommendedBoardIdV: 'arca-b-flat',
      recommendedBoardIdX: 'arca-b-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '120 asph. Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: '全卡口 OK（像场高达 Ø150mm）',
      configuratorLensId: 'schneider-120-m',
      recommendedBoardIdV: 'arca-b-flat',
      recommendedBoardIdX: 'arca-b-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '180 T Apo-Digitar（不在标准清单内）',
      hbdV: 'OK*',
      hbdX: 'OK*',
      boardOrNote: '超出标准清单焦段：须切换套装自带 15cm 单轨 + 长皮腔，推荐 +45mm 礼帽前伸板防后组撞击',
      configuratorLensId: 'schneider-180-t',
      recommendedBoardIdV: 'arca-b-tophat45',
      recommendedBoardIdX: 'arca-b-tophat45',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 17mm f/4L',
      hbdV: 'X',
      hbdX: 'X',
      boardOrNote: '不在 Pico 官方改口目录内',
      configuratorLensId: 'canon-tse-17',
      recommendedBoardIdV: 'arca-b-ef',
      recommendedBoardIdX: 'arca-b-ef',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 24mm f/3.5L II',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: '官方提供工厂拆壳 B-Mount 改口（或直接选购原厂 ARCA 24mm SKU 010524 / ARCA 50mm SKU 010550）',
      configuratorLensId: 'canon-tse-24',
      recommendedBoardIdV: 'arca-b-ef',
      recommendedBoardIdX: 'arca-b-ef',
    },
    {
      lensGroup: '中画幅转接体系',
      lensName: 'Hasselblad HC / HCD 全系 12 支',
      hbdV: 'OK*',
      hbdX: 'OK*',
      boardOrNote: 'SKU 010909 哈苏 H 接板 + SKU 010500 光圈控制盒，全行程动作无限制（明细见独立标签）',
    },
    {
      lensGroup: '中画幅转接体系',
      lensName: 'Phase One 蓝圈 LS / Mamiya 645 全系 22 支',
      hbdV: 'OK*',
      hbdX: 'OK*',
      boardOrNote: 'SKU 010915 M645 接板（蓝圈/AF 必配 010500；手动 Sekor C/N/A 免供电，明细见独立标签）',
    },
    {
      lensGroup: '中画幅转接体系',
      lensName: 'Contax 645 Carl Zeiss T* 全系 9 支',
      hbdV: 'OK*',
      hbdX: 'OK*',
      boardOrNote: 'SKU 010914 Contax 645 接板 + SKU 010500 光圈控制盒（35mm–350mm 及 45–90 变焦，明细见独立标签）',
    },
    {
      lensGroup: '中画幅转接体系',
      lensName: 'Pentax 645 全系 32 支（A / FA / D FA / DA）',
      hbdV: 'OK*',
      hbdX: 'OK*',
      boardOrNote: 'SKU 010912 Pentax 645 纯机械接板（免 010500！70.87mm 超长法兰距；A/FA 27 支带光圈环直控，D FA/DA 5 支无环须拨杆，明细见独立标签）',
    },
  ],
};

// ============================================================================
// 2. ALPA 12 MAX / PLUS / STC — Based on alpa.swiss SB17/SB34 & HXD 190.070.010
// ============================================================================
function makeAlpaChart(
  cameraId: string,
  cameraName: string,
  bodyNote: string
): CameraOfficialLensChart {
  return {
    cameraId,
    cameraName,
    brand: 'ALPA',
    sourceLabel: 'ALPA 官方镜头与 HXD 适配器规范（alpa.swiss / ALPA Product Catalog）',
    asteriskRule:
      '*带星号需按 ALPA 模块化法兰距配对应 SB34 短镜筒（配 HXD 190.070.010 总垫片 28mm）或长焦延伸筒（LB）',
    hbdVLabel: 'CFV 100C（HAA Mk II · 190.010.018）',
    hbdXLabel: 'X2D 100C（HXD · 190.070.010）',
    systemNotes: [
      `机身架构：${bodyNote}`,
      'ALPA HXD（190.070.010）官方核心法则：SB17 镜筒需 11mm 间距（匹配 ALPA TC 机身）；MAX / PLUS / STC 移轴机身厚度大，搭配 X2D 100C 时须选用 SB34 短镜筒（28mm 总间隔）以避开 X2D 手柄并合焦无穷远，同时支持多张接片。',
      '佳能 EF/TS-E 镜头在纯机械 ALPA 12 MAX / PLUS / STC 上无原厂电子接板；alpa.swiss 官方方案需搭配带焦平面快门的 ALPA 12 FPS + ALPA Lens Module Canon EF。',
    ],
    rows: [
      { lensGroup: 'Rodenstock HR', lensName: '23 HR Digaron-S (LB)', hbdV: 'OK', hbdX: 'X', boardOrNote: 'CFV 配 HAA Mk II 原生 OK；无 SB34 不可上 MAX/PLUS/STC+HXD' },
      { lensGroup: 'Rodenstock HR', lensName: '28 HR Digaron-S (LB)', hbdV: 'OK', hbdX: 'X', boardOrNote: 'CFV 原生 OK；后焦短不支持 HXD 接移轴机身' },
      { lensGroup: 'Rodenstock HR', lensName: '32 HR Digaron-W (LB)', hbdV: 'OK', hbdX: 'X', boardOrNote: 'CFV 原生 OK；无 SB34 选项' },
      { lensGroup: 'Rodenstock HR', lensName: '40 HR Digaron-W (SB17 / SB34)', hbdV: 'OK', hbdX: 'OK*', boardOrNote: 'CFV 用 SB17/LB 均 OK；X2D + MAX/PLUS/STC 须选 SB34 版配 HXD' },
      { lensGroup: 'Rodenstock HR', lensName: '50 HR Digaron-W (SB17 / SB34)', hbdV: 'OK', hbdX: 'OK*', boardOrNote: 'CFV 全系 OK；X2D + HXD 须选 SB34 短镜筒' },
      { lensGroup: 'Rodenstock HR', lensName: '70 HR Digaron-W (SB34 / LB)', hbdV: 'OK', hbdX: 'OK*', boardOrNote: 'SB34 版在 MAX/PLUS/STC + HXD 上支持全移轴与多张接片' },
      { lensGroup: 'Rodenstock HR', lensName: '90 HR Digaron-SW (SB34 / LB)', hbdV: 'OK', hbdX: 'OK*', boardOrNote: 'SB34 版在 HAA 与 HXD 上均完全兼容，像场 Ø120mm' },
      { lensGroup: 'Rodenstock HR', lensName: '138 HR Digaron-SW Float (SB34)', hbdV: 'OK*', hbdX: 'OK*', boardOrNote: '需配长焦延伸环，HAA/HXD 均支持' },
      {
        lensGroup: 'Schneider',
        lensName: '35 XL Apo-Digitar (LB / SB17)',
        hbdV: 'OK',
        hbdX: 'X',
        boardOrNote: 'CFV + HAA Mk II 原生 OK；FFD 39.4mm 无法在 HXD + X2D 上合焦无穷远',
        configuratorLensId: 'schneider-35-xl',
        recommendedBoardIdV: 'alpa-sb17',
        recommendedBoardIdX: 'alpa-sb17',
      },
      {
        lensGroup: 'Schneider',
        lensName: '38 XL Super-Angulon (SB17 / SB34 / LB)',
        hbdV: 'OK',
        hbdX: 'OK*',
        boardOrNote: 'ALPA 历史经典 38mm 广角镜筒（Ø137mm 巨幅像场）；X2D + HXD 须用 SB34 短镜筒避开手柄',
        configuratorLensId: 'schneider-38-xl',
        recommendedBoardIdV: 'alpa-sb17',
        recommendedBoardIdX: 'alpa-sb17',
      },
      {
        lensGroup: 'Schneider',
        lensName: '47 XL Apo-Digitar (SB17 / SB34)',
        hbdV: 'OK',
        hbdX: 'OK*',
        boardOrNote: 'CFV 用 SB17/LB 均 OK；X2D + HXD 须用 SB34 短镜筒避开手柄并合焦无穷远',
        configuratorLensId: 'schneider-47-xl',
        recommendedBoardIdV: 'alpa-sb17',
        recommendedBoardIdX: 'alpa-sb17',
      },
      {
        lensGroup: 'Schneider',
        lensName: '60 XL Apo-Digitar (SB17 / SB34)',
        hbdV: 'OK',
        hbdX: 'OK*',
        boardOrNote: 'CFV 均 OK；X2D + HXD 选 SB34 版全功能兼容',
      },
      {
        lensGroup: 'Schneider',
        lensName: '90 N Apo-Digitar (SB34 / LB)',
        hbdV: 'OK',
        hbdX: 'OK*',
        boardOrNote: 'CFV 原生 OK；SB34 版经 HXD (190.070.010) 完整支持 X2D 移轴与接片',
        configuratorLensId: 'schneider-90-n',
        recommendedBoardIdV: 'alpa-sb17',
        recommendedBoardIdX: 'alpa-sb17',
      },
      {
        lensGroup: 'Schneider',
        lensName: '120 M / Asph. Apo-Digitar (SB34 / LB)',
        hbdV: 'OK*',
        hbdX: 'OK*',
        boardOrNote: '需配 ALPA 长焦延伸筒（+68mm 级别），HAA / HXD 均官方支持多张接片',
        configuratorLensId: 'schneider-120-m',
        recommendedBoardIdV: 'alpa-lb-long',
        recommendedBoardIdX: 'alpa-lb-long',
      },
      {
        lensGroup: 'Schneider',
        lensName: '180 T Apo-Digitar (LB + 延伸筒)',
        hbdV: 'OK*',
        hbdX: 'OK*',
        boardOrNote: '需超长延伸镜筒组 + 三脚架镜头托架防微震，HAA / HXD 均可合焦',
        configuratorLensId: 'schneider-180-t',
        recommendedBoardIdV: 'alpa-lb-long',
        recommendedBoardIdX: 'alpa-lb-long',
      },
      {
        lensGroup: 'Canon TS-E',
        lensName: 'Canon TS-E 17mm f/4L',
        hbdV: 'X',
        hbdX: 'X',
        boardOrNote: '纯机械机身无原厂 EF 接板（官方仅支持 ALPA 12 FPS + ALPA Canon EF 模块）',
        configuratorLensId: 'canon-tse-17',
        recommendedBoardIdV: 'alpa-ef-elec',
        recommendedBoardIdX: 'alpa-ef-elec',
      },
      {
        lensGroup: 'Canon TS-E',
        lensName: 'Canon TS-E 24mm f/3.5L II',
        hbdV: 'X',
        hbdX: 'X',
        boardOrNote: '纯机械机身无原厂 EF 接板（官方需 ALPA 12 FPS 机身驱动电子光圈）',
        configuratorLensId: 'canon-tse-24',
        recommendedBoardIdV: 'alpa-ef-elec',
        recommendedBoardIdX: 'alpa-ef-elec',
      },
    ],
  };
}

// ============================================================================
// 3. CAMBO WRS-1600 & CAMBO ACTUS-XCD / MV — Based on cambo.com Lens Guides
// ============================================================================
const CAMBO_WRS_CHART: CameraOfficialLensChart = {
  cameraId: 'cambo-wrs-1600',
  cameraName: 'Cambo WRS-1600',
  brand: 'Cambo',
  sourceLabel: 'Cambo Wide RS 官方镜头板目录（cambo.com / cambousa.com）',
  asteriskRule: '*带星号需配 WRS 长焦延伸筒（Spacer）或 WRE-CA 电子光圈控制板',
  hbdVLabel: 'CFV 100C（Cambo SLW-80 V 口板）',
  hbdXLabel: 'X2D 100C（WRS 不支持一体机）',
  systemNotes: [
    'Cambo WRS-1600 专为独立数字后背（如 CFV 100C + SLW-80）打造，支持免拆机身旋转横竖构图，不支持直接挂载一体式 X2D 100C 机身（官方为 X2D 提供 Actus-XCD 或 CA-XCD 直转环）。',
    '所有施耐德 Apo-Digitar 与罗敦司得 HR 镜头均由 Cambo 工厂装入带螺旋调焦环的 WRS 专属镜板；佳能 TS-E 17/24mm 通过官方 WRE-CA 内置锂电 OLED 电子光圈板完美驱动。',
  ],
  rows: [
    { lensGroup: 'Rodenstock HR', lensName: '23 / 28 / 32 HR Digaron', hbdV: 'OK', hbdX: 'X', boardOrNote: 'WRS 专属调焦镜板（23–32mm 超广全系原生适配 CFV 100C）' },
    { lensGroup: 'Rodenstock HR', lensName: '40 / 50 / 70 / 90 HR Digaron', hbdV: 'OK', hbdX: 'X', boardOrNote: 'WRS 专属调焦镜板（可选 Tilt/Swing 镜板版本）' },
    { lensGroup: 'Rodenstock HR', lensName: '100 / 138 HR Digaron', hbdV: 'OK*', hbdX: 'X', boardOrNote: 'WRS 长焦调焦镜板 + 对应 Spacer 延伸环' },
    {
      lensGroup: 'Schneider',
      lensName: '35 XL Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: 'WRS 专属调焦镜板（原厂或 Cambo 官方 Retrofit）',
      configuratorLensId: 'schneider-35-xl',
      recommendedBoardIdV: 'cambo-wrs-flat',
      recommendedBoardIdX: 'cambo-wrs-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '38 XL Super-Angulon',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: 'WRS 专属调焦镜板（支持 Retrofit），Ø137mm 巨幅像场轻松跑满 ±20mm 全向移轴',
      configuratorLensId: 'schneider-38-xl',
      recommendedBoardIdV: 'cambo-wrs-flat',
      recommendedBoardIdX: 'cambo-wrs-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '47 XL Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: 'WRS 标准调焦镜板，113mm 像场完美发挥 ±20mm 移轴',
      configuratorLensId: 'schneider-47-xl',
      recommendedBoardIdV: 'cambo-wrs-flat',
      recommendedBoardIdX: 'cambo-wrs-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '60 XL / 72 L / 80 N Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: 'WRS 标准调焦镜板直装',
    },
    {
      lensGroup: 'Schneider',
      lensName: '90 N Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: 'WRS 标准调焦镜板直装',
      configuratorLensId: 'schneider-90-n',
      recommendedBoardIdV: 'cambo-wrs-flat',
      recommendedBoardIdX: 'cambo-wrs-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '120 M / Asph. Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: 'WRS 长焦镜板 + Spacer 延伸筒组',
      configuratorLensId: 'schneider-120-m',
      recommendedBoardIdV: 'cambo-wrs-ext',
      recommendedBoardIdX: 'cambo-wrs-ext',
    },
    {
      lensGroup: 'Schneider',
      lensName: '180 T Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: 'WRS 超长延伸筒组（旋转机身时须托扶镜头前段）',
      configuratorLensId: 'schneider-180-t',
      recommendedBoardIdV: 'cambo-wrs-ext',
      recommendedBoardIdX: 'cambo-wrs-ext',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 17mm f/4L',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: '官方 Cambo WRE-CA 内置锂电 OLED 电子光圈控制板 + CFV 电子快门',
      configuratorLensId: 'canon-tse-17',
      recommendedBoardIdV: 'cambo-wrs-ef',
      recommendedBoardIdX: 'cambo-wrs-ef',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 24mm f/3.5L II',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: '官方 Cambo WRE-CA 电子光圈控制板（WRS 最经典超广电子方案）',
      configuratorLensId: 'canon-tse-24',
      recommendedBoardIdV: 'cambo-wrs-ef',
      recommendedBoardIdX: 'cambo-wrs-ef',
    },
  ],
};

const CAMBO_ACTUS_CHART: CameraOfficialLensChart = {
  cameraId: 'cambo-actus',
  cameraName: 'Cambo Actus-XCD / MV',
  brand: 'Cambo',
  sourceLabel: 'Cambo Actus 官方镜头兼容性指南（cambo.com Actus Lens Guide）',
  asteriskRule:
    '*带星号需配 AC-212 广角单折皮腔（超广角）、ACB-0R 12mm 凹板、ACB-CA 电子板或 AC-372 长轨 / +40mm 礼帽板（180mm）',
  hbdVLabel: 'Actus-DB · CFV 100C（SLW-80）',
  hbdXLabel: 'Actus-XCD · X2D 100C（AC-793）',
  systemNotes: [
    '根据 Cambo Actus 官方指南：X2D 100C（AC-793，法兰距 18.14mm）搭配独立 Copal #0 技术镜头的物理下限为 32–35mm（且必须换装 AC-212 单折广角皮腔，移轴高度受限）；32mm 以下需选用 Cambo 一体化 Actar 15 / 19 / 20 / 24mm 镜头。',
    '40–47mm 及以上焦段在 Actus-XCD 上配合 AC-212 广角皮腔（或 47mm 配 ACB-0R 凹板）可舒适获得充足移轴与俯仰空间；90/120mm 用标配 AC-210 皮腔 + ACB-0 平板即全功能开放。',
    '佳能 TS-E 17/24mm 配 CFV 100C 可用官方 ACB-CA 电子光圈板；配 X2D 100C 时 44mm 法兰距在皮腔上余量不足，Cambo 官方推荐改用 CA-XCD 直转环。',
  ],
  rows: [
    { lensGroup: 'Cambo Actar', lensName: 'Cambo Actar 15 / 19 / 20 / 24mm', hbdV: 'OK', hbdX: 'OK', boardOrNote: '专为 Actus 无反/后背设计的原厂一体化广角镜头（突破 32mm 以下限制）' },
    { lensGroup: 'Rodenstock HR', lensName: '23 / 28 HR Digaron-S', hbdV: 'OK*', hbdX: 'X', boardOrNote: 'Actus-DB 需 AC-212 广角皮腔 + 凹板；Actus-XCD 机械无法合焦无穷远' },
    { lensGroup: 'Rodenstock HR', lensName: '32 HR Digaron-W', hbdV: 'OK*', hbdX: 'NO MOVEMENT*', boardOrNote: 'Actus-DB 需 AC-212 广角皮腔；Actus-XCD 极限压底（必须 AC-212），移轴受限' },
    { lensGroup: 'Rodenstock HR', lensName: '40 HR Digaron-W', hbdV: 'OK', hbdX: 'OK*', boardOrNote: 'Actus-XCD 配 AC-212 广角皮腔可实现良好移轴与俯仰' },
    { lensGroup: 'Rodenstock HR', lensName: '50 / 60 / 70 / 90 / 100 HR', hbdV: 'OK', hbdX: 'OK', boardOrNote: 'ACB-0 平接板全功能 OK（50mm 建议配 AC-212 释放更大移轴）' },
    { lensGroup: 'Rodenstock HR', lensName: '138 HR Digaron-SW Float', hbdV: 'OK*', hbdX: 'OK*', boardOrNote: '建议选配长导轨 AC-372 与长皮腔' },
    {
      lensGroup: 'Schneider',
      lensName: '35 XL Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'NO MOVEMENT*',
      boardOrNote: 'CFV 需 AC-212 广角皮腔 + ACB-0R 12mm 凹板（OK*）；X2D 须 AC-212 + ACB-0R 极限合焦且移轴严重受限',
      configuratorLensId: 'schneider-35-xl',
      recommendedBoardIdV: 'cambo-acb-0r',
      recommendedBoardIdX: 'cambo-acb-0r',
    },
    {
      lensGroup: 'Schneider',
      lensName: '38 XL Super-Angulon',
      hbdV: 'OK',
      hbdX: 'OK*',
      boardOrNote: 'FFD 52.1mm 宽裕：CFV 用 ACB-0 平板 OK；X2D 配 AC-212 广角皮腔 + ACB-0R (12mm 凹板) 支持良好移轴',
      configuratorLensId: 'schneider-38-xl',
      recommendedBoardIdV: 'cambo-acb-0',
      recommendedBoardIdX: 'cambo-acb-0r',
    },
    {
      lensGroup: 'Schneider',
      lensName: '47 XL Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK*',
      boardOrNote: 'CFV 用 ACB-0 平板 OK；X2D 配 AC-212 广角皮腔 + ACB-0R（12mm 凹板）支持实用移轴与俯仰',
      configuratorLensId: 'schneider-47-xl',
      recommendedBoardIdV: 'cambo-acb-0',
      recommendedBoardIdX: 'cambo-acb-0r',
    },
    {
      lensGroup: 'Schneider',
      lensName: '60 XL / 80 N Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: 'ACB-0 平接板全功能 OK',
    },
    {
      lensGroup: 'Schneider',
      lensName: '90 N Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: 'ACB-0 平接板全功能 OK（亦可经 ACB-Linhof 复用 Linhof 镜板）',
      configuratorLensId: 'schneider-90-n',
      recommendedBoardIdV: 'cambo-acb-0',
      recommendedBoardIdX: 'cambo-acb-0',
    },
    {
      lensGroup: 'Schneider',
      lensName: '120 M / Asph. Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: 'ACB-0 平接板全功能 OK（远摄与近摄兼具）',
      configuratorLensId: 'schneider-120-m',
      recommendedBoardIdV: 'cambo-acb-0',
      recommendedBoardIdX: 'cambo-acb-0',
    },
    {
      lensGroup: 'Schneider',
      lensName: '180 T Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'OK*',
      boardOrNote: '需配长导轨 AC-372 / 长皮腔，或在标准轨上使用 ACB +40mm 礼帽前伸板防后组挤压',
      configuratorLensId: 'schneider-180-t',
      recommendedBoardIdV: 'cambo-acb-tophat40',
      recommendedBoardIdX: 'cambo-acb-tophat40',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 17mm f/4L',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: 'Actus-DB 配官方 ACB-CA 电子光圈板 OK*；X2D 请改用 Cambo CA-XCD 直转环',
      configuratorLensId: 'canon-tse-17',
      recommendedBoardIdV: 'cambo-acb-ef',
      recommendedBoardIdX: 'cambo-acb-ef',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 24mm f/3.5L II',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: 'Actus-DB 配官方 ACB-CA 电子光圈板 OK*；X2D 请改用 Cambo CA-XCD 直转环',
      configuratorLensId: 'canon-tse-24',
      recommendedBoardIdV: 'cambo-acb-ef',
      recommendedBoardIdX: 'cambo-acb-ef',
    },
  ],
};

// ============================================================================
// 4. ARCA-SWISS Rm3di & F-Universalis — Based on arca-swiss-usa.com
// ============================================================================
const ARCA_RM3DI_CHART: CameraOfficialLensChart = {
  cameraId: 'arca-rm3di',
  cameraName: 'Arca-Swiss Rm3di',
  brand: 'Arca-Swiss',
  sourceLabel: 'Arca-Swiss R-Line 官方镜头清单（arca-swiss-usa.com · 23–210mm）',
  asteriskRule: '*带星号（≥120mm）需 R-Mount 专用后组延伸 Spacer；佳能 TS-E 需 R-Line Canon 电子光圈套件',
  hbdVLabel: 'HBD - V（CFV 100C 后背）',
  hbdXLabel: 'HBD - X（Rm3di 仅支持数字后背）',
  systemNotes: [
    'Arca-Swiss R-Line 官方支持几乎全部 23mm–210mm 现代技术镜头（Rodenstock HR 与 Schneider Apo-Digitar），统一安装于工厂校准的 R-Mount 刺刀板，共享机身内置调焦环与 ±4.5° 中轴俯仰。',
    '90/100mm 以上长焦（120mm / 150mm / 180mm / 210mm）官方提供配套 R-Mount 延伸环（Spacer）以匹配法兰距。',
    '佳能 TS-E 17/24mm 可卸下前调焦块换装官方 R-Line Canon Aperture Control 套件（OLED + USB 充电），搭配 CFV 100C 电子快门使用。',
  ],
  rows: [
    { lensGroup: 'Rodenstock HR', lensName: '23 / 28 / 32 / 40 / 50 / 70 / 90 HR', hbdV: 'OK', hbdX: 'X', boardOrNote: 'R-Mount 原厂校准板直装（支持 e-Module 磁感应焦距识别）' },
    { lensGroup: 'Rodenstock HR', lensName: '100 / 138 HR Digaron', hbdV: 'OK*', hbdX: 'X', boardOrNote: 'R-Mount 接板 + 官方长焦延伸 Spacer' },
    {
      lensGroup: 'Schneider',
      lensName: '28 XL / 35 XL Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: 'R-Mount 原厂校准板直装（大移轴建议配合 LCC 校色）',
      configuratorLensId: 'schneider-35-xl',
      recommendedBoardIdV: 'arca-r-flat',
      recommendedBoardIdX: 'arca-r-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '38 XL Super-Angulon',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: 'R-Mount 原厂校准板（Copal #0），Ø137mm 超大像场轻松覆盖 +30mm Rise',
      configuratorLensId: 'schneider-38-xl',
      recommendedBoardIdV: 'arca-r-flat',
      recommendedBoardIdX: 'arca-r-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '43 XL / 47 XL Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: 'R-Mount 原厂板直装，47 XL 像场 113mm 完美发挥 +30mm Rise',
      configuratorLensId: 'schneider-47-xl',
      recommendedBoardIdV: 'arca-r-flat',
      recommendedBoardIdX: 'arca-r-flat',
    },
    { lensGroup: 'Schneider', lensName: '60 XL / 80 N / 90 N Apo-Digitar', hbdV: 'OK', hbdX: 'X', boardOrNote: 'R-Mount 原厂板直装，机身共享俯仰', configuratorLensId: 'schneider-90-n', recommendedBoardIdV: 'arca-r-flat', recommendedBoardIdX: 'arca-r-flat' },
    {
      lensGroup: 'Schneider',
      lensName: '120 M / Asph. Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: 'R-Mount + 官方后组长焦延伸 Spacer（共享机身俯仰）',
      configuratorLensId: 'schneider-120-m',
      recommendedBoardIdV: 'arca-r-ext',
      recommendedBoardIdX: 'arca-r-ext',
    },
    {
      lensGroup: 'Schneider',
      lensName: '180 T Apo-Digitar（最高至 210mm）',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: 'R-Mount + 官方长焦延伸 Spacer 组',
      configuratorLensId: 'schneider-180-t',
      recommendedBoardIdV: 'arca-r-ext',
      recommendedBoardIdX: 'arca-r-ext',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 17mm f/4L',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: '官方 R-Line Canon Aperture Control 套件（需拆前调焦块）+ CFV 电子快门',
      configuratorLensId: 'canon-tse-17',
      recommendedBoardIdV: 'arca-r-ef',
      recommendedBoardIdX: 'arca-r-ef',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 24mm f/3.5L II',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: '官方 R-Line Canon Aperture Control 套件 + CFV 电子快门',
      configuratorLensId: 'canon-tse-24',
      recommendedBoardIdV: 'arca-r-ef',
      recommendedBoardIdX: 'arca-r-ef',
    },
  ],
};

const ARCA_UNIVERSALIS_CHART: CameraOfficialLensChart = {
  cameraId: 'arca-f-universalis',
  cameraName: 'Arca-Swiss F-Universalis',
  brand: 'Arca-Swiss',
  sourceLabel: 'Arca-Swiss Universalis 官方镜头与接板指南（arca-swiss-usa.com / arca-shop.de）',
  asteriskRule: '*带星号需配 110×110mm 凹板（10/15mm）+ 广角皮腔，或 110mm Canon 电子光圈控制板',
  hbdVLabel: 'HBD - V（CFV 100C 后背）',
  hbdXLabel: 'HBD - X（X2D 100C 无反后组）',
  systemNotes: [
    'F-Universalis 兼具 110×110mm 大接板、280mm 长单轨与 R-Bayonet / Linhof 96×99mm 缩径转接生态，是从超广角到 180mm/250mm 远摄的全能单轨平台。',
    '搭配 HBD-X（X2D 100C）时，50mm HR / 60mm 及以上焦段全功能无障碍；47mm XL 需配 15mm 凹板 + 广角袋式皮腔；35mm 及更短焦段因无反机身深度受限（NO MOVEMENT* 或 X）。',
    '搭配 HBD-V（CFV 100C）时，全焦段 23mm–250mm 及佳能 TS-E 17/24mm（110mm Canon Aperture Control 电子板）完整覆盖。',
  ],
  rows: [
    { lensGroup: 'Rodenstock HR', lensName: '23 / 28 / 32 HR Digaron', hbdV: 'OK*', hbdX: 'X', boardOrNote: 'HBD-V 配 110mm 凹板 + 广角皮腔 OK*；HBD-X 不支持' },
    { lensGroup: 'Rodenstock HR', lensName: '35 HR / 40 HR Digaron', hbdV: 'OK', hbdX: 'NO MOVEMENT*', boardOrNote: 'HBD-V 完全 OK；HBD-X 需凹板且移轴受无反机身空间限制' },
    { lensGroup: 'Rodenstock HR', lensName: '50 HR Digaron-W', hbdV: 'OK', hbdX: 'OK*', boardOrNote: 'HBD-V 平板 OK；HBD-X 配广角皮腔/浅凹板完全 OK*' },
    { lensGroup: 'Rodenstock HR', lensName: '60 / 70 / 90 / 100 / 138 HR', hbdV: 'OK', hbdX: 'OK', boardOrNote: '110×110mm 平板全功能 OK（280mm 单轨余裕极大）' },
    {
      lensGroup: 'Schneider',
      lensName: '35 XL Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'NO MOVEMENT*',
      boardOrNote: 'HBD-V 配 15mm 凹板 + 广角皮腔 OK*；HBD-X 极限压缩无移轴余量',
      configuratorLensId: 'schneider-35-xl',
      recommendedBoardIdV: 'arca-110-rec15',
      recommendedBoardIdX: 'arca-110-rec15',
    },
    {
      lensGroup: 'Schneider',
      lensName: '38 XL Super-Angulon',
      hbdV: 'OK',
      hbdX: 'OK*',
      boardOrNote: 'HBD-V 平板直装；HBD-X 凭借 52.1mm 后焦配 15mm 凹板 + 广角袋式皮腔 OK*',
      configuratorLensId: 'schneider-38-xl',
      recommendedBoardIdV: 'arca-110-flat',
      recommendedBoardIdX: 'arca-110-rec15',
    },
    {
      lensGroup: 'Schneider',
      lensName: '47 XL Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK*',
      boardOrNote: 'HBD-V 平板 OK；HBD-X 配 15mm 凹板 + 广角袋式皮腔 OK*',
      configuratorLensId: 'schneider-47-xl',
      recommendedBoardIdV: 'arca-110-flat',
      recommendedBoardIdX: 'arca-110-rec15',
    },
    { lensGroup: 'Schneider', lensName: '60 XL / 80 N / 90 N Apo-Digitar', hbdV: 'OK', hbdX: 'OK', boardOrNote: '110mm 平板全功能 OK（可缩径复用 Linhof 96×99mm 镜头板）', configuratorLensId: 'schneider-90-n', recommendedBoardIdV: 'arca-110-flat', recommendedBoardIdX: 'arca-110-flat' },
    {
      lensGroup: 'Schneider',
      lensName: '120 M / Asph. Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: '110mm 平板全功能 OK，支持 1:1 微距与双组齿轮移轴',
      configuratorLensId: 'schneider-120-m',
      recommendedBoardIdV: 'arca-110-flat',
      recommendedBoardIdX: 'arca-110-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '180 T Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: '110mm 平板全功能 OK（280mm 刚性单轨，长焦零垂头）',
      configuratorLensId: 'schneider-180-t',
      recommendedBoardIdV: 'arca-110-flat',
      recommendedBoardIdX: 'arca-110-flat',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 17mm f/4L',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: 'HBD-V 配官方 110mm Canon Aperture Control 电子板 OK*；HBD-X 不支持',
      configuratorLensId: 'canon-tse-17',
      recommendedBoardIdV: 'arca-110-ef',
      recommendedBoardIdX: 'arca-110-ef',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 24mm f/3.5L II',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: 'HBD-V 配官方 110mm Canon Aperture Control 电子板 OK*；HBD-X 不支持',
      configuratorLensId: 'canon-tse-24',
      recommendedBoardIdV: 'arca-110-ef',
      recommendedBoardIdX: 'arca-110-ef',
    },
  ],
};

// ============================================================================
// 5. LINHOF (4 Models) — Based on linhof.com official brochures & Art. 001707
// ============================================================================
const LINHOF_TECHNO_CHART: CameraOfficialLensChart = {
  cameraId: 'linhof-techno',
  cameraName: 'Linhof Techno',
  brand: 'Linhof',
  sourceLabel: 'Linhof 官方 Techno 产品目录与配件表（linhof.com · 23–210mm）',
  asteriskRule:
    '*带星号需配 002755 广角袋式皮腔（23–90mm 推荐）及对应凹板：001047 (6mm) / 001015 (12mm 舒适) / 001085 (21mm 深凹)',
  hbdVLabel: 'CFV 100C（Rapid Change / V 口）',
  hbdXLabel: 'X2D 100C（官方 Art. 001707 转接器）',
  systemNotes: [
    'Linhof 官网明确提供 Art. 001707（M 679 / Techno 专用 Hasselblad X1D/X2D 转接器），使 Linhof Techno 同时原生服务 CFV 100C 与 X2D 100C。',
    '官方参数标明 Techno 搭配 002755 广角袋式皮腔后，数字后背支持 23mm–210mm 全焦段；挂载 X2D 100C（经 001707）时，47mm XL / 50mm HR 配 001015（12mm）或 21mm 深凹板 + 002755 广角皮腔可顺畅合焦移轴，90/120/180mm 用 001016 平板即完全自由。',
    'Linhof 官方目录不提供佳能 EF 电子光圈控制接板（仅适配 Copal #0 或电子镜间快门大画幅镜头）。',
  ],
  rows: [
    { lensGroup: 'Rodenstock HR', lensName: '23 / 28 / 32 HR Digaron', hbdV: 'OK*', hbdX: 'X', boardOrNote: 'CFV 需 002755 广角皮腔 + 001015 / 001085 凹板（官方 23mm 起步）；X2D 后焦不足' },
    { lensGroup: 'Rodenstock HR', lensName: '40 HR Digaron-W', hbdV: 'OK*', hbdX: 'NO MOVEMENT*', boardOrNote: 'CFV 配 001015 + 002755 OK*；X2D + 001707 需深凹板且移轴受限' },
    { lensGroup: 'Rodenstock HR', lensName: '50 / 60 / 70 HR Digaron', hbdV: 'OK', hbdX: 'OK*', boardOrNote: 'CFV 平板/6mm 凹板 OK；X2D + 001707（50mm 配 001015 + 002755）完全 OK*' },
    { lensGroup: 'Rodenstock HR', lensName: '90 / 100 / 138 HR Digaron', hbdV: 'OK', hbdX: 'OK', boardOrNote: '001016 平接板全功能 OK（三轨 250mm 延伸）' },
    {
      lensGroup: 'Schneider',
      lensName: '35 XL Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: 'CFV 配 001015 (12mm 舒适凹板) + 002755 广角皮腔 OK*；X2D + 001707 机身深度超出 39.4mm FFD',
      configuratorLensId: 'schneider-35-xl',
      recommendedBoardIdV: 'linhof-rec12',
      recommendedBoardIdX: 'linhof-rec21',
    },
    {
      lensGroup: 'Schneider',
      lensName: '38 XL Super-Angulon',
      hbdV: 'OK*',
      hbdX: 'OK*',
      boardOrNote: 'CFV 配 001047 (6mm) / 001015 (12mm) + 002755 OK*；X2D 经 001707 配 001015 / 21mm 深凹板 + 002755 OK*',
      configuratorLensId: 'schneider-38-xl',
      recommendedBoardIdV: 'linhof-rec6',
      recommendedBoardIdX: 'linhof-rec12',
    },
    {
      lensGroup: 'Schneider',
      lensName: '47 XL Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'OK*',
      boardOrNote: 'CFV 配 001047 (6mm) / 001015 (12mm) + 002755 OK*；X2D 经 001707 配 001015 / 21mm 深凹板 + 002755 OK*',
      configuratorLensId: 'schneider-47-xl',
      recommendedBoardIdV: 'linhof-rec6',
      recommendedBoardIdX: 'linhof-rec12',
    },
    {
      lensGroup: 'Schneider',
      lensName: '60 XL / 80 N / 90 N Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: '001016 平接板（0mm）直装，CFV 与 X2D (001707) 均无任何机械限制',
      configuratorLensId: 'schneider-90-n',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '120 M / Asph. Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: '001016 平接板直装，250mm 延伸兼顾远摄与近摄',
      configuratorLensId: 'schneider-120-m',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '180 T Apo-Digitar（最高 210mm）',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: '001016 平接板直装，三轨折叠平台稳定承重',
      configuratorLensId: 'schneider-180-t',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 17mm / 24mm',
      hbdV: 'X',
      hbdX: 'X',
      boardOrNote: 'linhof.com 无原厂佳能 EF 电子光圈接板',
      configuratorLensId: 'canon-tse-24',
      recommendedBoardIdV: 'linhof-ef-elec',
      recommendedBoardIdX: 'linhof-ef-elec',
    },
  ],
};

const LINHOF_M679CS_CHART: CameraOfficialLensChart = {
  cameraId: 'linhof-m679cs',
  cameraName: 'Linhof M 679cs',
  brand: 'Linhof',
  sourceLabel: 'Linhof M 679cs 官方系统手册（linhof.com · 23–210mm）',
  asteriskRule:
    '*带星号需配 M 679 广角袋式皮腔 + 001094 双层凹板（超广），或经 Art. 001100 适配器复用 96×99mm 接板',
  hbdVLabel: 'CFV 100C（Rapid Change 滑轨）',
  hbdXLabel: 'X2D 100C（官方 Art. 001707 转接器）',
  systemNotes: [
    'Linhof M 679cs 与 Techno 共享官方 Art. 001707（Hasselblad X1D/X2D 专用后组转接器），可在 4.5kg 实验室级双轨平台上挂载 X2D 100C。',
    '326mm 超长双轨延伸使 90 / 120 / 180 / 210mm 拥有极高防微震刚性；通过 Art. 001100 可完整复用全套 Linhof 96×99mm 接板（001016 / 001047 / 001015 / 001085）。',
  ],
  rows: [
    { lensGroup: 'Rodenstock HR', lensName: '23 / 28 / 32 HR Digaron', hbdV: 'OK*', hbdX: 'X', boardOrNote: 'CFV 需 M 679 广角皮腔 + 001094 双层凹板；X2D 后焦不足' },
    { lensGroup: 'Rodenstock HR', lensName: '40 / 50 / 70 / 90 / 138 HR', hbdV: 'OK*', hbdX: 'OK*', boardOrNote: 'CFV 全系 OK；X2D (001707) 50mm 及以上完全 OK（40mm 受限）' },
    {
      lensGroup: 'Schneider',
      lensName: '35 XL Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: 'CFV 需 001094 双层凹板 / 001085 深凹板 + M 679 广角皮腔；X2D + 001707 不可合焦',
      configuratorLensId: 'schneider-35-xl',
      recommendedBoardIdV: 'linhof-rec21',
      recommendedBoardIdX: 'linhof-rec21',
    },
    {
      lensGroup: 'Schneider',
      lensName: '38 XL Super-Angulon',
      hbdV: 'OK*',
      hbdX: 'OK*',
      boardOrNote: 'CFV 配 001015 (12mm) + M 679 广角皮腔 OK*；X2D + 001707 配 001085 / 001094 深凹板 + 广角皮腔 OK*',
      configuratorLensId: 'schneider-38-xl',
      recommendedBoardIdV: 'linhof-rec12',
      recommendedBoardIdX: 'linhof-rec21',
    },
    {
      lensGroup: 'Schneider',
      lensName: '47 XL Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'OK*',
      boardOrNote: 'CFV 配 001015 (12mm) + 广角皮腔 OK*；X2D + 001707 配 001085 / 001094 深凹板 + 广角皮腔 OK*',
      configuratorLensId: 'schneider-47-xl',
      recommendedBoardIdV: 'linhof-rec12',
      recommendedBoardIdX: 'linhof-rec21',
    },
    {
      lensGroup: 'Schneider',
      lensName: '90 N Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: '001016 平板（经 001100）或 M 679 平板，全向微调齿轮无约束',
      configuratorLensId: 'schneider-90-n',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '120 M / Asph. Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: '326mm 双轨延伸，实验室级建筑正射复现',
      configuratorLensId: 'schneider-120-m',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '180 T Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'OK',
      boardOrNote: '4.5kg 双轨零垂头，CFV 与 X2D (001707) 均极佳',
      configuratorLensId: 'schneider-180-t',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 17mm / 24mm',
      hbdV: 'X',
      hbdX: 'X',
      boardOrNote: 'linhof.com 无原厂 EF 电子光圈接板',
      configuratorLensId: 'canon-tse-24',
      recommendedBoardIdV: 'linhof-ef-elec',
      recommendedBoardIdX: 'linhof-ef-elec',
    },
  ],
};

const LINHOF_MT3000_CHART: CameraOfficialLensChart = {
  cameraId: 'linhof-mt-3000',
  cameraName: 'Linhof Master Technika 3000',
  brand: 'Linhof',
  sourceLabel: 'Linhof Master Technika 3000 官方规范（linhof.com · 内置广角轨 38/47/58mm）',
  asteriskRule:
    '*带星号需启用机身内置广角调焦轨 + 001015（12mm Comfort 舒适凹板，内置前置光圈刻度与预视拨杆）或 001085 深凹板',
  hbdVLabel: 'CFV 100C（4×5 国际后背转接）',
  hbdXLabel: 'X2D 100C（无原厂 4×5 转接）',
  systemNotes: [
    'Master Technika 3000 相比经典 Technika 最大的升级在于机身底板内置超广角辅助调焦轨（侧面旋钮操作），官方针对 38mm / 47mm / 58mm 设有专用无穷远止点。',
    '35mm XL（FFD 39.4mm）比官方 38mm 基准更短，必须搭配 21mm 深凹板且移轴受折叠机壳暗箱内壁严重制约；47mm XL 配 001015 舒适凹板表现可靠；90–180mm 在 430mm 三重延伸导轨上表现如坦克般稳固。',
  ],
  rows: [
    { lensGroup: 'Rodenstock HR', lensName: '23 / 28 / 32 HR Digaron', hbdV: 'X', hbdX: 'X', boardOrNote: '4×5 折叠装甲机壳暗箱过深，不适配 35mm 以下数字超广' },
    { lensGroup: 'Rodenstock HR', lensName: '40 / 50 / 70 / 90 / 138 HR', hbdV: 'OK*', hbdX: 'X', boardOrNote: '40–50mm 须用内置广角轨 + 001015 舒适凹板；70mm 以上直接上 001016 平板' },
    {
      lensGroup: 'Schneider',
      lensName: '35 XL Apo-Digitar',
      hbdV: 'NO MOVEMENT*',
      hbdX: 'X',
      boardOrNote: '低于官方 38mm 内置轨设计下限：需 001085 21mm 深凹板，移轴受机壳暗箱严格限制',
      configuratorLensId: 'schneider-35-xl',
      recommendedBoardIdV: 'linhof-rec21',
      recommendedBoardIdX: 'linhof-rec21',
    },
    {
      lensGroup: 'Schneider',
      lensName: '38 XL Super-Angulon',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: '官方内置广角轨标准适配焦段（配 001015 12mm 舒适凹板，内置 38mm 无穷远止点）',
      configuratorLensId: 'schneider-38-xl',
      recommendedBoardIdV: 'linhof-rec12',
      recommendedBoardIdX: 'linhof-rec12',
    },
    {
      lensGroup: 'Schneider',
      lensName: '47 XL Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: '官方内置广角轨黄金焦段：配 001015 (12mm 舒适凹板) 轻松对焦与实用移轴',
      configuratorLensId: 'schneider-47-xl',
      recommendedBoardIdV: 'linhof-rec12',
      recommendedBoardIdX: 'linhof-rec12',
    },
    {
      lensGroup: 'Schneider',
      lensName: '90 N Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: '001016 平接板，主轨自由发挥 55mm 超大上升',
      configuratorLensId: 'schneider-90-n',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '120 M / Asph. Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: '001016 平接板，430mm 三重折床稳固支持远摄与 1:1 微距',
      configuratorLensId: 'schneider-120-m',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '180 T Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: '001016 平接板，430mm 折床远摄主力',
      configuratorLensId: 'schneider-180-t',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 17mm / 24mm',
      hbdV: 'X',
      hbdX: 'X',
      boardOrNote: '无原厂 EF 接板，且 4×5 机壳深度远超 44mm EF 法兰距',
      configuratorLensId: 'canon-tse-24',
      recommendedBoardIdV: 'linhof-ef-elec',
      recommendedBoardIdX: 'linhof-ef-elec',
    },
  ],
};

const LINHOF_KARDAN_CHART: CameraOfficialLensChart = {
  cameraId: 'linhof-kardan-re',
  cameraName: 'Linhof Kardan re 45',
  brand: 'Linhof',
  sourceLabel: 'Linhof Kardan 45 单轨官方系统规范（linhof.com）',
  asteriskRule: '*带星号需换装 4×5 广角袋式皮腔 + 001094 双层凹板 / 001015 舒适凹板',
  hbdVLabel: 'CFV 100C（4×5 国际旋转背 + V 接板）',
  hbdXLabel: 'X2D 100C（无原厂 4×5 转接）',
  systemNotes: [
    'Kardan re 45 拥有 420mm 对称单轨与 ±30° 以上全自由度倾角/摇摆，原生采用 Kardan 方板并可通过标准缩径框直装 Linhof 96×99mm 镜头板。',
    '35mm / 47mm 须换装广角袋式皮腔并配 001094 双层凹板或 001015 舒适凹板；90 / 120 / 180mm 表现极度从容。',
  ],
  rows: [
    { lensGroup: 'Rodenstock HR', lensName: '23 / 28 / 32 HR Digaron', hbdV: 'X', hbdX: 'X', boardOrNote: '4×5 标准框体最小压缩距偏大，不建议用于 35mm 以下极短后焦数字广角' },
    { lensGroup: 'Rodenstock HR', lensName: '40 / 50 / 70 / 90 / 138 HR', hbdV: 'OK*', hbdX: 'X', boardOrNote: '40–50mm 需袋式广角皮腔 + 凹板；70mm 以上平接板全自由度 OK' },
    {
      lensGroup: 'Schneider',
      lensName: '35 XL Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: '需换装广角袋式皮腔 + 001094 双层凹板 / 001085 深凹板',
      configuratorLensId: 'schneider-35-xl',
      recommendedBoardIdV: 'linhof-rec21',
      recommendedBoardIdX: 'linhof-rec21',
    },
    {
      lensGroup: 'Schneider',
      lensName: '38 XL Super-Angulon',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: '配广角袋式皮腔 + 001015 (12mm 舒适凹板) 释放 Ø137mm 巨幅像场',
      configuratorLensId: 'schneider-38-xl',
      recommendedBoardIdV: 'linhof-rec12',
      recommendedBoardIdX: 'linhof-rec12',
    },
    {
      lensGroup: 'Schneider',
      lensName: '47 XL Apo-Digitar',
      hbdV: 'OK*',
      hbdX: 'X',
      boardOrNote: '配广角袋式皮腔 + 001015 (12mm 舒适凹板) 释放 45mm 大上升',
      configuratorLensId: 'schneider-47-xl',
      recommendedBoardIdV: 'linhof-rec12',
      recommendedBoardIdX: 'linhof-rec12',
    },
    {
      lensGroup: 'Schneider',
      lensName: '90 N Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: 'Kardan 平板或转接 001016 平板，无约束移轴',
      configuratorLensId: 'schneider-90-n',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '120 M / Asph. Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: '420mm 单轨游刃有余，全对称倾角与摇摆',
      configuratorLensId: 'schneider-120-m',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Schneider',
      lensName: '180 T Apo-Digitar',
      hbdV: 'OK',
      hbdX: 'X',
      boardOrNote: '经典工作室大型单轨远摄基准',
      configuratorLensId: 'schneider-180-t',
      recommendedBoardIdV: 'linhof-flat',
      recommendedBoardIdX: 'linhof-flat',
    },
    {
      lensGroup: 'Canon TS-E',
      lensName: 'Canon TS-E 17mm / 24mm',
      hbdV: 'X',
      hbdX: 'X',
      boardOrNote: '无原厂 EF 电子光圈接板',
      configuratorLensId: 'canon-tse-24',
      recommendedBoardIdV: 'linhof-ef-elec',
      recommendedBoardIdX: 'linhof-ef-elec',
    },
  ],
};

export const ALL_CAMERA_OFFICIAL_LENS_CHARTS: CameraOfficialLensChart[] = [
  ARCA_PICO_CHART,
  makeAlpaChart(
    'alpa-12-max',
    'ALPA 12 MAX',
    '双轴大行程平板机（Rise +25 / Fall -18 / Shift ±18mm），可独立控制前后双维度移轴。'
  ),
  makeAlpaChart(
    'alpa-12-plus',
    'ALPA 12 PLUS',
    '单平面双向对称大移轴平板机（±20mm 全向），2016 推出，双层结构兼顾刚性与 ±20mm 行程。'
  ),
  makeAlpaChart(
    'alpa-12-stc',
    'ALPA 12 STC',
    '540g 超轻量化单轴移轴平板机（±18mm，横竖需旋转机身切换移轴方向）。'
  ),
  CAMBO_WRS_CHART,
  CAMBO_ACTUS_CHART,
  ARCA_RM3DI_CHART,
  ARCA_UNIVERSALIS_CHART,
  LINHOF_TECHNO_CHART,
  LINHOF_M679CS_CHART,
  LINHOF_MT3000_CHART,
  LINHOF_KARDAN_CHART,
];

export interface XianyuQuote {
  label: string;
  note: string;
}

/**
 * Exhaustive Xianyu (闲鱼) secondary-market RMB reference quotes covering every lens entry
 * across all 12 official technical camera compatibility charts (Copal #0 bare lens vs ALPA/Arca/Cambo barrels).
 */
export function getOfficialChartLensXianyuPrice(
  lensGroup: string,
  lensName: string
): XianyuQuote {
  const n = lensName.toLowerCase();
  const g = lensGroup.toLowerCase();
  const isAlpaBarrel = n.includes('(lb') || n.includes('(sb') || n.includes('sb17') || n.includes('sb34');

  // 1. Hasselblad HC / HCD & Canon TS-E & Cambo Actar
  if (n.includes('hasselblad hc')) {
    return {
      label: '¥3,500 – ¥18,500',
      note: 'HC 80 最亲民约 ¥3.5k 起；详见上方 Pico 哈苏 HC/HCD 报价清单',
    };
  }
  if (n.includes('ts-e 17mm / 24mm')) {
    return {
      label: '¥8,000 – ¥12,800',
      note: '24mm II 约 ¥8k–10.8k；17mm f/4L 约 ¥9.5k–12.8k',
    };
  }
  if (n.includes('ts-e 17')) {
    return {
      label: '¥9,500 – ¥12,800',
      note: '95 新全套主流 ¥11k–12.5k；镜面微瑕 ¥9.5k 起',
    };
  }
  if (n.includes('ts-e 24')) {
    return {
      label: '¥8,000 – ¥10,800',
      note: '流通充足；极新 ¥9.5k–10.8k，成色一般 ¥8k 起',
    };
  }
  if (n.includes('actar')) {
    return {
      label: '¥12,000 – ¥22,000',
      note: 'Cambo Actus 专用广角群，闲鱼流通少多为代购/二手',
    };
  }

  // 2. Rodenstock HR Digaron (Combined Multi-Focal Ranges first)
  if (n.includes('23 / 28 / 32 / 40 / 50 / 70 / 90')) {
    return {
      label: '¥20,000 – ¥55,000',
      note: '28/70 HR 约 ¥20k–36k；32 HR-W / 90 HR-SW 约 ¥35k–55k',
    };
  }
  if (n.includes('23 / 28 / 32')) {
    return {
      label: '¥20,000 – ¥55,000',
      note: '28 HR-S 约 ¥20k–32k；23 HR-S ¥26k–40k；32 HR-W ¥38k–55k',
    };
  }
  if (n.includes('23 / 28 hr')) {
    return {
      label: '¥20,000 – ¥40,000',
      note: '28 HR-S 裸头 ¥20k–26k；23 HR-S 裸头 ¥26k–34k',
    };
  }
  if (n.includes('35 hr / 40 hr')) {
    return {
      label: '¥16,000 – ¥42,000',
      note: '35 HR-S 约 ¥16k–25k；40 HR-W 约 ¥28k–42k',
    };
  }
  if (n.includes('40 / 50 / 70 / 90 / 138')) {
    return {
      label: '¥24,000 – ¥82,000',
      note: '40/50/70 HR 约 ¥24k–42k；90/138 SW 约 ¥35k–82k',
    };
  }
  if (n.includes('40 / 50 / 70 / 90')) {
    return {
      label: '¥24,000 – ¥52,000',
      note: '70 HR-W ¥24k–36k；40/50 HR-W ¥26k–42k；90 HR-SW ¥35k–52k',
    };
  }
  if (n.includes('50 / 60 / 70 / 90 / 100')) {
    return {
      label: '¥18,000 – ¥52,000',
      note: '60/100 HR-S 约 ¥18k–28k；50/70/90 HR 约 ¥24k–52k',
    };
  }
  if (n.includes('60 / 70 / 90 / 100 / 138')) {
    return {
      label: '¥18,000 – ¥82,000',
      note: '60/100 HR-S 约 ¥18k–28k；138 HR-SW 旗舰约 ¥58k–82k',
    };
  }
  if (n.includes('50 / 60 / 70 hr')) {
    return {
      label: '¥18,000 – ¥39,000',
      note: '60 HR-S ¥18k–27k；70 HR-W ¥24k–36k；50 HR-W ¥26k–39k',
    };
  }
  if (n.includes('90 / 100 / 138')) {
    return {
      label: '¥18,000 – ¥82,000',
      note: '100 HR-S ¥18k–28k；90 HR-SW ¥35k–52k；138 HR-SW ¥58k–82k',
    };
  }
  if (n.includes('100 / 138 hr')) {
    return {
      label: '¥18,000 – ¥82,000',
      note: '100 HR-S 约 ¥18k–28k；138 HR-SW Float 极稀缺约 ¥58k–82k',
    };
  }

  // 3. Individual Rodenstock HR Digaron Lenses
  if (n.includes('23 hr')) {
    return isAlpaBarrel
      ? { label: '¥34,000 – ¥46,000', note: 'ALPA 原厂调焦筒版；Copal #0 裸头约 ¥26k–34k' }
      : { label: '¥26,000 – ¥40,000', note: 'Copal #0 裸头 ¥26k–34k；原厂调焦筒版 ¥35k–45k' };
  }
  if (n.includes('28 hr')) {
    return isAlpaBarrel
      ? { label: '¥28,000 – ¥38,000', note: 'ALPA 原厂调焦筒版；Copal #0 裸头约 ¥20k–26k' }
      : { label: '¥20,000 – ¥32,000', note: 'Copal #0 裸头 ¥20k–26k；原厂筒版 ¥28k–36k' };
  }
  if (n.includes('32 hr')) {
    return isAlpaBarrel
      ? { label: '¥46,000 – ¥62,000', note: 'ALPA 32 HR-W 旗舰超广；裸头约 ¥38k–48k' }
      : { label: '¥38,000 – ¥55,000', note: '技术机皇级超广 Ø90mm；原厂调焦筒常达 ¥48k–62k' };
  }
  if (n.includes('35 hr')) {
    return {
      label: '¥16,000 – ¥25,000',
      note: 'Copal #0 裸头 ¥16k–21k；调焦筒版 ¥22k–28k',
    };
  }
  if (n.includes('40 hr')) {
    return isAlpaBarrel
      ? { label: '¥36,000 – ¥48,000', note: 'ALPA SB17/34 版高人气黄金头；裸头 ¥28k–35k' }
      : { label: '¥28,000 – ¥42,000', note: '建筑主力 Ø90mm；裸头 ¥28k–35k，原厂筒 ¥36k–46k' };
  }
  if (n.includes('50 hr')) {
    return isAlpaBarrel
      ? { label: '¥34,000 – ¥45,000', note: 'ALPA SB17/34 调焦筒版；裸头 ¥26k–33k' }
      : { label: '¥26,000 – ¥39,000', note: 'Copal #0 裸头 ¥26k–32k；原厂调焦筒 ¥34k–42k' };
  }
  if (n.includes('60 hr')) {
    return {
      label: '¥18,000 – ¥27,000',
      note: 'HR-S 小像场 Ø70mm，闲鱼流通偏少',
    };
  }
  if (n.includes('70 hr')) {
    return isAlpaBarrel
      ? { label: '¥32,000 – ¥43,000', note: 'ALPA SB34/LB 版；Copal #0 裸头 ¥24k–30k' }
      : { label: '¥24,000 – ¥36,000', note: '全能中焦 Ø100mm；Copal #0 裸头 ¥24k–30k' };
  }
  if (n.includes('90 hr')) {
    return isAlpaBarrel
      ? { label: '¥42,000 – ¥58,000', note: 'ALPA SB34/LB 90 HR-SW 巨像场旗舰；裸头 ¥35k–45k' }
      : { label: '¥35,000 – ¥52,000', note: 'Ø120mm 像场神镜；带光圈环/原厂筒约 ¥42k–55k' };
  }
  if (n.includes('100 hr')) {
    return {
      label: '¥18,000 – ¥28,000',
      note: 'Copal #0 裸头 ¥18k–24k；原厂调焦筒 ¥25k–32k',
    };
  }
  if (n.includes('105 hr')) {
    return {
      label: '¥32,000 – ¥46,000',
      note: '浮动镜组微距旗舰，闲鱼货源稀缺',
    };
  }
  if (n.includes('138 hr')) {
    return {
      label: '¥58,000 – ¥82,000',
      note: '罗敦司得天花板旗舰 Ø110mm，闲鱼罕见多为定制/代购',
    };
  }

  // 4. Rodenstock Apo-Sironar digital
  if (g.includes('apo-sironar') || n.includes('apo-sironar')) {
    if (n.includes('35 ')) return { label: '¥7,500 – ¥12,000', note: '早期数码大画幅广角，性价比高于 HR' };
    if (n.includes('45 ')) return { label: '¥7,000 – ¥11,500', note: 'Copal #0 裸头主流 ¥7.5k–10.5k' };
    if (n.includes('55 ')) return { label: '¥6,500 – ¥10,500', note: '经典 55mm 数码大画幅裸头' };
    if (n.includes('105 ')) return { label: '¥7,500 – ¥12,000', note: '中焦平场解析扎实，裸头约 ¥8k–11k' };
    if (n.includes('120 ')) return { label: '¥8,500 – ¥13,500', note: '120mm 微距/中焦版，主流 ¥9k–13k' };
    if (n.includes('135 ')) return { label: '¥8,000 – ¥13,000', note: '长法兰距裸头，单轨/折床高性价比选择' };
    return { label: '¥7,000 – ¥13,000', note: '罗敦司得早期数码大画幅系列裸头行情' };
  }

  // 5. Schneider Apo-Digitar & Super-Angulon XL (Combined & Individual)
  if (n.includes('28 xl / 35 xl')) {
    return { label: '¥9,000 – ¥25,000', note: '35 XL 裸头 ¥9k–13k；28 XL 稀缺约 ¥16k–25k' };
  }
  if (n.includes('43 xl / 47 xl')) {
    return { label: '¥9,500 – ¥19,000', note: '47 XL 裸头 ¥9.5k–14k；43 XL 裸头 ¥12k–18k' };
  }
  if (n.includes('60 xl / 72 l / 80 n')) {
    return { label: '¥6,500 – ¥16,000', note: '72L/80N 裸头 ¥6.5k–10k；60 XL Ø120mm ¥10k–16k' };
  }
  if (n.includes('60 xl / 80 n / 90 n')) {
    return { label: '¥6,500 – ¥16,000', note: '80N/90N 裸头 ¥6.5k–10.5k；60 XL ¥10k–16k' };
  }
  if (n.includes('60 xl / 80 n')) {
    return { label: '¥6,500 – ¥16,000', note: '80 N 裸头 ¥6.5k–9.5k；60 XL ¥10k–16k' };
  }
  if (n.includes('24 xl')) {
    return { label: '¥14,000 – ¥22,000', note: '超广稀缺，配原厂中心灰更保值' };
  }
  if (n.includes('28 xl')) {
    return { label: '¥16,000 – ¥25,000', note: 'Ø90mm 像场 28mm，Copal #0 裸头 ¥16k–21k' };
  }
  if (n.includes('35 xl')) {
    return isAlpaBarrel
      ? { label: '¥15,000 – ¥22,000', note: 'ALPA 调焦筒版；Copal #0 裸头 ¥9k–13k' }
      : { label: '¥9,000 – ¥16,000', note: 'Copal #0 裸头 ¥9k–13k；原厂调焦筒 ¥15k–22k' };
  }
  if (n.includes('38 xl')) {
    return isAlpaBarrel
      ? { label: '¥11,000 – ¥17,000', note: 'ALPA 调焦筒改装版；Copal #0 裸头 ¥6.5k–9.5k' }
      : { label: '¥6,500 – ¥10,500', note: 'Copal #0 裸头 ¥6.5k–9.5k；配中心灰另加 ¥1.5k–2.5k' };
  }
  if (n.includes('43 xl')) {
    return { label: '¥12,000 – ¥19,000', note: '建筑热门 43mm；ALPA 调焦筒版约 ¥18k–24k' };
  }
  if (n.includes('47 xl')) {
    return isAlpaBarrel
      ? { label: '¥15,000 – ¥22,000', note: 'ALPA SB 调焦筒版；Copal #0 裸头 ¥9.5k–14k' }
      : { label: '¥9,500 – ¥16,500', note: 'Copal #0 裸头 ¥9.5k–14k；原厂筒版 ¥15k–22k' };
  }
  if (n.includes('60 xl')) {
    return isAlpaBarrel
      ? { label: '¥15,000 – ¥21,000', note: 'ALPA SB 版 Ø120mm 像场；裸头 ¥10k–14k' }
      : { label: '¥10,000 – ¥16,000', note: 'Ø120mm 巨像场，Copal #0 裸头 ¥10k–14k' };
  }
  if (n.includes('60 n')) {
    return { label: '¥6,000 – ¥9,500', note: 'Copal #0 裸头高性价比标广' };
  }
  if (n.includes('80 n')) {
    return { label: '¥6,500 – ¥10,000', note: '施耐德经典 80mm 中焦裸头' };
  }
  if (n.includes('90 n')) {
    return isAlpaBarrel
      ? { label: '¥11,000 – ¥16,000', note: 'ALPA SB34/LB 版；Copal #0 裸头 ¥6.5k–9.5k' }
      : { label: '¥6,500 – ¥11,000', note: 'Copal #0 裸头 ¥6.5k–9.5k；原厂筒 ¥11k–16k' };
  }
  if (n.includes('100 asph')) {
    return { label: '¥11,500 – ¥16,500', note: '非球面版本流通稀少，解析力优异' };
  }
  if (n.includes('100 n')) {
    return { label: '¥7,000 – ¥10,500', note: '经典 100mm N 裸头，性价比高' };
  }
  if (n.includes('120 asph')) {
    return { label: '¥15,000 – ¥22,000', note: 'Ø150mm 巨幅像场非球面神镜，闲鱼稀缺' };
  }
  if (n.includes('120 n') || n.includes('120 m')) {
    return isAlpaBarrel
      ? { label: '¥14,000 – ¥22,000', note: 'ALPA 调焦筒版；裸头 M 版 ¥9.5k–14k / Asph ¥15k–22k' }
      : { label: '¥9,500 – ¥18,500', note: '120 N/M 约 ¥9.5k–14k；120 Asph 约 ¥15k–22k' };
  }
  if (n.includes('180 t')) {
    return isAlpaBarrel
      ? { label: '¥13,000 – ¥19,000', note: '含 ALPA 长焦延伸筒套装；裸头 ¥7.5k–11.5k' }
      : { label: '¥7,500 – ¥13,500', note: 'Copal #0 裸头 ¥7.5k–11.5k；长焦延伸板套装 ¥13k–18k' };
  }

  if (n.includes('arca 30mm') || n.includes('010530')) {
    return {
      label: '约 €4,500 HT（新品）',
      note: '2026 新品首发价（折合人民币约 ¥3.5万未税）；另支持 Fuji 30mm 返厂改口 010530.1',
    };
  }
  if (n.includes('arca 24mm') || n.includes('010524')) {
    return {
      label: '¥18,000 – ¥26,000',
      note: 'Arca 原厂 B-Mount 定制镜，国内二手极少；可参考全新订货或 TS-E 24 II 改口方案',
    };
  }
  if (n.includes('arca 50mm') || n.includes('010550')) {
    return {
      label: '¥17,000 – ¥25,000',
      note: 'Arca 原厂 B-Mount 定制标头，国内二手极少；须配 010500 光圈控制盒',
    };
  }
  if (n.includes('contax 645')) {
    return {
      label: '¥4,000 – ¥25,000',
      note: '蔡司 T* 全系 9 支（45/2.8 约 ¥5.5k–8.8k，80/2 约 ¥13.5k–21k，详见康泰时 645 独立标签）',
    };
  }
  if (n.includes('pentax 645')) {
    return {
      label: '¥650 – ¥28,000',
      note: 'A/FA 主力定焦仅 ¥900–¥4,500（FA 35/3.5 约 ¥2.8k–4.5k、A/FA 120 微距约 ¥1.4k–3.5k），详见宾得 645 独立标签',
    };
  }
  if (n.includes('pentax 645')) {
    return {
      label: '¥650 – ¥28,000',
      note: 'A/FA 主力定焦仅 ¥900–¥4,500（FA 35/3.5 约 ¥2.8k–4.5k、A/FA 120 微距约 ¥1.4k–3.5k），详见宾得 645 独立标签',
    };
  }
  if (n.includes('phase one') || n.includes('mamiya 645')) {
    return {
      label: '¥1,200 – ¥38,000',
      note: '玛米亚手动头 ¥1.2k–4.5k，飞思蓝圈 LS ¥12k–38k（详见 Pico 飞思/玛米亚独立标签）',
    };
  }

  return {
    label: '¥8,000 – ¥16,000',
    note: '二手价格视快门成色与是否含原厂调焦筒浮动',
  };
}

