// Chapters III, IV, V (Stages 21–50) — Progressive Escalation Blueprints
// Chapter III (21–30): 倒悬星海 — Warp Portals across disconnected floating islands
// Chapter IV  (31–40): 镜像沙海 — Reverse Gravity (tiles float upward!) + Portals
// Chapter V   (41–50): 永恒圣穹 — 4-Layer Supreme Stacks + Full Symphony of All Mechanics
// Every chapter's 1st stage (21, 31, 41) is a relaxing 1-layer breather onboarding stage!

export const EXT_THEMES = {
  nebulaViolet: {
    skyTop: '#181330', skyMid: '#4b3170', skyBottom: '#e2a4b6',
    stoneTop: '#efe7f2', stoneLitTop: '#fff5d6', stoneLeft: '#c2b0ce', stoneRight: '#8c779e',
    pillarLeft: '#ac98ba', pillarRight: '#78628b', railColor: '#f2bf52'
  },
  emeraldAbyss: {
    skyTop: '#0b2426', skyMid: '#1e5e5a', skyBottom: '#d9cf9b',
    stoneTop: '#e9efe8', stoneLitTop: '#fff8d9', stoneLeft: '#abc0b6', stoneRight: '#779187',
    pillarLeft: '#93aba0', pillarRight: '#617a71', railColor: '#f0bc4d'
  },
  desertMirage: {
    skyTop: '#2d1b18', skyMid: '#99583d', skyBottom: '#f4d39c',
    stoneTop: '#f5eadb', stoneLitTop: '#fff8db', stoneLeft: '#d6baa0', stoneRight: '#a6856e',
    pillarLeft: '#c4a68b', pillarRight: '#917059', railColor: '#f2b83f'
  },
  obsidianGold: {
    skyTop: '#12141f', skyMid: '#343a54', skyBottom: '#d4a65e',
    stoneTop: '#e7e4e0', stoneLitTop: '#fff4cb', stoneLeft: '#aba8b0', stoneRight: '#777582',
    pillarLeft: '#92909c', pillarRight: '#605f6e', railColor: '#f5c049'
  },
  celestialIvory: {
    skyTop: '#1c2640', skyMid: '#566e94', skyBottom: '#f5e6cc',
    stoneTop: '#f7f3ec', stoneLitTop: '#fff9df', stoneLeft: '#ced2dc', stoneRight: '#9ca3b5',
    pillarLeft: '#b9bfd0', pillarRight: '#878fa6', railColor: '#f0b946'
  },
  eternalPrism: {
    skyTop: '#11162a', skyMid: '#3c3a6e', skyBottom: '#e8be8c',
    stoneTop: '#f0ecf4', stoneLitTop: '#fff6d2', stoneLeft: '#beb8d1', stoneRight: '#8881a3',
    pillarLeft: '#a69fbe', pillarRight: '#726b90', railColor: '#f7c552'
  }
};

function makeCells(startP, startQ, rows, overrides = {}) {
  const cells = [];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      if (row[c] === null || row[c] === undefined) continue;
      const lp = startP + c;
      const lq = startQ + r;
      const ov = overrides[`${lp},${lq}`] || {};
      cells.push({
        lp, lq, color: row[c],
        underColors: ov.underColors || null,
        portal: ov.portal || null,
        locked: !!ov.locked,
        crow: !!ov.crow,
        special: ov.special || null,
        sealLayers: ov.sealLayers || 1
      });
    }
  }
  return cells;
}

// Deterministic color rotation helper so reused architectural templates feel visually fresh & never clash
function shiftRows(rows, shift, mod) {
  return rows.map((row) => row.map((v) => (v === null || v === undefined ? null : (v + shift) % mod)));
}

function shiftOverrides(ov, shift, mod) {
  const out = {};
  for (const [k, v] of Object.entries(ov)) {
    const copy = { ...v };
    if (Array.isArray(v.underColors)) {
      copy.underColors = v.underColors.map((c) => (c + shift) % mod);
    }
    out[k] = copy;
  }
  return out;
}

// --- Architectural Blueprint Builders (all mathematically proven 0-overlap, 0-initial-match, Turn-1 illusion!) ---

// Blueprint 1: Portal Islands + Horizontal Bridge (used for L21 breather, L32, L41 breather)
export function makePortalIslandStage({ id, roman, title, subtitle, whisper, moves, colorCount = 4, theme, gravityDir = 1, shift = 0, extraOv = {} }) {
  const s = (rows) => shiftRows(rows, shift, colorCount);
  const ov = (obj) => shiftOverrides(obj, shift, colorCount);
  // Two disconnected floating islands separated by an open chasm at q=2, bridged by Portal A + Slider!
  return {
    id, roman, title, subtitle, whisper, moves, colorCount, theme, gravityDir,
    traveler: { p: 1, q: 6, y: 2 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '星门圣坛', y: 0, pillarDepth: 5.8,
        cells: makeCells(0, 0, s([
          [1, 0, 2],
          [2, 0, 1]
        ]), ov({ '0,1': { portal: 'A' }, ...(extraOv.shrine || {}) }))
      },
      {
        id: 'bridge_1', type: 'slider', label: '星海浮桥', y: 1, pillarDepth: 2.3,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: -1, baseQ: 2,
        cells: makeCells(0, 2, s([[3, 0, 2]]), ov(extraOv.bridge || {}))
      },
      {
        id: 'start_deck', type: 'static', label: '浮空前庭', y: 2, pillarDepth: 4.4,
        cells: makeCells(0, 3, s([
          [3, 0, 3],
          [1, 2, 1],
          [2, 3, 0]
        ]), ov({ '2,4': { portal: 'A' }, ...(extraOv.start || {}) }))
      }
    ]
  };
}

