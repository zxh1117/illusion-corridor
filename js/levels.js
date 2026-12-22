// 10-Chapter, 100-Stage Architectural Monument Valley x Multi-Layer Match-3 Campaign
// Chapters I–II (1–20) live here; Chapters III–V (21–50) in levels_ext.js; Chapters VI–X (51–100) in levels_ch6_10.js

import { CHAPTERS_3_TO_5 } from './levels_ext.js';
import { CHAPTERS_6_TO_10 } from './levels_ch6_10.js';

// 5 Pure Solid-Color Pentatonic Note Keys (Do - Re - Mi - Sol - La)
export const TILE_TYPES = [
  { id: 0, name: '青瓷·Do', note: 'Do', freq: 523.25, fill: '#2bb3a3', topLight: '#63dfd0', sideDark: '#1c8277' },
  { id: 1, name: '珊瑚·Re', note: 'Re', freq: 587.33, fill: '#e86a5b', topLight: '#ff9c8f', sideDark: '#b04438' },
  { id: 2, name: '琥珀·Mi', note: 'Mi', freq: 659.25, fill: '#f0b33a', topLight: '#ffda7a', sideDark: '#b87e18' },
  { id: 3, name: '钴蓝·Sol', note: 'Sol', freq: 783.99, fill: '#4677d6', topLight: '#7ea8ff', sideDark: '#2b509c' },
  { id: 4, name: '紫藤·La', note: 'La', freq: 880.00, fill: '#a463cc', topLight: '#d49af5', sideDark: '#723a96' }
];

const THEMES = {
  coralMist: {
    skyTop: '#243a56', skyMid: '#7ea2b3', skyBottom: '#f2ccb9',
    stoneTop: '#ebe3d7', stoneLitTop: '#fff5da', stoneLeft: '#c5b8ac', stoneRight: '#9e908a',
    pillarLeft: '#b6a89d', pillarRight: '#8b7e79', railColor: '#e2a33a'
  },
  duskRose: {
    skyTop: '#1f2342', skyMid: '#68557d', skyBottom: '#dfa593',
    stoneTop: '#ece4df', stoneLitTop: '#fff3d6', stoneLeft: '#c2b0be', stoneRight: '#927f94',
    pillarLeft: '#ae9bac', pillarRight: '#7d6b82', railColor: '#e8ad3f'
  },
  dawnJade: {
    skyTop: '#162f3e', skyMid: '#3a727a', skyBottom: '#ebd0a2',
    stoneTop: '#ede8de', stoneLitTop: '#fff7dd', stoneLeft: '#b6c2bc', stoneRight: '#859691',
    pillarLeft: '#9ead9f', pillarRight: '#6d807b', railColor: '#ebb144'
  },
  sakuraSky: {
    skyTop: '#2b2848', skyMid: '#8a6d93', skyBottom: '#f4c7c3',
    stoneTop: '#f1e9eb', stoneLitTop: '#fff6de', stoneLeft: '#cbb8c4', stoneRight: '#9a8697',
    pillarLeft: '#b7a3b1', pillarRight: '#867285', railColor: '#e8a848'
  },
  starGold: {
    skyTop: '#141d34', skyMid: '#2e4a69', skyBottom: '#d8b482',
    stoneTop: '#eae4d8', stoneLitTop: '#fff6d5', stoneLeft: '#b7b3a8', stoneRight: '#84837f',
    pillarLeft: '#9f9d95', pillarRight: '#6d6f70', railColor: '#f0b94a'
  },
  auroraGlacier: {
    skyTop: '#0d2538', skyMid: '#2a6b7c', skyBottom: '#b8e3da',
    stoneTop: '#e7f0f2', stoneLitTop: '#fff9de', stoneLeft: '#b0cbd1', stoneRight: '#7d9fa8',
    pillarLeft: '#98b7be', pillarRight: '#658894', railColor: '#f0be52'
  },
  crimsonTemple: {
    skyTop: '#2c1628', skyMid: '#7d384b', skyBottom: '#eba782',
    stoneTop: '#f2e4df', stoneLitTop: '#fff4d4', stoneLeft: '#c9a6a2', stoneRight: '#987274',
    pillarLeft: '#b58f8c', pillarRight: '#825c61', railColor: '#f0b646'
  },
  midnightGold: {
    skyTop: '#0f162e', skyMid: '#283c6e', skyBottom: '#c9a77c',
    stoneTop: '#e8e5ec', stoneLitTop: '#fff6d4', stoneLeft: '#aeb4c7', stoneRight: '#78809b',
    pillarLeft: '#949cb4', pillarRight: '#616a87', railColor: '#f3be4e'
  }
};

// Helper: null entries create hollow Escher sky-wells!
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
        lp,
        lq,
        color: row[c],
        underColors: ov.underColors || null,
        locked: !!ov.locked,
        crow: !!ov.crow,
        special: ov.special || null,
        sealLayers: ov.sealLayers || 1
      });
    }
  }
  return cells;
}