// Blueprint 2: Longitudinal q-Bridge + Cross Slider (L22, L35, L42)
export function makeCrossSliderStage({ id, roman, title, subtitle, whisper, moves, colorCount = 4, theme, gravityDir = 1, shift = 0, extraOv = {} }) {
  const s = (rows) => shiftRows(rows, shift, colorCount);
  const ov = (obj) => shiftOverrides(obj, shift, colorCount);
  return {
    id, roman, title, subtitle, whisper, moves, colorCount, theme, gravityDir,
    traveler: { p: 2, q: 7, y: 3 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '穹顶圣坛', y: 0, pillarDepth: 6.4,
        cells: makeCells(0, 0, s([
          [1, 2, 0, 3],
          [0, 2, 3, 1]
        ]), ov(extraOv.shrine || {}))
      },
      {
        id: 'left_arch', type: 'static', label: '侧翼石廊', y: 1, pillarDepth: 4.8,
        cells: makeCells(0, 2, s([[3], [1]]), ov(extraOv.left || {}))
      },
      {
        id: 'q_bridge', type: 'slider', label: '纵移桥', y: 1.5, pillarDepth: 2.3,
        axis: 'q', minOffset: 0, maxOffset: 1, initialOffset: 1,
        cells: makeCells(1, 2, s([[2, 0]]), ov(extraOv.qBridge || {}))
      },
      {
        id: 'p_bridge', type: 'slider', label: '横移桥', y: 2, pillarDepth: 2.2,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: -1, baseQ: 4,
        cells: makeCells(1, 4, s([[3, 1, 2]]), ov(extraOv.pBridge || {}))
      },
      {
        id: 'start_deck', type: 'static', label: '星沙前庭', y: 3, pillarDepth: 4.4,
        cells: makeCells(0, 5, s([
          [2, 0, 1, 3],
          [0, 3, 1, 2]
        ]), ov(extraOv.start || {}))
      }
    ]
  };
}

// Blueprint 3: L-Shaped Penrose + Vertical Sky Elevator (+ optional Rotator) (L23, L33, L37, L44)
export function makeLElevatorStage({ id, roman, title, subtitle, whisper, moves, colorCount = 4, theme, gravityDir = 1, shift = 0, useRotator = false, extraOv = {} }) {
  const s = (rows) => shiftRows(rows, shift, colorCount);
  const ov = (obj) => shiftOverrides(obj, shift, colorCount);

  if (useRotator) {
    return {
      id, roman, title, subtitle, whisper, moves, colorCount, theme, gravityDir,
      traveler: { p: 4, q: 7, y: 4 },
      shrine: { p: 1, q: -1, y: 0 },
      platforms: [
        {
          id: 'shrine_deck', type: 'static', label: '折廊星碑', y: 0, pillarDepth: 7.2,
          cells: makeCells(0, 0, s([
            [3, 0, 2],
            [1, 0, 3]
          ]), ov(extraOv.shrine || {}))
        },
        {
          id: 'turntable_1', type: 'rotator', label: '回旋圣塔', y: 1, pillarDepth: 4.8,
          centerP: 1, centerQ: 3,
          cells: makeCells(0, 2, s([
            [2, 1, 0],
            [0, 3, 2],
            [1, 2, 3]
          ]), ov(extraOv.rot || {}))
        },
        {
          id: 'elev_1', type: 'elevator', label: '升空石柱', y: 3, renderLayer: 2.5, pillarDepth: 4.2,
          minOffset: -1, maxOffset: 0, initialOffset: -1,
          cells: makeCells(3, 2, s([
            [1, 2],
            [3, 0]
          ]), ov(extraOv.elev || {}))
        },
        {
          id: 'start_deck', type: 'static', label: '东南折庭', y: 4, pillarDepth: 4.2,
          cells: makeCells(2, 5, s([
            [0, 1, 3, 2],
            [2, 3, 1, 0]
          ]), ov(extraOv.start || {}))
        }
      ]
    };
  }

  return {
    id, roman, title, subtitle, whisper, moves, colorCount, theme, gravityDir,
    traveler: { p: 3, q: 7, y: 4 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '悬空圣坛', y: 0, pillarDepth: 6.8,
        cells: makeCells(0, 0, s([
          [1, 2, 0],
          [3, 1, 0]
        ]), ov(extraOv.shrine || {}))
      },
      {
        id: 'left_wing', type: 'static', label: '孤壁回廊', y: 1, pillarDepth: 5.2,
        cells: makeCells(0, 2, s([
          [2, 3],
          [null, 2],
          [0, 1]
        ]), ov(extraOv.left || {}))
      },
      {
        id: 'elev_1', type: 'elevator', label: '升空碑柱', y: 3, renderLayer: 2.5, pillarDepth: 4.2,
        minOffset: -1, maxOffset: 0, initialOffset: -1,
        cells: makeCells(2, 2, s([
          [0, 1],
          [3, 2]
        ]), ov(extraOv.elev || {}))
      },
      {
        id: 'start_deck', type: 'static', label: '星沙前庭', y: 4, pillarDepth: 4.2,
        cells: makeCells(1, 5, s([
          [2, 0, 1, 3],
          [1, 3, 2, 0]
        ]), ov(extraOv.start || {}))
      }
    ]
  };
}

// Blueprint 4: Dual Portals + 3x3 Rotating Spire (L24)
export function makeDualPortalRotatorStage({ id, roman, title, subtitle, whisper, moves, colorCount = 4, theme, gravityDir = 1, shift = 0, extraOv = {} }) {
  const s = (rows) => shiftRows(rows, shift, colorCount);
  const ov = (obj) => shiftOverrides(obj, shift, colorCount);
  return {
    id, roman, title, subtitle, whisper, moves, colorCount, theme, gravityDir,
    traveler: { p: 1, q: 8, y: 2 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '双门圣坛', y: 0, pillarDepth: 6.4,
        cells: makeCells(0, 0, s([
          [2, 1, 3],
          [0, 1, 2]
        ]), ov({ '0,0': { portal: 'A' }, '2,1': { portal: 'B' }, '1,1': { locked: true, underColors: [0] }, ...(extraOv.shrine || {}) }))
      },
      {
        id: 'turntable_1', type: 'rotator', label: '星门转塔', y: 1, pillarDepth: 3.8,
        centerP: 1, centerQ: 3,
        cells: makeCells(0, 2, s([
          [3, 2, 0],
          [1, 0, 3],
          [0, 3, 2]
        ]), ov({ '0,2': { portal: 'B' }, '1,3': { underColors: [2] }, '2,4': { underColors: [1] }, ...(extraOv.rot || {}) }))
      },
      {
        id: 'start_deck', type: 'static', label: '幽星前庭', y: 2, pillarDepth: 4.4,
        cells: makeCells(0, 5, s([
          [2, 1, 0],
          [1, 3, 2],
          [0, 2, 1]
        ]), ov({ '2,6': { portal: 'A' }, '1,5': { underColors: [3] }, ...(extraOv.start || {}) }))
      }
    ]
  };
}

// Blueprint 5: Resonance Release Stage (L26, L36, L46 — Totem × Bell / Dual Totems blast!)
export function makeResonanceStage({ id, roman, title, subtitle, whisper, moves, theme, gravityDir = 1, shift = 0, specA = 'totem', specB = 'bell', extraOv = {} }) {
  const s = (rows) => shiftRows(rows, shift, 4);
  const ov = (obj) => shiftOverrides(obj, shift, 4);
  return {
    id, roman, title, subtitle, whisper, moves, colorCount: 4, theme, gravityDir,
    traveler: { p: 1, q: 7, y: 2 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '共鸣祭坛', y: 0, pillarDepth: 6.0,
        cells: makeCells(0, 0, s([
          [2, 0, 3, 1],
          [1, 3, 0, 2]
        ]), ov({ '1,0': { underColors: [1] }, '1,1': { underColors: [0, 2] }, ...(extraOv.shrine || {}) }))
      },
      {
        id: 'bridge_1', type: 'slider', label: '共鸣浮桥', y: 1, pillarDepth: 2.4,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: -1, baseQ: 2,
        cells: makeCells(0, 2, s([[0, 1, 2, 3]]), ov({ '1,2': { special: specA }, '2,2': { underColors: [0] }, ...(extraOv.bridge || {}) }))
      },
      {
        id: 'start_deck', type: 'static', label: '星辰大殿', y: 2, pillarDepth: 4.5,
        cells: makeCells(0, 3, s([
          [3, 2, 1, 0],
          [0, 1, 2, 3],
          [2, 3, 0, 1],
          [1, 0, 3, 2]
        ]), ov({ '1,3': { special: specB, underColors: [3] }, '1,4': { underColors: [2, 0] }, '2,3': { underColors: [1, 3] }, ...(extraOv.start || {}) }))
      }
    ]
  };
}

// Blueprint 6: Linked Opposite Dual Rotators (L27, L34, L43)
export function makeDualRotatorStage({ id, roman, title, subtitle, whisper, moves, colorCount = 5, theme, gravityDir = 1, shift = 0, extraOv = {} }) {
  const s = (rows) => shiftRows(rows, shift, colorCount);
  const ov = (obj) => shiftOverrides(obj, shift, colorCount);
  return {
    id, roman, title, subtitle, whisper, moves, colorCount, theme, gravityDir,
    traveler: { p: 1, q: 10, y: 3 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '双轮星碑', y: 0, pillarDepth: 7.4,
        cells: makeCells(0, 0, s([
          [4 % colorCount, 2 % colorCount, 0],
          [1, 2 % colorCount, 3 % colorCount]
        ]), ov({ '1,1': { locked: true, underColors: [0] }, ...(extraOv.shrine || {}) }))
      },
      {
        id: 'rot_a', type: 'rotator', label: '齿轮双塔', y: 1, pillarDepth: 5.0,
        centerP: 1, centerQ: 3, linkedId: 'rot_b', linkedScale: -1, primaryControl: true,
        cells: makeCells(0, 2, s([
          [0, 4 % colorCount, 1],
          [2 % colorCount, 0, 4 % colorCount],
          [3 % colorCount, 1, 2 % colorCount]
        ]), ov(extraOv.rotA || {}))
      },
      {
        id: 'rot_b', type: 'rotator', label: '下层星塔', y: 2, pillarDepth: 4.4,
        centerP: 1, centerQ: 6, linkedId: 'rot_a', linkedScale: -1, primaryControl: false,
        cells: makeCells(0, 5, s([
          [4 % colorCount, 3 % colorCount, 0],
          [1, 4 % colorCount, 2 % colorCount],
          [0, 2 % colorCount, 3 % colorCount]
        ]), ov(extraOv.rotB || {}))
      },
      {
        id: 'start_deck', type: 'static', label: '星轮前庭', y: 3, pillarDepth: 4.2,
        cells: makeCells(0, 8, s([
          [2 % colorCount, 1, 4 % colorCount],
          [3 % colorCount, 1, 0]
        ]), ov({ '1,8': { locked: true, underColors: [3 % colorCount] }, ...(extraOv.start || {}) }))
      }
    ]
  };
}

// Blueprint 7: Twin Seesaw Elevators × 3x3 Rotator (L28, L38, L45)
export function makeSeesawRotatorStage({ id, roman, title, subtitle, whisper, moves, theme, gravityDir = 1, shift = 0, extraOv = {} }) {
  const s = (rows) => shiftRows(rows, shift, 5);
  const ov = (obj) => shiftOverrides(obj, shift, 5);
  return {
    id, roman, title, subtitle, whisper, moves, colorCount: 5, theme, gravityDir,
    traveler: { p: 2, q: 7, y: 4 },
    shrine: { p: 2, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '天平星碑', y: 0, pillarDepth: 7.2,
        cells: makeCells(-1, 0, s([
          [3, 0, 2, 4, 1],
          [3, 4, 1, 0, 2]
        ]), ov({ '1,1': { locked: true, underColors: [2] }, ...(extraOv.shrine || {}) }))
      },
      {
        id: 'turntable_1', type: 'rotator', label: '圣殿转塔', y: 1, pillarDepth: 5.0,
        centerP: 2, centerQ: 3,
        cells: makeCells(1, 2, s([
          [1, 4, 0],
          [2, 3, 1],
          [0, 2, 4]
        ]), ov(extraOv.rot || {}))
      },
      {
        id: 'elev_a', type: 'elevator', label: '天平双柱', y: 2, renderLayer: 2.4, pillarDepth: 4.2,
        minOffset: 0, maxOffset: 1, initialOffset: 0,
        linkedId: 'elev_b', linkedScale: -1, primaryControl: true,
        cells: makeCells(0, 3, s([[3]]), ov(extraOv.elevA || {}))
      },
      {
        id: 'elev_b', type: 'elevator', label: '右天平柱', y: 2, renderLayer: 2.6, pillarDepth: 4.2,
        minOffset: 0, maxOffset: 1, initialOffset: 1,
        linkedId: 'elev_a', linkedScale: -1, primaryControl: false,
        cells: makeCells(5, 4, s([[2]]), ov(extraOv.elevB || {}))
      },
      {
        id: 'start_deck', type: 'static', label: '天平前庭', y: 4, pillarDepth: 4.4,
        cells: makeCells(1, 5, s([
          [4, 0, 3, 1, 2],
          [1, 3, 0, 4, 2]
        ]), ov({ '2,5': { locked: true, underColors: [0] }, ...(extraOv.start || {}) }))
      }
    ]
  };
}