export const LEVELS = [
  // L1: 初见错位 — 30秒顿悟（右移浮桥 1 格 → 跨 3 层 4 连消生成折光棱镜 + 返步）
  {
    id: 1,
    roman: 'I',
    title: '初见错位',
    subtitle: '平移浮桥 · 跨层连消',
    whisper: '向右拖动浮桥 1 格，触发跨三层错觉连消！',
    moves: 12,
    colorCount: 4,
    theme: THEMES.coralMist,
    traveler: { p: 1, q: 6, y: 2 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '星碑台', y: 0, pillarDepth: 5.4,
        cells: makeCells(0, 0, [
          [1, 0, 2],
          [2, 0, 1]
        ])
      },
      {
        id: 'bridge_1', type: 'slider', label: '平移浮桥', y: 1, pillarDepth: 2.2,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: -1, baseQ: 2,
        cells: makeCells(0, 2, [[3, 0, 2]])
      },
      {
        id: 'start_deck', type: 'static', label: '启程庭院', y: 2, pillarDepth: 4.4,
        cells: makeCells(0, 3, [
          [3, 0, 3],
          [1, 2, 1],
          [2, 3, 0]
        ])
      }
    ]
  },

  // L2: 升空碑柱 — NEW! 真正的纪念碑谷「垂直升降碑柱」+ L型错位建筑！
  // 升起垂直碑柱（offset: -1 -> 0），石柱直冲半空在视觉上严丝合缝拼接 L 型天阶并触发错觉三消！
  {
    id: 2,
    roman: 'II',
    title: '升空碑柱',
    subtitle: '垂直升降错位 · L型天阶',
    whisper: '点击「上升 ▲」升起石柱，在半空拼出 L 型错觉阶梯！',
    moves: 13,
    colorCount: 4,
    theme: THEMES.coralMist,
    traveler: { p: 3, q: 7, y: 4 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '悬空圣坛', y: 0, pillarDepth: 6.4,
        cells: makeCells(0, 0, [
          [1, 2, 0],
          [3, 1, 0]
        ])
      },
      {
        id: 'left_wing', type: 'static', label: '西侧回廊', y: 1, pillarDepth: 5.2,
        cells: makeCells(0, 2, [
          [2, 3],
          [1, 2],
          [0, 1]
        ], {
          '1,2': { underColors: [0] },
          '1,3': { underColors: [3] }
        })
      },
      {
        id: 'elev_1', type: 'elevator', label: '升空碑柱', y: 3, renderLayer: 2.5, pillarDepth: 4.2,
        minOffset: -1, maxOffset: 0, initialOffset: -1,
        // At offset=0 (UP): (2,2),(3,2),(2,3),(3,3) -> (2,2) aligns with (2,0),(2,1) for vertical 3-match!
        // At offset=-1 (DOWN): (3,3),(4,3),(3,4),(4,4) -> docks flush with Lower Plaza (3,5),(4,5)!
        cells: makeCells(2, 2, [
          [0, 1],
          [3, 2]
        ], {
          '2,2': { underColors: [2] }
        })
      },
      {
        id: 'start_deck', type: 'static', label: '东南前庭', y: 4, pillarDepth: 4.2,
        cells: makeCells(1, 5, [
          [2, 0, 1, 3],
          [1, 3, 2, 0]
        ])
      }
    ]
  },

  // L3: 叠石回廊 — NEW! 多层叠砖消消乐（2层立体叠砖阵）+ 宽平移桥！
  {
    id: 3,
    roman: 'III',
    title: '叠石回廊',
    subtitle: '双层立体叠砖 · 逐层剥离',
    whisper: '带数字「2」的为双层叠砖，需消除 2 层才露出金色基石！',
    moves: 14,
    colorCount: 4,
    theme: THEMES.sakuraSky,
    traveler: { p: 1, q: 6, y: 2 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '叠石圣坛', y: 0, pillarDepth: 5.8,
        cells: makeCells(0, 0, [
          [3, 1, 2, 0],
          [0, 1, 3, 2]
        ], {
          '1,1': { underColors: [2], locked: true },
          '2,1': { underColors: [0] }
        })
      },
      {
        id: 'bridge_1', type: 'slider', label: '平移浮桥', y: 1, pillarDepth: 2.4,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: 1, baseQ: 2,
        cells: makeCells(0, 2, [[2, 1, 0, 3]], {
          '1,2': { underColors: [3] },
          '2,2': { underColors: [1] }
        })
      },
      {
        id: 'start_deck', type: 'static', label: '叠砖庭院', y: 2, pillarDepth: 4.5,
        cells: makeCells(0, 3, [
          [3, 1, 2, 0],
          [1, 2, 0, 3],
          [2, 0, 3, 1]
        ], {
          '1,3': { underColors: [0] },
          '1,4': { underColors: [3] },
          '2,4': { underColors: [2] }
        })
      }
    ]
  },

  // L4: 回旋叠塔 — 3×3 旋转尖塔 + 十字双层叠砖 + 双锁链！
  {
    id: 4,
    roman: 'IV',
    title: '回旋叠塔',
    subtitle: '旋转魔方塔 · 绕叠铺路',
    whisper: '顺旋尖塔碎锁揭层！也可在侧边点亮单层金路再旋转接通。',
    moves: 14,
    colorCount: 4,
    theme: THEMES.duskRose,
    traveler: { p: 1, q: 8, y: 2 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '高塔圣坛', y: 0, pillarDepth: 6.2,
        cells: makeCells(0, 0, [
          [2, 1, 3],
          [0, 1, 2]
        ], {
          '1,1': { locked: true, underColors: [0] }
        })
      },
      {
        id: 'turntable_1', type: 'rotator', label: '回旋叠塔', y: 1, pillarDepth: 3.6,
        centerP: 1, centerQ: 3,
        cells: makeCells(0, 2, [
          [3, 2, 0],
          [1, 0, 3],
          [0, 3, 2]
        ], {
          '1,2': { underColors: [1] },
          '1,3': { underColors: [2] },
          '1,4': { underColors: [0] },
          '0,3': { underColors: [3] }
        })
      },
      {
        id: 'start_deck', type: 'static', label: '暮色前庭', y: 2, pillarDepth: 4.5,
        cells: makeCells(0, 5, [
          [2, 1, 0],
          [1, 3, 2],
          [0, 2, 1]
        ], {
          '1,5': { locked: true },
          '1,6': { underColors: [1] }
        })
      }
    ]
  },

  // L5: 彭罗斯折廊 — 卡点 1！非线性 L 型 4 层建筑 + 垂直升降柱 + 3×3 旋转尖塔 + 2 层叠砖！
  {
    id: 5,
    roman: 'V',
    title: '彭罗斯折廊',
    subtitle: 'L型双机关 · 升降×旋转',
    whisper: '升降石柱与旋转尖塔联动！绕开或逐层剥离双层叠砖登碑。',
    moves: 14,
    colorCount: 4,
    theme: THEMES.duskRose,
    traveler: { p: 4, q: 7, y: 4 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '西北星碑', y: 0, pillarDepth: 7.0,
        cells: makeCells(0, 0, [
          [3, 0, 2],
          [1, 0, 3]
        ], {
          '1,1': { locked: true, underColors: [2] }
        })
      },
      {
        id: 'turntable_1', type: 'rotator', label: '回旋圣塔', y: 1, pillarDepth: 4.8,
        centerP: 1, centerQ: 3,
        cells: makeCells(0, 2, [
          [2, 1, 0],
          [0, 3, 2],
          [1, 2, 3]
        ], {
          '1,3': { underColors: [1] },
          '2,4': { underColors: [0] }
        })
      },
      {
        id: 'elev_1', type: 'elevator', label: '升空石柱', y: 3, renderLayer: 2.5, pillarDepth: 4.2,
        minOffset: -1, maxOffset: 0, initialOffset: -1,
        // At offset=0 (UP): (3,2),(4,2),(3,3),(4,3) -> docks flush to Rotator (2,2),(2,3)!
        // At offset=-1 (DOWN): (4,3),(5,3),(4,4),(5,4) -> docks flush to Lower L-Plaza (4,5),(5,5)!
        cells: makeCells(3, 2, [
          [1, 2],
          [3, 0]
        ], {
          '3,2': { underColors: [0] },
          '3,3': { underColors: [1] }
        })
      },
      {
        id: 'start_deck', type: 'static', label: '东南折庭', y: 4, pillarDepth: 4.2,
        cells: makeCells(2, 5, [
          [0, 1, 3, 2],
          [2, 3, 1, 0]
        ], {
          '2,5': { locked: true, underColors: [3] },
          '3,5': { underColors: [2] }
        })
      }
    ]
  },

  // L6: 星辰叠鸣 — 情绪释放爽关！宽浮桥 + 大面积双层叠砖阵 + 预设棱镜×圣钟一发掀层！
  {
    id: 6,
    roman: 'VI',
    title: '星辰叠鸣',
    subtitle: '双特效共振 · 横扫叠砖',
    whisper: '右移宽浮桥让棱镜与圣钟贴合，互换一发掀翻整片叠砖！',
    moves: 14,
    colorCount: 4,
    theme: THEMES.sakuraSky,
    traveler: { p: 1, q: 7, y: 2 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '星辰祭坛', y: 0, pillarDepth: 5.8,
        cells: makeCells(0, 0, [
          [1, 2, 0, 3],
          [0, 3, 1, 2]
        ], {
          '1,0': { underColors: [0] },
          '1,1': { underColors: [2] },
          '2,1': { underColors: [1] }
        })
      },
      {
        id: 'bridge_1', type: 'slider', label: '宽幅浮桥', y: 1, pillarDepth: 2.3,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: -1, baseQ: 2,
        cells: makeCells(0, 2, [[3, 0, 2, 1]], {
          '1,2': { special: 'prism_q', underColors: [1] },
          '2,2': { underColors: [3] }
        })
      },
      {
        id: 'start_deck', type: 'static', label: '共鸣大庭', y: 2, pillarDepth: 4.5,
        cells: makeCells(0, 3, [
          [2, 1, 3, 0],
          [0, 2, 1, 3],
          [3, 1, 0, 2],
          [1, 0, 2, 1]
        ], {
          '1,3': { special: 'bell', underColors: [0] },
          '1,4': { underColors: [3] },
          '2,3': { underColors: [2] },
          '1,5': { underColors: [1] }
        })
      }
    ]
  },

  // L7: 鸦栖叠塔 — 乌鸦守卫站在 2 层叠砖上！先惊飞乌鸦再逐层消砖！
  {
    id: 7,
    roman: 'VII',
    title: '鸦栖叠塔',
    subtitle: '乌鸦守卫 × 双层叠砖',
    whisper: '顺旋尖塔惊走乌鸦！乌鸦脚下还藏着双层叠砖哦。',
    moves: 15,
    colorCount: 4,
    theme: THEMES.dawnJade,
    traveler: { p: 1, q: 8, y: 2 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '晨曦圣坛', y: 0, pillarDepth: 6.0,
        cells: makeCells(0, 0, [
          [0, 2, 1],
          [3, 2, 0]
        ], {
          '1,1': { underColors: [1] }
        })
      },
      {
        id: 'turntable_1', type: 'rotator', label: '鸦栖转塔', y: 1, pillarDepth: 3.6,
        centerP: 1, centerQ: 3,
        cells: makeCells(0, 2, [
          [1, 3, 0],
          [2, 0, 1],
          [0, 1, 3]
        ], {
          '1,3': { crow: true, underColors: [2] },
          '1,2': { underColors: [0] },
          '1,4': { underColors: [3] }
        })
      },
      {
        id: 'start_deck', type: 'static', label: '青石前庭', y: 2, pillarDepth: 4.4,
        cells: makeCells(0, 5, [
          [2, 3, 1],
          [1, 0, 2],
          [3, 1, 0]
        ], {
          '1,5': { locked: true },
          '1,6': { crow: true, underColors: [3] },
          '2,6': { underColors: [1] }
        })
      }
    ]
  },

  // L8: 天平双柱 — 卡点 2！反向联动「一升一降」垂直双碑柱 + 5 色 + 2 层叠砖 + 乌鸦！
  // 升左柱则右柱同步下降，宛如纪念碑谷天平机关！
  {
    id: 8,
    roman: 'VIII',
    title: '天平双柱',
    subtitle: '一升一降联动双碑柱 · 五色',
    whisper: '两座垂直碑柱天平联动！点击上升，左升右降触发双边错觉消！',
    moves: 15,
    colorCount: 5,
    theme: THEMES.dawnJade,
    traveler: { p: 3, q: 6, y: 4 },
    shrine: { p: 2, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '天平圣坛', y: 0, pillarDepth: 6.8,
        cells: makeCells(0, 0, [
          [4, 2, 0, 1, 3],
          [1, 2, 3, 0, 4]
        ], {
          '2,1': { locked: true, underColors: [1] }
        })
      },
      {
        id: 'center_bridge', type: 'static', label: '中轴石脊', y: 1, pillarDepth: 5.2,
        cells: makeCells(2, 2, [
          [1, 4],
          [null, 0]
        ], {
          '2,2': { underColors: [3] },
          '3,2': { crow: true, underColors: [2] },
          '3,3': { underColors: [4] }
        })
      },
      {
        id: 'elev_a', type: 'elevator', label: '天平双柱', y: 2, renderLayer: 2.4, pillarDepth: 4.0,
        minOffset: 0, maxOffset: 1, initialOffset: 0,
        linkedId: 'elev_b', linkedScale: -1, primaryControl: true,
        // offset=0 (DOWN): (1,3),(2,3) -> touches Lower Plaza (1,4),(2,4)
        // offset=1 (UP): (0,2),(1,2) -> (1,2) matches Upper Deck (1,0),(1,1) = triple 2!
        cells: makeCells(1, 3, [[3, 2]], {
          '2,3': { underColors: [0] }
        })
      },
      {
        id: 'elev_b', type: 'elevator', label: '右侧天平柱', y: 2, renderLayer: 2.6, pillarDepth: 4.0,
        minOffset: 0, maxOffset: 1, initialOffset: 1,
        linkedId: 'elev_a', linkedScale: -1, primaryControl: false,
        // offset=1 (UP): (4,2),(5,2)
        // offset=0 (DOWN): (5,3),(6,3) -> (5,3) matches Lower Plaza (5,4),(5,5) = triple 4!
        cells: makeCells(5, 3, [[4, 1]], {
          '5,3': { underColors: [2] }
        })
      },
      {
        id: 'start_deck', type: 'static', label: '黎明前庭', y: 4, pillarDepth: 4.2,
        cells: makeCells(1, 4, [
          [0, 3, 2, 1, 4],
          [2, 1, 4, 0, 4]
        ], {
          '3,4': { underColors: [3] }
        })
      }
    ]
  },

  // L9: 镜影回廊 — 彭罗斯回字形中空庭院（中间是深邃云雾天池！）+ 反向联动双浮桥 + 2~3 层叠砖！
  {
    id: 9,
    roman: 'IX',
    title: '镜影回廊',
    subtitle: '中空彭罗斯庭院 · 双桥联动',
    whisper: '绕过中空云池！右移上桥带动下桥左移，触发双边错觉连消！',
    moves: 16,
    colorCount: 5,
    theme: THEMES.starGold,
    traveler: { p: 2, q: 8, y: 4 },
    shrine: { p: 2, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '镜影圣坛', y: 0, pillarDepth: 7.0,
        cells: makeCells(0, 0, [
          [1, 0, 4, 2, 3],
          [3, 0, 1, 4, 2]
        ], {
          '2,0': { underColors: [0] },
          '2,1': { underColors: [3] }
        })
      },
      {
        id: 'bridge_a', type: 'slider', label: '联动双桥', y: 1, pillarDepth: 2.6,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: -1, baseQ: 2,
        linkedId: 'bridge_b', linkedScale: -1, primaryControl: true,
        // At offset=0: p=1..3 -> (1,2) aligns with (1,0),(1,1) = triple 0!
        cells: makeCells(1, 2, [[0, 3, 2]], {
          '2,2': { underColors: [4] }
        })
      },
      {
        id: 'mid_courtyard', type: 'static', label: '云池双廊', y: 2, pillarDepth: 4.6,
        // Hollow Penrose Sky-Well at (2,3) and (2,4)! Players must route around Left or Right wing!
        cells: makeCells(0, 3, [
          [2, 0, null, 3, 1],
          [4, 1, null, 4, 2]
        ], {
          '1,3': { underColors: [2, 4] }, // 3-layer stack preview!
          '3,3': { crow: true, underColors: [1] },
          '3,4': { underColors: [0] }
        })
      },
      {
        id: 'bridge_b', type: 'slider', label: '下层影桥', y: 3, pillarDepth: 2.3,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: 1, baseQ: 5,
        linkedId: 'bridge_a', linkedScale: -1, primaryControl: false,
        // At offset=0: p=1..3 -> (3,5) aligns with (3,6),(3,7) = triple 4!
        cells: makeCells(1, 5, [[2, 1, 4]], {
          '2,5': { underColors: [3] }
        })
      },
      {
        id: 'start_deck', type: 'static', label: '镜湖前庭', y: 4, pillarDepth: 4.4,
        cells: makeCells(0, 6, [
          [3, 2, 0, 4, 1],
          [0, 4, 3, 4, 2]
        ], {
          '2,6': { underColors: [1] }
        })
      }
    ]
  },

  // L10: 埃舍尔万象殿 — 终章 Boss！L型四层圣殿 + 3 层叠砖金字塔 + 垂直升降柱 + 3×3 旋转尖塔 + 双乌鸦 + 双锁链！
  {
    id: 10,
    roman: 'X',
    title: '埃舍尔万象殿',
    subtitle: '三层叠砖金字塔 · 终章圣殿',
    whisper: '终章万象殿！攻克 3 层叠砖金字塔，联动升降柱与回旋圣塔登顶！',
    moves: 17,
    colorCount: 5,
    theme: THEMES.starGold,
    traveler: { p: 4, q: 7, y: 4 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '星穹祭坛', y: 0, pillarDepth: 7.4,
        cells: makeCells(0, 0, [
          [4, 1, 2],
          [0, 1, 3]
        ], {
          '1,0': { underColors: [2, 0] }, // 3-layer summit pyramid!
          '1,1': { locked: true, underColors: [4] }
        })
      },
      {
        id: 'turntable_1', type: 'rotator', label: '万象转塔', y: 1, pillarDepth: 5.0,
        centerP: 1, centerQ: 3,
        cells: makeCells(0, 2, [
          [3, 2, 4],
          [1, 0, 2],
          [2, 4, 1]
        ], {
          '1,3': { crow: true, underColors: [3, 1] }, // 3-layer crow-guarded core!
          '1,2': { underColors: [0] },
          '2,3': { underColors: [4] },
          '2,4': { underColors: [2] }
        })
      },
      {
        id: 'elev_1', type: 'elevator', label: '天穹升降柱', y: 3, renderLayer: 2.5, pillarDepth: 4.2,
        minOffset: -1, maxOffset: 0, initialOffset: -1,
        // At offset=0 (UP): (3,2),(4,2),(3,3),(4,3) -> docks flush to Rotator (2,2),(2,3)!
        // At offset=-1 (DOWN): (4,3),(5,3),(4,4),(5,4) -> docks flush to Start Plaza (4,5),(5,5)!
        cells: makeCells(3, 2, [
          [0, 4],
          [3, 1]
        ], {
          '3,2': { underColors: [1] },
          '3,3': { underColors: [2, 0] } // 3-layer elevator block!
        })
      },
      {
        id: 'start_deck', type: 'static', label: '朝圣折庭', y: 4, pillarDepth: 4.4,
        cells: makeCells(2, 5, [
          [1, 3, 2, 0],
          [4, 0, 3, 4]
        ], {
          '2,5': { locked: true, underColors: [0] },
          '3,5': { crow: true, underColors: [1] },
          '4,5': { underColors: [2] }
        })
      }
    ]
  },

  // ============================================================================
  // 第二章 · 镜穹云殿（第 11–20 幕）
  // 节奏设计：第 11 幕为「每 10 关一设的简单舒缓关」，随后引入纵移伸缩桥、齿轮联动双转塔与终极穹顶
  // ============================================================================

  // L11: 极光初霁 — ★ 简单呼吸关（4色、纯单层、15步充裕、纵移伸缩桥轻松首秀）
  {
    id: 11,
    roman: 'XI',
    title: '极光初霁',
    subtitle: '轻松新章 · 纵移伸缩桥',
    whisper: '第二章轻松启程！点击「↗ 前移」让纵移浮桥对接圣坛触发连消！',
    moves: 15,
    colorCount: 4,
    theme: THEMES.auroraGlacier,
    traveler: { p: 1, q: 6, y: 2 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '极光圣坛', y: 0, pillarDepth: 5.6,
        cells: makeCells(0, 0, [
          [2, 0, 1],
          [3, 0, 2]
        ])
      },
      {
        id: 'left_arch', type: 'static', label: '冰霜拱廊', y: 1, pillarDepth: 4.6,
        cells: makeCells(0, 2, [
          [1],
          [2]
        ])
      },
      {
        id: 'q_bridge', type: 'slider', label: '纵移浮桥', y: 1.5, pillarDepth: 2.3,
        axis: 'q', minOffset: 0, maxOffset: 1, initialOffset: 1,
        cells: makeCells(1, 2, [[0, 3]])
      },
      {
        id: 'start_deck', type: 'static', label: '晨冰前庭', y: 2, pillarDepth: 4.4,
        cells: makeCells(0, 4, [
          [0, 1, 2],
          [3, 2, 1]
        ])
      }
    ]
  },

  // L12: 纵横交错 — 横移桥 × 纵移桥十字联动 + 2层叠砖
  {
    id: 12,
    roman: 'XII',
    title: '纵横交错',
    subtitle: '纵横双浮桥 · 双层叠砖',
    whisper: '纵移桥与横移桥双管齐下！先「↗ 纵前」再「桥右 ↘」连出双错觉消。',
    moves: 14,
    colorCount: 4,
    theme: THEMES.auroraGlacier,
    traveler: { p: 2, q: 7, y: 3 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '冰穹圣坛', y: 0, pillarDepth: 6.2,
        cells: makeCells(0, 0, [
          [1, 2, 0, 3],
          [0, 2, 3, 1]
        ], { '1,1': { underColors: [3] } })
      },
      {
        id: 'left_arch', type: 'static', label: '寒石侧廊', y: 1, pillarDepth: 4.8,
        cells: makeCells(0, 2, [
          [3],
          [1]
        ])
      },
      {
        id: 'q_bridge', type: 'slider', label: '纵移桥', y: 1.5, pillarDepth: 2.3,
        axis: 'q', minOffset: 0, maxOffset: 1, initialOffset: 1,
        cells: makeCells(1, 2, [[2, 0]], { '1,2': { underColors: [1] } })
      },
      {
        id: 'p_bridge', type: 'slider', label: '横移桥', y: 2, pillarDepth: 2.2,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: -1, baseQ: 4,
        cells: makeCells(1, 4, [[3, 1, 2]], { '2,4': { underColors: [0] } })
      },
      {
        id: 'start_deck', type: 'static', label: '霜湖庭院', y: 3, pillarDepth: 4.4,
        cells: makeCells(0, 5, [
          [2, 0, 1, 3],
          [0, 3, 1, 2]
        ], { '1,5': { underColors: [2] }, '2,5': { underColors: [3] } })
      }
    ]
  },

  // L13: 冰渊升降 — L型冰川深渊 + 垂直升降柱 + 纵移桥 + 2层叠砖 + 锁链
  {
    id: 13,
    roman: 'XIII',
    title: '冰渊升降',
    subtitle: '升降柱 × 纵移桥 · L型深渊',
    whisper: '纵移窄桥破锁，再升起冰渊石柱在半空接通 L 型天阶！',
    moves: 15,
    colorCount: 4,
    theme: THEMES.auroraGlacier,
    traveler: { p: 3, q: 7, y: 4 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '冰渊星碑', y: 0, pillarDepth: 6.8,
        cells: makeCells(0, 0, [
          [0, 3, 1],
          [2, 3, 1]
        ], { '1,1': { locked: true, underColors: [0] } })
      },
      {
        id: 'left_wing', type: 'static', label: '西侧冰廊', y: 1, pillarDepth: 5.2,
        cells: makeCells(0, 2, [
          [1],
          [0],
          [2]
        ], { '0,3': { underColors: [3] } })
      },
      {
        id: 'q_bridge', type: 'slider', label: '纵移窄桥', y: 1.5, pillarDepth: 2.4,
        axis: 'q', minOffset: 0, maxOffset: 1, initialOffset: 1,
        cells: makeCells(1, 2, [[3]], { '1,2': { underColors: [1] } })
      },
      {
        id: 'elev_1', type: 'elevator', label: '冰渊石柱', y: 3, renderLayer: 2.5, pillarDepth: 4.2,
        minOffset: -1, maxOffset: 0, initialOffset: -1,
        cells: makeCells(2, 2, [
          [1, 0],
          [2, 3]
        ], { '2,2': { underColors: [0] } })
      },
      {
        id: 'start_deck', type: 'static', label: '极光前庭', y: 4, pillarDepth: 4.4,
        cells: makeCells(0, 5, [
          [3, 2, 0, 1, 2],
          [1, 0, 3, 2, 0]
        ], { '2,5': { underColors: [1] }, '3,5': { underColors: [3] } })
      }
    ]
  },

  // L14: 双轮星塔 — ★ NEW! 齿轮反向联动双 3×3 旋转塔！
  {
    id: 14,
    roman: 'XIV',
    title: '双轮星塔',
    subtitle: '齿轮反向联动双旋转塔',
    whisper: '上下双塔齿轮咬合！顺旋上塔则下塔同步逆旋，触发双重错觉消！',
    moves: 15,
    colorCount: 4,
    theme: THEMES.auroraGlacier,
    traveler: { p: 1, q: 10, y: 3 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '双轮圣坛', y: 0, pillarDepth: 7.2,
        cells: makeCells(0, 0, [
          [2, 1, 3],
          [0, 1, 2]
        ], { '1,1': { locked: true, underColors: [3] } })
      },
      {
        id: 'rot_a', type: 'rotator', label: '双轮星塔', y: 1, pillarDepth: 4.8,
        centerP: 1, centerQ: 3, linkedId: 'rot_b', linkedScale: -1, primaryControl: true,
        cells: makeCells(0, 2, [
          [3, 2, 0],
          [1, 0, 3],
          [0, 3, 2]
        ], { '1,3': { underColors: [1] }, '1,2': { underColors: [2] } })
      },
      {
        id: 'rot_b', type: 'rotator', label: '下层齿轮塔', y: 2, pillarDepth: 4.4,
        centerP: 1, centerQ: 6, linkedId: 'rot_a', linkedScale: -1, primaryControl: false,
        cells: makeCells(0, 5, [
          [1, 2, 0],
          [3, 1, 2],
          [2, 0, 1]
        ], { '1,6': { underColors: [0] }, '1,7': { underColors: [2] } })
      },
      {
        id: 'start_deck', type: 'static', label: '星轮前庭', y: 3, pillarDepth: 4.2,
        cells: makeCells(0, 8, [
          [2, 3, 0],
          [1, 3, 2]
        ], { '1,8': { underColors: [0] } })
      }
    ]
  },

  // L15: 绯红迷廊 — 第二章卡点 1！绯红神殿 + 联动双转塔 + 双乌鸦 + 双锁链 + 五色
  {
    id: 15,
    roman: 'XV',
    title: '绯红迷廊',
    subtitle: '双塔双鸦 · 五色锁链阵',
    whisper: '顺旋双轮同步破除上下双锁、惊飞双鸦！巧用返步攻克绯红殿。',
    moves: 15,
    colorCount: 5,
    theme: THEMES.crimsonTemple,
    traveler: { p: 1, q: 10, y: 3 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '绯红星碑', y: 0, pillarDepth: 7.4,
        cells: makeCells(0, 0, [
          [4, 2, 0],
          [1, 2, 3]
        ], { '1,1': { locked: true, underColors: [0] } })
      },
      {
        id: 'rot_a', type: 'rotator', label: '绯红双塔', y: 1, pillarDepth: 5.0,
        centerP: 1, centerQ: 3, linkedId: 'rot_b', linkedScale: -1, primaryControl: true,
        cells: makeCells(0, 2, [
          [0, 4, 1],
          [2, 0, 4],
          [3, 1, 2]
        ], { '1,3': { crow: true, underColors: [3] }, '1,4': { underColors: [1] } })
      },
      {
        id: 'rot_b', type: 'rotator', label: '绯红下塔', y: 2, pillarDepth: 4.4,
        centerP: 1, centerQ: 6, linkedId: 'rot_a', linkedScale: -1, primaryControl: false,
        cells: makeCells(0, 5, [
          [4, 3, 0],
          [1, 4, 2],
          [0, 2, 3]
        ], { '1,6': { crow: true, underColors: [2] }, '1,5': { underColors: [0] } })
      },
      {
        id: 'start_deck', type: 'static', label: '暮红前庭', y: 3, pillarDepth: 4.2,
        cells: makeCells(0, 8, [
          [2, 1, 4],
          [3, 1, 0]
        ], { '1,8': { locked: true, underColors: [4] } })
      }
    ]
  },

  // L16: 极光共鸣 — 情绪释放爽关！开局「星辰图腾 × 折光棱镜」合体清屏掀翻 2~3 层叠砖海！
  {
    id: 16,
    roman: 'XVI',
    title: '极光共鸣',
    subtitle: '图腾×棱镜 · 全屏风暴',
    whisper: '右移浮桥让「星辰图腾」与「折光棱镜」相邻，互换引爆全盘！',
    moves: 15,
    colorCount: 4,
    theme: THEMES.auroraGlacier,
    traveler: { p: 1, q: 7, y: 2 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '极光祭坛', y: 0, pillarDepth: 6.0,
        cells: makeCells(0, 0, [
          [2, 0, 3, 1],
          [1, 3, 0, 2]
        ], { '1,1': { underColors: [0] }, '2,1': { underColors: [3] } })
      },
      {
        id: 'bridge_1', type: 'slider', label: '极光浮桥', y: 1, pillarDepth: 2.4,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: -1, baseQ: 2,
        cells: makeCells(0, 2, [[0, 1, 2, 3]], {
          '1,2': { special: 'totem' },
          '2,2': { underColors: [1] }
        })
      },
      {
        id: 'start_deck', type: 'static', label: '冰晶大殿', y: 2, pillarDepth: 4.5,
        cells: makeCells(0, 3, [
          [3, 2, 1, 0],
          [0, 1, 2, 3],
          [2, 3, 0, 1],
          [1, 0, 3, 2]
        ], {
          '1,3': { special: 'prism_q', underColors: [3] },
          '1,4': { underColors: [2, 0] },
          '2,3': { underColors: [1] },
          '2,4': { underColors: [0] },
          '1,5': { underColors: [2] }
        })
      }
    ]
  },

  // L17: 悬渊双梯 — 悬空断廊 + 垂直升降柱 + 双乌鸦 + 2层叠砖（五色）
  {
    id: 17,
    roman: 'XVII',
    title: '悬渊双梯',
    subtitle: '断廊绝壁 · 升降破局',
    whisper: '左廊绝壁有乌鸦盘踞！升起石柱触发跨层连消开辟右路。',
    moves: 16,
    colorCount: 5,
    theme: THEMES.crimsonTemple,
    traveler: { p: 3, q: 7, y: 4 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '断崖圣坛', y: 0, pillarDepth: 6.8,
        cells: makeCells(0, 0, [
          [3, 4, 1, 1],
          [2, 4, 0, 1]
        ], { '1,1': { underColors: [3] }, '3,1': { underColors: [2] } })
      },
      {
        id: 'escher_wings', type: 'static', label: '悬渊孤桥', y: 1, pillarDepth: 5.2,
        cells: makeCells(0, 2, [
          [0, 1],
          [null, 2],
          [1, 3]
        ], {
          '1,2': { underColors: [4] },
          '1,3': { crow: true, underColors: [0] },
          '1,4': { underColors: [2] }
        })
      },
      {
        id: 'elev_1', type: 'elevator', label: '绝壁石柱', y: 3, renderLayer: 2.5, pillarDepth: 4.2,
        minOffset: -1, maxOffset: 0, initialOffset: -1,
        cells: makeCells(2, 2, [
          [0, 1],
          [4, 2]
        ], { '2,2': { underColors: [3] }, '2,3': { underColors: [1] } })
      },
      {
        id: 'start_deck', type: 'static', label: '赤石前庭', y: 4, pillarDepth: 4.4,
        cells: makeCells(1, 5, [
          [0, 2, 3, 1],
          [4, 1, 0, 3]
        ], { '2,5': { crow: true, underColors: [4] }, '3,5': { underColors: [0] } })
      }
    ]
  },

  // L18: 时钟圣殿 — 第二章卡点 2！星夜蓝金 + 天平联动双升降柱 × 3×3 旋转塔 + 3层核心
  {
    id: 18,
    roman: 'XVIII',
    title: '时钟圣殿',
    subtitle: '天平双柱 × 回旋圣塔',
    whisper: '左升右降天平双柱联动中央转塔！先「升柱 ▲」触发双边错觉消！',
    moves: 16,
    colorCount: 5,
    theme: THEMES.midnightGold,
    traveler: { p: 2, q: 7, y: 4 },
    shrine: { p: 2, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '星钟圣坛', y: 0, pillarDepth: 7.0,
        cells: makeCells(-1, 0, [
          [3, 0, 2, 4, 1],
          [3, 4, 1, 0, 2]
        ], { '1,1': { locked: true, underColors: [2] } })
      },
      {
        id: 'turntable_1', type: 'rotator', label: '时钟转塔', y: 1, pillarDepth: 5.0,
        centerP: 2, centerQ: 3,
        cells: makeCells(1, 2, [
          [1, 4, 0],
          [2, 3, 1],
          [0, 2, 4]
        ], {
          '2,3': { crow: true, underColors: [1, 4] },
          '2,2': { underColors: [0] },
          '2,4': { underColors: [3] }
        })
      },
      {
        id: 'elev_a', type: 'elevator', label: '天平双柱', y: 2, renderLayer: 2.4, pillarDepth: 4.2,
        minOffset: 0, maxOffset: 1, initialOffset: 0,
        linkedId: 'elev_b', linkedScale: -1, primaryControl: true,
        // offset=0: (0,3) -> offset=1 (UP): (-1,2):3 matches (-1,0):3, (-1,1):3!
        cells: makeCells(0, 3, [[3]], { '0,3': { underColors: [1] } })
      },
      {
        id: 'elev_b', type: 'elevator', label: '右天平柱', y: 2, renderLayer: 2.6, pillarDepth: 4.2,
        minOffset: 0, maxOffset: 1, initialOffset: 1,
        linkedId: 'elev_a', linkedScale: -1, primaryControl: false,
        // offset=1: (4,3) -> offset=0 (DOWN): (5,4):2 matches (5,5):2, (5,6):2!
        cells: makeCells(5, 4, [[2]], { '5,4': { underColors: [4] } })
      },
      {
        id: 'start_deck', type: 'static', label: '星夜前庭', y: 4, pillarDepth: 4.4,
        cells: makeCells(1, 5, [
          [4, 0, 3, 1, 2],
          [1, 3, 0, 4, 2]
        ], { '2,5': { locked: true, underColors: [0] } })
      }
    ]
  },

  // L19: 苍穹回环 — 双空洞埃舍尔 S 型回廊 + 反向联动双浮桥 + 3层叠砖群
  {
    id: 19,
    roman: 'XIX',
    title: '苍穹回环',
    subtitle: '双空洞回环 · 三层叠塔',
    whisper: '穿越双空洞 S 型天廊！右移上桥触发上下双重错觉连消！',
    moves: 17,
    colorCount: 5,
    theme: THEMES.midnightGold,
    traveler: { p: 2, q: 8, y: 4 },
    shrine: { p: 2, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '苍穹祭坛', y: 0, pillarDepth: 7.2,
        cells: makeCells(0, 0, [
          [2, 4, 0, 1, 3],
          [1, 4, 2, 3, 0]
        ], { '2,0': { underColors: [3] }, '2,1': { underColors: [1] } })
      },
      {
        id: 'bridge_a', type: 'slider', label: '苍穹双桥', y: 1, pillarDepth: 2.6,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: -1, baseQ: 2,
        linkedId: 'bridge_b', linkedScale: -1, primaryControl: true,
        cells: makeCells(1, 2, [[4, 0, 2]], { '2,2': { underColors: [1] } })
      },
      {
        id: 'ring_deck', type: 'static', label: '双空天廊', y: 2, pillarDepth: 4.8,
        cells: makeCells(0, 3, [
          [3, null, 0, 1, 2],
          [0, 2, 4, null, 3]
        ], {
          '2,3': { crow: true, underColors: [3, 1] },
          '2,4': { underColors: [0, 2] },
          '1,4': { underColors: [4] }
        })
      },
      {
        id: 'bridge_b', type: 'slider', label: '下层影桥', y: 3, pillarDepth: 2.3,
        axis: 'p', minOffset: -1, maxOffset: 1, initialOffset: 1, baseQ: 5,
        linkedId: 'bridge_a', linkedScale: -1, primaryControl: false,
        cells: makeCells(1, 5, [[1, 3, 0]], { '2,5': { underColors: [4] } })
      },
      {
        id: 'start_deck', type: 'static', label: '星穹前庭', y: 4, pillarDepth: 4.4,
        cells: makeCells(0, 6, [
          [4, 1, 3, 0, 2],
          [2, 3, 1, 0, 4]
        ], { '2,6': { underColors: [0] } })
      }
    ]
  },

  // L20: 纪念碑穹顶 — ★ 第二章终极 Boss！五层高度 + 齿轮联动双旋转塔 + 垂直升降柱 + 3层金字塔 + 双鸦双锁
  {
    id: 20,
    roman: 'XX',
    title: '纪念碑穹顶',
    subtitle: '双转塔×升降柱 · 第二章终幕',
    whisper: '终极穹顶！顺旋齿轮双塔同步破双锁惊双鸦，配合升降柱登顶！',
    moves: 18,
    colorCount: 5,
    theme: THEMES.midnightGold,
    traveler: { p: 1, q: 10, y: 4.5 },
    shrine: { p: 1, q: -1, y: 0 },
    platforms: [
      {
        id: 'shrine_deck', type: 'static', label: '纪念碑穹顶', y: 0, pillarDepth: 8.2,
        cells: makeCells(0, 0, [
          [3, 0, 4],
          [2, 0, 1]
        ], {
          '1,0': { underColors: [4, 2] },
          '1,1': { locked: true, underColors: [3, 1] }
        })
      },
      {
        id: 'rot_a', type: 'rotator', label: '穹顶双塔', y: 1, pillarDepth: 5.4,
        centerP: 1, centerQ: 3, linkedId: 'rot_b', linkedScale: -1, primaryControl: true,
        cells: makeCells(0, 2, [
          [1, 4, 2],
          [0, 3, 1],
          [4, 2, 0]
        ], {
          '1,3': { crow: true, underColors: [2, 4] },
          '1,2': { underColors: [3] }
        })
      },
      {
        id: 'rot_b', type: 'rotator', label: '下层星塔', y: 2, pillarDepth: 4.8,
        centerP: 1, centerQ: 6, linkedId: 'rot_a', linkedScale: -1, primaryControl: false,
        cells: makeCells(0, 5, [
          [2, 1, 3],
          [4, 0, 2],
          [1, 3, 4]
        ], {
          '1,6': { crow: true, underColors: [1, 3] },
          '2,6': { underColors: [1] }
        })
      },
      {
        id: 'elev_1', type: 'elevator', label: '天穹侧柱', y: 3.5, renderLayer: 3.2, pillarDepth: 4.6,
        minOffset: -1, maxOffset: 0, initialOffset: -1,
        cells: makeCells(3, 4, [
          [0, 2],
          [3, 1]
        ], { '3,4': { underColors: [1, 4] }, '3,5': { underColors: [2] } })
      },
      {
        id: 'start_deck', type: 'static', label: '穹顶长阶', y: 4.5, pillarDepth: 4.4,
        cells: makeCells(0, 8, [
          [0, 4, 2, 3, 1],
          [3, 4, 1, 0, 2]
        ], { '1,8': { locked: true, underColors: [2] } })
      }
    ]
  },
  ...CHAPTERS_3_TO_5,
  ...CHAPTERS_6_TO_10
];