// Blueprint 8: Hollow Double-Void Escher Ring + Linked Dual Sliders (L25, L29, L39, L47, L49)
export function makeHollowRingStage({ id, roman, title, subtitle, whisper, moves, theme, gravityDir = 1, shift = 0, extraOv = {} }) {
  const s = (rows) => shiftRows(rows, shift, 5);
  const ov = (obj) => shiftOverrides(obj, shift, 5);
  return {
    id, roman, title, subtitle, whisper, moves, colorCount: 5, theme, gravityDir,
    traveler: { p: 2, q: 8, y: 4 },
    shrine: { p: 2, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '星环祭坛', y: 0, pillarDepth: 7.4,
        cells: makeCells(0, 0, s([
          [2, 4, 0, 1, 3],
          [1, 4, 2, 3, 0]
        ]), ov(extraOv.shrine || {}))
      },
      {
        id: 'bridge_a', type: 'slider', label: '联动双桥', y: 1, pillarDepth: 2.6,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: -1, baseQ: 2,
        linkedId: 'bridge_b', linkedScale: -1, primaryControl: true,
        cells: makeCells(1, 2, s([[4, 0, 2]]), ov(extraOv.bridgeA || {}))
      },
      {
        id: 'ring_deck', type: 'static', label: '双空天廊', y: 2, pillarDepth: 4.8,
        cells: makeCells(0, 3, s([
          [3, null, 0, 1, 2],
          [0, 2, 4, null, 3]
        ]), ov(extraOv.ring || {}))
      },
      {
        id: 'bridge_b', type: 'slider', label: '下层影桥', y: 3, pillarDepth: 2.3,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: 1, baseQ: 5,
        linkedId: 'bridge_a', linkedScale: -1, primaryControl: false,
        cells: makeCells(1, 5, s([[1, 3, 0]]), ov(extraOv.bridgeB || {}))
      },
      {
        id: 'start_deck', type: 'static', label: '回环前庭', y: 4, pillarDepth: 4.4,
        cells: makeCells(0, 6, s([
          [4, 1, 3, 0, 2],
          [2, 3, 1, 0, 4]
        ]), ov(extraOv.start || {}))
      }
    ]
  };
}

// Blueprint 9: 5-Elevation Grand Boss Sanctuary (Linked Dual Rotators × Vertical Elevator + Portals + 3~5 Layer Pyramids)
export function makeBossSanctuaryStage({ id, roman, title, subtitle, whisper, moves, theme, gravityDir = 1, shift = 0, extraOv = {} }) {
  const s = (rows) => shiftRows(rows, shift, 5);
  const ov = (obj) => shiftOverrides(obj, shift, 5);
  return {
    id, roman, title, subtitle, whisper, moves, colorCount: 5, theme, gravityDir,
    traveler: { p: 1, q: 10, y: 4.5 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '至高星穹', y: 0, pillarDepth: 8.4,
        cells: makeCells(0, 0, s([
          [3, 0, 4],
          [2, 0, 1]
        ]), ov(extraOv.shrine || {}))
      },
      {
        id: 'rot_a', type: 'rotator', label: '穹顶双塔', y: 1, pillarDepth: 5.4,
        centerP: 1, centerQ: 3, linkedId: 'rot_b', linkedScale: -1, primaryControl: true,
        cells: makeCells(0, 2, s([
          [1, 4, 2],
          [0, 3, 1],
          [4, 2, 0]
        ]), ov(extraOv.rotA || {}))
      },
      {
        id: 'rot_b', type: 'rotator', label: '下层星塔', y: 2, pillarDepth: 4.8,
        centerP: 1, centerQ: 6, linkedId: 'rot_a', linkedScale: -1, primaryControl: false,
        cells: makeCells(0, 5, s([
          [2, 1, 3],
          [4, 0, 2],
          [1, 3, 4]
        ]), ov(extraOv.rotB || {}))
      },
      {
        id: 'elev_1', type: 'elevator', label: '天穹侧柱', y: 3.5, renderLayer: 3.2, pillarDepth: 4.6,
        minOffset: -1, maxOffset: 0, initialOffset: -1,
        cells: makeCells(3, 4, s([
          [0, 2],
          [3, 1]
        ]), ov(extraOv.elev || {}))
      },
      {
        id: 'start_deck', type: 'static', label: '永恒长阶', y: 4.5, pillarDepth: 4.4,
        cells: makeCells(0, 8, s([
          [0, 4, 2, 3, 1],
          [3, 4, 1, 0, 2]
        ]), ov(extraOv.start || {}))
      }
    ]
  };
}

// ============================================================================
// CHAPTERS III, IV, V — 30 HAND-TUNED STAGES (21–50)
// ============================================================================

export const CHAPTERS_3_TO_5 = [
  // ===================== 第三章 · 倒悬星海（21–30）：新机制「双生星门」 =====================
  // L21: ★ 每 10 关一设的轻松舒缓关（纯单层、4色、15步，星门跨空换位与传送首秀！）
  makePortalIslandStage({
    id: 21, roman: '21', title: '门扉初启', subtitle: '轻松新章 · 双生星门首秀',
    whisper: '第三章轻松启程！青光星门相连的两格可跨空互换与传送！',
    moves: 15, colorCount: 4, theme: EXT_THEMES.nebulaViolet, shift: 1
  }),
  // L22: 跨空浮桥 — 星门 + 纵横双浮桥 + 2层叠砖
  makeCrossSliderStage({
    id: 22, roman: '22', title: '跨空浮桥', subtitle: '星门 × 纵横双桥',
    whisper: '青色星门直连高低两台！先「↗ 纵前」再借助星门绕开叠砖。',
    moves: 15, colorCount: 4, theme: EXT_THEMES.nebulaViolet, shift: 2,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { underColors: [1] } },
      qBridge: { '1,2': { underColors: [0] } },
      pBridge: { '2,4': { underColors: [2] } },
      start: { '3,5': { portal: 'A' }, '2,5': { underColors: [3] } }
    }
  }),
  // L23: 星渊升降 — L型孤壁 + 星门 + 垂直升降柱 + 锁链
  makeLElevatorStage({
    id: 23, roman: '23', title: '星渊升降', subtitle: 'L型断壁 · 星门×升降柱',
    whisper: '点击「上升 ▲」拼接半空阶梯，善用星门跨空直达圣坛！',
    moves: 15, colorCount: 4, theme: EXT_THEMES.nebulaViolet, shift: 1,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '2,1': { locked: true, underColors: [2] } },
      left: { '1,2': { underColors: [0] }, '1,3': { underColors: [3] } },
      elev: { '2,2': { underColors: [1] } },
      start: { '4,5': { portal: 'A' }, '3,5': { underColors: [2] } }
    }
  }),
  // L24: 双门回廊 — 双组星门（青门A + 粉门B）+ 3×3 旋转塔
  makeDualPortalRotatorStage({
    id: 24, roman: '24', title: '双门回廊', subtitle: '青粉双星门 · 旋转塔',
    whisper: '青、粉两组星门交织！顺旋尖塔可把粉门转到最佳破局位。',
    moves: 15, colorCount: 4, theme: EXT_THEMES.emeraldAbyss, shift: 2
  }),
  // L25: 紫穹迷津 — 第三章卡点 1！5色 + 中空双环 + 双星门 + 双鸦双锁 + 2~3层叠砖
  makeHollowRingStage({
    id: 25, roman: '25', title: '紫穹迷津', subtitle: '双星门 × 双空洞 · 五色',
    whisper: '星海卡点！右移联动双桥触发双连消，借星门绕行双空洞。',
    moves: 16, theme: EXT_THEMES.nebulaViolet, shift: 1,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '2,1': { locked: true, underColors: [2] } },
      bridgeA: { '2,2': { underColors: [0] } },
      ring: { '2,3': { crow: true, underColors: [1, 4] }, '2,4': { underColors: [3] }, '4,3': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [2] } },
      start: { '0,6': { portal: 'B' }, '4,6': { portal: 'A' }, '2,6': { crow: true, underColors: [1] } }
    }
  }),
  // L26: 星海共鸣 — 情绪释放爽关！图腾 × 圣钟跨星门狂轰 2~3 层叠砖！
  makeResonanceStage({
    id: 26, roman: '26', title: '星海共鸣', subtitle: '图腾×圣钟 · 爽关清障',
    whisper: '右移浮桥让图腾与圣钟紧邻，互换引爆星海全盘共振！',
    moves: 15, theme: EXT_THEMES.emeraldAbyss, shift: 1, specA: 'totem', specB: 'bell',
    extraOv: {
      shrine: { '0,1': { portal: 'A' } },
      start: { '3,5': { portal: 'A' }, '2,4': { underColors: [0, 3] } }
    }
  }),
  // L27: 翠渊双塔 — 齿轮联动双转塔 + 星门跨塔 + 2~3层叠砖 + 双鸦
  makeDualRotatorStage({
    id: 27, roman: '27', title: '翠渊双塔', subtitle: '双转塔 × 跨塔星门',
    whisper: '顺旋齿轮双塔同步破双锁！青色星门直连上下两座星塔。',
    moves: 16, colorCount: 5, theme: EXT_THEMES.emeraldAbyss, shift: 3,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, underColors: [2, 0] } },
      rotA: { '1,3': { crow: true, underColors: [1] }, '2,3': { portal: 'B' } },
      rotB: { '0,5': { portal: 'B' }, '1,6': { crow: true, underColors: [3, 0] } },
      start: { '2,8': { portal: 'A' }, '1,8': { locked: true, underColors: [4] } }
    }
  }),
  // L28: 倒悬天平 — 第三章卡点 2！天平双升降柱 × 旋转塔 + 星门 + 3层核心
  makeSeesawRotatorStage({
    id: 28, roman: '28', title: '倒悬天平', subtitle: '天平双柱 × 星门核心',
    whisper: '点击「升柱 ▲」触发天平双边错觉消，借星门奇袭 3 层核心！',
    moves: 16, theme: EXT_THEMES.nebulaViolet, shift: 2,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, underColors: [0, 4] } },
      rot: { '2,3': { crow: true, underColors: [1, 3] }, '2,2': { underColors: [2] }, '2,4': { underColors: [0] } },
      elevA: { '0,3': { underColors: [2] } },
      elevB: { '5,4': { underColors: [1] } },
      start: { '4,5': { portal: 'A' }, '2,5': { locked: true, underColors: [3] }, '3,5': { crow: true } }
    }
  }),
  // L29: 幻境回环 — 双空洞 S 型回廊 + 双星门 + 3层叠砖群
  makeHollowRingStage({
    id: 29, roman: '29', title: '幻境回环', subtitle: '双星门双环 · 三层叠塔',
    whisper: '青粉双门穿梭双空天廊！右移联动双桥开启双重错觉瀑流。',
    moves: 17, theme: EXT_THEMES.emeraldAbyss, shift: 3,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,0': { underColors: [1, 4] }, '2,1': { locked: true, underColors: [0] } },
      bridgeA: { '2,2': { underColors: [3, 2] } },
      ring: { '2,3': { crow: true, underColors: [1, 0] }, '2,4': { underColors: [4, 2] }, '0,3': { portal: 'B' }, '4,4': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [1] } },
      start: { '4,7': { portal: 'A' }, '2,6': { locked: true, underColors: [3] } }
    }
  }),
  // L30: ★ 第三章 Boss — 虚空星门殿（5层高度 + 双转塔 × 升降柱 + 双星门 + 3层金字塔 + 双鸦双锁）
  makeBossSanctuaryStage({
    id: 30, roman: '30', title: '虚空星门殿', subtitle: '第三章终幕 · 星门圣殿',
    whisper: '第三章终幕！顺旋双塔破锁惊鸦，借双星门与侧柱登顶星穹！',
    moves: 18, theme: EXT_THEMES.nebulaViolet, shift: 2,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { underColors: [2, 4] }, '1,1': { locked: true, underColors: [1, 3] } },
      rotA: { '1,3': { crow: true, underColors: [0, 4] }, '2,2': { portal: 'B' }, '1,2': { underColors: [2] } },
      rotB: { '1,6': { crow: true, underColors: [3, 1] }, '0,7': { portal: 'B' }, '2,6': { underColors: [0] } },
      elev: { '3,4': { underColors: [1, 2] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, underColors: [4, 0] } }
    }
  }),

  // ===================== 第四章 · 镜像沙海（31–40）：新机制「倒悬重力」 =====================
  // L31: ★ 每 10 关一设的轻松舒缓关（纯单层、4色、15步，金沙蜃楼 + 倒悬重力轻松首秀！）
  makePortalIslandStage({
    id: 31, roman: '31', title: '蜃楼初现', subtitle: '轻松新章 · 倒悬重力首秀',
    whisper: '第四章开启「倒悬重力↑」！消除后彩砖将从下方逆流飘升补位！',
    moves: 15, colorCount: 4, theme: EXT_THEMES.desertMirage, gravityDir: -1, shift: 2
  }),
  // L32: 逆流浮桥 — 倒悬重力 + 平移桥 + 双层叠砖 + 锁链
  makePortalIslandStage({
    id: 32, roman: '32', title: '逆流浮桥', subtitle: '倒悬重力 · 叠砖破锁',
    whisper: '逆流补位暗藏惊喜！右移浮桥触发错觉消，观察彩砖向上飘升。',
    moves: 14, colorCount: 4, theme: EXT_THEMES.desertMirage, gravityDir: -1, shift: 3,
    extraOv: {
      shrine: { '1,1': { locked: true, underColors: [0] } },
      bridge: { '1,2': { underColors: [2] } },
      start: { '1,3': { underColors: [1] }, '1,4': { underColors: [3] } }
    }
  }),
  // L33: 沙柱倒悬 — 倒悬重力 + L型垂直升降柱 + 双层叠砖
  makeLElevatorStage({
    id: 33, roman: '33', title: '沙柱倒悬', subtitle: '倒悬重力 × 垂直升降柱',
    whisper: '升起金沙石柱拼出 L 型错觉！倒悬重力让底部彩砖源源飘升。',
    moves: 15, colorCount: 4, theme: EXT_THEMES.desertMirage, gravityDir: -1, shift: 2,
    extraOv: {
      shrine: { '2,1': { locked: true, underColors: [1] } },
      left: { '1,2': { underColors: [3] }, '1,3': { crow: true, underColors: [0] } },
      elev: { '2,2': { underColors: [2] }, '2,3': { underColors: [1] } },
      start: { '3,5': { underColors: [0] }, '2,5': { underColors: [3] } }
    }
  }),
  // L34: 沙漏双轮 — 倒悬重力 + 齿轮反向联动双转塔 + 2~3层叠砖
  makeDualRotatorStage({
    id: 34, roman: '34', title: '沙漏双轮', subtitle: '倒悬重力 × 齿轮双转塔',
    whisper: '顺旋沙漏双塔同步碎双锁！配合向上飘升的倒悬连击。',
    moves: 15, colorCount: 4, theme: EXT_THEMES.desertMirage, gravityDir: -1, shift: 1,
    extraOv: {
      shrine: { '1,1': { locked: true, underColors: [2] } },
      rotA: { '1,3': { underColors: [0, 3] }, '1,2': { underColors: [1] } },
      rotB: { '1,6': { underColors: [2, 1] }, '1,7': { underColors: [0] } },
      start: { '1,8': { locked: true, underColors: [2] } }
    }
  }),
  // L35: 曜石迷宫 — 第四章卡点 1！5色 + 倒悬重力 + 纵横双浮桥 + 星门 + 双鸦 + 3层叠砖
  makeCrossSliderStage({
    id: 35, roman: '35', title: '曜石迷宫', subtitle: '倒悬纵横桥 · 星门双鸦',
    whisper: '曜石殿卡点！倒悬重力下联动纵横双桥，巧用星门与返步破局。',
    moves: 16, colorCount: 5, theme: EXT_THEMES.obsidianGold, gravityDir: -1, shift: 3,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, underColors: [2, 0] } },
      left: { '0,2': { underColors: [1] }, '0,3': { crow: true, underColors: [4] } },
      qBridge: { '1,2': { underColors: [3, 1] } },
      pBridge: { '2,4': { underColors: [0, 2] } },
      start: { '3,6': { portal: 'A' }, '2,5': { crow: true, underColors: [4] }, '1,5': { locked: true } }
    }
  }),
  // L36: 流金共鸣 — 情绪释放爽关！倒悬重力 + 双「星辰图腾」互换全图核爆清障！
  makeResonanceStage({
    id: 36, roman: '36', title: '流金共鸣', subtitle: '双图腾核爆 · 倒悬爽关',
    whisper: '右移浮桥让两枚「星辰图腾」贴合！互换瞬间清扫整座神殿！',
    moves: 15, theme: EXT_THEMES.desertMirage, gravityDir: -1, shift: 2, specA: 'totem', specB: 'totem',
    extraOv: {
      shrine: { '1,0': { underColors: [2, 0] }, '2,1': { underColors: [3, 1] } },
      start: { '2,4': { underColors: [1, 2] }, '1,5': { underColors: [0, 3] } }
    }
  }),
  // L37: 逆渊双梯 — 倒悬重力 + L型升降柱 × 旋转塔 + 星门 + 双鸦
  makeLElevatorStage({
    id: 37, roman: '37', title: '逆渊双梯', subtitle: '倒悬 L 殿 · 升降×旋转',
    whisper: '倒悬重力叠加双机关！旋转尖塔并升降石柱，穿透 3 层曜石。',
    moves: 16, colorCount: 5, theme: EXT_THEMES.obsidianGold, gravityDir: -1, shift: 4, useRotator: true,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,1': { locked: true, underColors: [1, 3] } },
      rot: { '1,3': { crow: true, underColors: [0, 2] }, '2,4': { underColors: [4] } },
      elev: { '3,2': { underColors: [1, 0] }, '4,3': { portal: 'A' } },
      start: { '2,5': { locked: true, underColors: [2] }, '3,5': { crow: true, underColors: [3] } }
    }
  }),
  // L38: 曜金天平 — 第四章卡点 2！倒悬重力 + 天平双柱 × 旋转塔 + 双鸦双锁 + 3层核心
  makeSeesawRotatorStage({
    id: 38, roman: '38', title: '曜金天平', subtitle: '倒悬天平双柱 × 转塔',
    whisper: '曜金天平大考！先「升柱 ▲」借倒悬逆流触发双边连消！',
    moves: 16, theme: EXT_THEMES.obsidianGold, gravityDir: -1, shift: 3,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, underColors: [3, 1] } },
      rot: { '2,3': { crow: true, underColors: [0, 2] }, '2,2': { underColors: [4, 1] }, '2,4': { underColors: [3] } },
      elevA: { '0,3': { underColors: [2, 0] } },
      elevB: { '5,4': { underColors: [1, 4] } },
      start: { '4,6': { portal: 'A' }, '2,5': { locked: true, underColors: [1] }, '3,5': { crow: true, underColors: [2] } }
    }
  }),
  // L39: 蜃楼双环 — 倒悬重力 + 双空洞回环 + 双星门 + 联动双桥 + 3层叠砖群
  makeHollowRingStage({
    id: 39, roman: '39', title: '蜃楼双环', subtitle: '倒悬双空回环 · 双星门',
    whisper: '双空蜃楼与双星门交错！右移联动双桥引发向上倒流连锁！',
    moves: 17, theme: EXT_THEMES.desertMirage, gravityDir: -1, shift: 4,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,0': { underColors: [0, 3] }, '2,1': { locked: true, underColors: [2, 4] } },
      bridgeA: { '2,2': { underColors: [1, 0] } },
      ring: { '2,3': { crow: true, underColors: [3, 2] }, '2,4': { underColors: [0, 1] }, '0,4': { portal: 'B' }, '4,3': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [4, 2] } },
      start: { '4,7': { portal: 'A' }, '2,6': { locked: true, underColors: [1, 3] } }
    }
  }),
  // L40: ★ 第四章 Boss — 倒悬金字塔（倒悬重力 + 5层曜石神殿 + 双转塔 × 升降柱 + 双星门 + 3层群）
  makeBossSanctuaryStage({
    id: 40, roman: '40', title: '倒悬金字塔', subtitle: '第四章终幕 · 逆流圣殿',
    whisper: '第四章终幕！在倒悬重力中顺旋双塔、升降侧柱，征服金字塔！',
    moves: 18, theme: EXT_THEMES.obsidianGold, gravityDir: -1, shift: 3,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { underColors: [1, 4] }, '1,1': { locked: true, underColors: [0, 2] } },
      rotA: { '1,3': { crow: true, underColors: [3, 1] }, '2,2': { portal: 'B' }, '1,2': { underColors: [4, 0] } },
      rotB: { '1,6': { crow: true, underColors: [2, 0] }, '0,7': { portal: 'B' }, '2,6': { underColors: [3, 1] } },
      elev: { '3,4': { underColors: [0, 4] }, '3,5': { underColors: [2] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, underColors: [3, 2] } }
    }
  }),

  // ===================== 第五章 · 永恒圣穹（41–50）：「4 层至尊叠砖」× 全机制交响 =====================
  // L41: ★ 每 10 关一设的轻松舒缓关（纯单层、4色、15步，圣白金穹清新呼吸关！）
  makePortalIslandStage({
    id: 41, roman: '41', title: '圣穹初光', subtitle: '终章轻松启程 · 圣白金穹',
    whisper: '最终篇章轻松启程！右移圣白浮桥触发跨层连消，轻步登临圣穹。',
    moves: 15, colorCount: 4, theme: EXT_THEMES.celestialIvory, gravityDir: 1, shift: 3
  }),
  // L42: 四叠石阶 — ★ 4 层至尊叠砖首秀 + 纵横双浮桥！
  makeCrossSliderStage({
    id: 42, roman: '42', title: '四叠石阶', subtitle: '四层至尊叠砖首秀',
    whisper: '带数字「4」的为四层至尊叠砖！先「↗ 纵前」再「桥右 ↘」逐层剥离！',
    moves: 16, colorCount: 4, theme: EXT_THEMES.celestialIvory, shift: 1,
    extraOv: {
      shrine: { '1,1': { locked: true, underColors: [0, 2, 3] } }, // 4-layer!
      qBridge: { '1,2': { underColors: [1, 3] } },
      pBridge: { '2,4': { underColors: [0, 2] } },
      start: { '2,5': { underColors: [3, 1, 0] } } // 4-layer!
    }
  }),
  // L43: 光影双轮 — 齿轮联动双转塔 + 双星门 + 3~4层叠砖
  makeDualRotatorStage({
    id: 43, roman: '43', title: '光影双轮', subtitle: '双转塔 × 四层圣柱',
    whisper: '顺旋光影双轮同步破双锁！善用青色星门跨越 4 层圣柱。',
    moves: 16, colorCount: 5, theme: EXT_THEMES.celestialIvory, shift: 2,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, underColors: [1, 3, 0] } },
      rotA: { '1,3': { crow: true, underColors: [2, 4, 1] }, '2,3': { portal: 'B' } },
      rotB: { '0,5': { portal: 'B' }, '1,6': { crow: true, underColors: [0, 3] } },
      start: { '2,8': { portal: 'A' }, '1,8': { locked: true, underColors: [4, 2] } }
    }
  }),
  // L44: 棱光折廊 — L型 4 层圣殿 + 垂直升降柱 × 旋转塔 + 倒悬重力 + 4层叠砖
  makeLElevatorStage({
    id: 44, roman: '44', title: '棱光折廊', subtitle: '倒悬 L 廊 × 四层叠砖',
    whisper: '倒悬重力再临！联动旋转塔与升空石柱，层层瓦解四层棱光塔。',
    moves: 16, colorCount: 5, theme: EXT_THEMES.eternalPrism, gravityDir: -1, shift: 1, useRotator: true,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,1': { locked: true, underColors: [2, 4, 0] } },
      rot: { '1,3': { crow: true, underColors: [1, 3, 2] }, '2,4': { underColors: [0, 4] } },
      elev: { '3,2': { underColors: [3, 1] }, '4,3': { portal: 'A' } },
      start: { '2,5': { locked: true, underColors: [4, 0] }, '3,5': { crow: true, underColors: [2] } }
    }
  }),
  // L45: 永恒试炼 — 第五章卡点 1！天平双柱 × 旋转塔 + 星门 + 4层核心 + 双鸦双锁
  makeSeesawRotatorStage({
    id: 45, roman: '45', title: '永恒试炼', subtitle: '终章卡点 · 四层天平殿',
    whisper: '永恒试炼！升起天平双柱触发双连消，直击中央 4 层圣核！',
    moves: 17, theme: EXT_THEMES.celestialIvory, gravityDir: 1, shift: 4,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, underColors: [0, 3, 1] } },
      rot: { '2,3': { crow: true, underColors: [4, 2, 0] }, '2,2': { underColors: [1, 3] }, '2,4': { underColors: [2, 0] } },
      elevA: { '0,3': { underColors: [3, 1] } },
      elevB: { '5,4': { underColors: [0, 4] } },
      start: { '4,6': { portal: 'A' }, '2,5': { locked: true, underColors: [2, 4] }, '3,5': { crow: true, underColors: [1] } }
    }
  }),
  // L46: 万象共鸣 — 终章前最后一场超级爽关！双图腾核爆瞬间削平 4 层金字塔群！
  makeResonanceStage({
    id: 46, roman: '46', title: '万象共鸣', subtitle: '双图腾核爆 · 终章狂欢',
    whisper: '右移浮桥贴合双星辰图腾！互换引爆万象清屏，狂削四层金字塔！',
    moves: 16, theme: EXT_THEMES.eternalPrism, gravityDir: 1, shift: 3, specA: 'totem', specB: 'totem',
    extraOv: {
      shrine: { '1,0': { underColors: [0, 2, 1] }, '1,1': { underColors: [3, 1, 0] } },
      start: { '1,4': { underColors: [2, 0, 3] }, '2,3': { underColors: [1, 3, 2] }, '2,4': { underColors: [0, 1] } }
    }
  }),
  // L47: 星穹双环 — 双空洞回环 + 倒悬重力 + 双星门 + 联动双桥 + 4层叠砖
  makeHollowRingStage({
    id: 47, roman: '47', title: '星穹双环', subtitle: '倒悬双空环 · 四层圣廊',
    whisper: '倒悬双环交响！右移联动双桥借星门穿梭，击破四层圣石！',
    moves: 17, theme: EXT_THEMES.eternalPrism, gravityDir: -1, shift: 2,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,0': { underColors: [1, 3, 4] }, '2,1': { locked: true, underColors: [0, 2] } },
      bridgeA: { '2,2': { underColors: [4, 1] } },
      ring: { '2,3': { crow: true, underColors: [2, 0, 3] }, '2,4': { underColors: [1, 4, 2] }, '0,4': { portal: 'B' }, '4,3': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [0, 3] } },
      start: { '4,7': { portal: 'A' }, '2,6': { locked: true, underColors: [2, 1] } }
    }
  }),
  // L48: 诸神天平 — 第五章卡点 2！倒悬重力 + 联动双转塔 × 垂直升降柱 + 双星门 + 4层叠砖
  makeBossSanctuaryStage({
    id: 48, roman: '48', title: '诸神天平', subtitle: '终章卡点 · 倒悬双塔柱',
    whisper: '诸神试炼！在倒悬重力下顺旋齿轮双塔，配合侧柱与双星门突围！',
    moves: 18, theme: EXT_THEMES.celestialIvory, gravityDir: -1, shift: 4,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { underColors: [2, 0, 3] }, '1,1': { locked: true, underColors: [4, 1] } },
      rotA: { '1,3': { crow: true, underColors: [0, 3, 2] }, '2,2': { portal: 'B' }, '1,2': { underColors: [1, 4] } },
      rotB: { '1,6': { crow: true, underColors: [4, 2, 1] }, '0,7': { portal: 'B' }, '2,6': { underColors: [0, 3] } },
      elev: { '3,4': { underColors: [1, 2, 4] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, underColors: [3, 0] } }
    }
  }),
  // L49: 终焉回廊 — 终极决战前夜：双空环 + 双星门 + 4层重封叠砖群
  makeHollowRingStage({
    id: 49, roman: '49', title: '终焉回廊', subtitle: '四层重封 · 终战前夜',
    whisper: '距离永恒纪念碑仅一步之遥！击破 4 层叠砖与重封暗石！',
    moves: 18, theme: EXT_THEMES.eternalPrism, gravityDir: 1, shift: 0,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,0': { sealLayers: 2, underColors: [3, 1, 4] }, '2,1': { locked: true, underColors: [2, 0] } },
      bridgeA: { '2,2': { underColors: [1, 3, 0] } },
      ring: { '2,3': { crow: true, underColors: [4, 2, 1] }, '2,4': { sealLayers: 2, underColors: [0, 3, 2] }, '0,3': { portal: 'B' }, '4,4': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [4, 1] } },
      start: { '4,7': { portal: 'A' }, '2,6': { locked: true, underColors: [3, 2, 0] } }
    }
  }),
  // L50: ★ 全游终极 Boss — 永恒纪念碑（5层永恒棱光圣殿 × 全机制大交响 × 4层至尊金字塔！）
  makeBossSanctuaryStage({
    id: 50, roman: '50', title: '永恒纪念碑', subtitle: '全游终章 · 永恒棱光圣殿',
    whisper: '第 50 幕终极圣殿！全机制汇聚，登临永恒纪念碑完成朝圣之旅！',
    moves: 19, theme: EXT_THEMES.eternalPrism, gravityDir: -1, shift: 1,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { sealLayers: 2, underColors: [4, 2, 0] }, '1,1': { locked: true, underColors: [3, 1, 4] } },
      rotA: { '1,3': { crow: true, underColors: [2, 0, 3] }, '2,2': { portal: 'B' }, '1,2': { underColors: [4, 1, 2] } },
      rotB: { '1,6': { crow: true, underColors: [1, 4, 0] }, '0,7': { portal: 'B' }, '2,6': { underColors: [3, 2] } },
      elev: { '3,4': { underColors: [0, 3, 1] }, '3,5': { underColors: [4, 2] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, underColors: [2, 4, 1] } }
    }
  })
];
