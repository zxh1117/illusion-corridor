// Chapters VI–X (Stages 51–100) — Grand 100-Stage Campaign Expansion
// Ch 6 (51–60): 绯樱浮庭 — Triple-Portal Networks (A/B/C) + 3~4 Layer Stacks
// Ch 7 (61–70): 深渊琉璃 — Reverse Gravity × Portals × Double-Sealed Bedrock
// Ch 8 (71–80): 黄金日晷 — 5-Layer Supreme Stacks Debut + Precision Clockwork Interlocks
// Ch 9 (81–90): 极夜星辰 — Polar Reverse Gravity × 5-Layer Stacks × Triple Portals
// Ch10 (91–100): 苍穹神殿 — Ultimate 100-Stage Symphony Finale
// Every 10th chapter opener (51, 61, 71, 81, 91) is a relaxing 1-layer breather stage!

import {
  makePortalIslandStage,
  makeCrossSliderStage,
  makeLElevatorStage,
  makeDualPortalRotatorStage,
  makeResonanceStage,
  makeDualRotatorStage,
  makeSeesawRotatorStage,
  makeHollowRingStage,
  makeBossSanctuaryStage
} from './levels_ext.js';

export const CH6_10_THEMES = {
  sakuraMist: {
    skyTop: '#2b1e36', skyMid: '#8f5e84', skyBottom: '#f7ccd0',
    stoneTop: '#f4eaee', stoneLitTop: '#fff6d6', stoneLeft: '#cfb8c5', stoneRight: '#9b8293',
    pillarLeft: '#bba3b2', pillarRight: '#856e80', railColor: '#f3be54'
  },
  vermilionPalace: {
    skyTop: '#29151d', skyMid: '#8a353c', skyBottom: '#f2b88b',
    stoneTop: '#f4e6df', stoneLitTop: '#fff5d1', stoneLeft: '#cea8a0', stoneRight: '#9a716d',
    pillarLeft: '#b9928a', pillarRight: '#855d5b', railColor: '#f5be48'
  },
  abyssTeal: {
    skyTop: '#081b26', skyMid: '#155469', skyBottom: '#8ed6cf',
    stoneTop: '#e3f0f1', stoneLitTop: '#fff8d4', stoneLeft: '#9ec2c9', stoneRight: '#69919c',
    pillarLeft: '#87aeb6', pillarRight: '#547c88', railColor: '#f2c152'
  },
  coralReef: {
    skyTop: '#10263a', skyMid: '#2a6f82', skyBottom: '#f0b69c',
    stoneTop: '#efeae4', stoneLitTop: '#fff6d4', stoneLeft: '#b7c2c4', stoneRight: '#829196',
    pillarLeft: '#a0aeb2', pillarRight: '#6d7e85', railColor: '#f3be4e'
  },
  sunDialGold: {
    skyTop: '#261a12', skyMid: '#8c5d2b', skyBottom: '#f7db94',
    stoneTop: '#f5ecdb', stoneLitTop: '#fff8d4', stoneLeft: '#d6be9c', stoneRight: '#a58966',
    pillarLeft: '#c3aa88', pillarRight: '#907554', railColor: '#ffd05c'
  },
  amberCanyon: {
    skyTop: '#221417', skyMid: '#7c3f34', skyBottom: '#edb87c',
    stoneTop: '#f3e7dc', stoneLitTop: '#fff5ce', stoneLeft: '#cca89a', stoneRight: '#987266',
    pillarLeft: '#b69285', pillarRight: '#835f54', railColor: '#f5c049'
  },
  polarAurora: {
    skyTop: '#0a1728', skyMid: '#1c5368', skyBottom: '#92e3c8',
    stoneTop: '#e6f0f2', stoneLitTop: '#fff8d6', stoneLeft: '#a6c3cb', stoneRight: '#72929e',
    pillarLeft: '#91b0ba', pillarRight: '#5d7e8c', railColor: '#f5c456'
  },
  frostCrystal: {
    skyTop: '#111b36', skyMid: '#3d5e94', skyBottom: '#d6e7f7',
    stoneTop: '#eef2f8', stoneLitTop: '#fff8d6', stoneLeft: '#bcc7db', stoneRight: '#8996b0',
    pillarLeft: '#a6b3ca', pillarRight: '#74829e', railColor: '#f2c050'
  },
  heavenlyGold: {
    skyTop: '#162242', skyMid: '#4c679c', skyBottom: '#f7e5be',
    stoneTop: '#f6f2e9', stoneLitTop: '#fff9d8', stoneLeft: '#cacfd9', stoneRight: '#959db0',
    pillarLeft: '#b4bac8', pillarRight: '#80889e', railColor: '#ffd25e'
  },
  cosmicCrown: {
    skyTop: '#0d0f24', skyMid: '#372a6b', skyBottom: '#edb97e',
    stoneTop: '#eee9f4', stoneLitTop: '#fff6ce', stoneLeft: '#bab2cf', stoneRight: '#847ba1',
    pillarLeft: '#a299bc', pillarRight: '#6d648c', railColor: '#ffd460'
  }
};

// Declarative blueprint builder for Chapters VI–X (keeps bundle ultra-tiny & 100% mathematically sound)
const CHAPTER_SPECS = [
  // ===================== 第六章 · 绯樱浮庭（51–60）：三联星门网（A/B/C）× 3~4层叠砖 =====================
  {
    id: 51, title: '樱岚初庭', subtitle: '轻松新章 · 绯樱浮庭',
    whisper: '第六章轻松启程！右移绯樱浮桥触发跨层连消，享受春日清风。',
    kind: 'portalIsland', moves: 15, colorCount: 4, theme: 'sakuraMist', shift: 0
  },
  {
    id: 52, title: '花影纵桥', subtitle: '三联星门 · 纵横双桥',
    whisper: '青、粉、金三组星门织就花影奇阵！先「↗ 纵前」再「桥右 ↘」。',
    kind: 'crossSlider', moves: 16, colorCount: 5, theme: 'sakuraMist', shift: 1,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '3,0': { portal: 'B' }, '1,1': { locked: true, underColors: [0, 2] } },
      left: { '0,2': { portal: 'C' }, '0,3': { underColors: [1] } },
      qBridge: { '1,2': { underColors: [3, 0] } },
      pBridge: { '2,4': { underColors: [2, 1] } },
      start: { '3,5': { portal: 'A' }, '0,6': { portal: 'B' }, '3,6': { portal: 'C' }, '2,5': { underColors: [4, 0, 2] } }
    }
  },
  {
    id: 53, title: '朱砂升降', subtitle: 'L型樱廊 · 升降×三门',
    whisper: '升起朱砂碑柱在半空拼接 L 型樱廊，穿越星门直达高阁！',
    kind: 'lElevator', moves: 16, colorCount: 5, theme: 'vermilionPalace', shift: 2, useRotator: true,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,1': { portal: 'B' }, '1,1': { locked: true, underColors: [1, 3, 0] } },
      rot: { '1,3': { crow: true, underColors: [2, 4] }, '0,4': { portal: 'C' } },
      elev: { '3,2': { underColors: [0, 3] }, '4,3': { portal: 'A' } },
      start: { '5,5': { portal: 'B' }, '3,6': { portal: 'C' }, '2,5': { locked: true, underColors: [1, 2] } }
    }
  },
  {
    id: 54, title: '落樱双轮', subtitle: '双转塔 × 跨空三门',
    whisper: '顺旋落樱双轮同步碎双锁！三组星门连接双塔各个角落。',
    kind: 'dualRotator', moves: 16, colorCount: 5, theme: 'sakuraMist', shift: 3,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,1': { portal: 'B' }, '1,1': { locked: true, underColors: [2, 0, 4] } },
      rotA: { '1,3': { crow: true, underColors: [1, 3] }, '0,4': { portal: 'C' } },
      rotB: { '2,5': { portal: 'C' }, '0,7': { portal: 'B' }, '1,6': { crow: true, underColors: [0, 2] } },
      start: { '2,9': { portal: 'A' }, '1,8': { locked: true, underColors: [3, 1] } }
    }
  },
  {
    id: 55, title: '绯庭试炼', subtitle: '第六章卡点 · 双空三门',
    whisper: '绯樱卡点！右移联动双桥破局，借助青粉金三星门绕越双空洞！',
    kind: 'hollowRing', moves: 16, colorCount: 5, theme: 'vermilionPalace', shift: 1,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '4,1': { portal: 'C' }, '2,1': { locked: true, underColors: [0, 3, 1] } },
      bridgeA: { '2,2': { underColors: [2, 4] } },
      ring: { '2,3': { crow: true, underColors: [1, 0, 3] }, '2,4': { underColors: [4, 2] }, '0,3': { portal: 'B' }, '4,4': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [3, 0] } },
      start: { '4,7': { portal: 'A' }, '0,7': { portal: 'C' }, '2,6': { locked: true, underColors: [1, 4] } }
    }
  },
  {
    id: 56, title: '樱舞共鸣', subtitle: '图腾×圣钟 · 绯樱爽关',
    whisper: '右移浮桥让图腾与圣钟紧邻，一发引爆樱岚狂潮横扫四层叠砖！',
    kind: 'resonance', moves: 15, colorCount: 4, theme: 'sakuraMist', shift: 2, specA: 'totem', specB: 'bell',
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { underColors: [0, 2, 1] } },
      start: { '3,5': { portal: 'A' }, '1,4': { underColors: [3, 1, 0] }, '2,3': { underColors: [2, 3] } }
    }
  },
  {
    id: 57, title: '琉璃天平', subtitle: '天平双柱 × 三联星门',
    whisper: '点击「升柱 ▲」触发天平双连消，借星门穿透中央四层圣核！',
    kind: 'seesawRotator', moves: 17, colorCount: 5, theme: 'vermilionPalace', shift: 0,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '3,0': { portal: 'B' }, '1,1': { locked: true, underColors: [4, 1, 0] } },
      rot: { '2,3': { crow: true, underColors: [2, 0, 3] }, '2,2': { underColors: [1, 4] }, '3,4': { portal: 'C' } },
      elevA: { '0,3': { underColors: [3, 2] } },
      elevB: { '5,4': { portal: 'C', underColors: [0, 1] } },
      start: { '4,6': { portal: 'A' }, '1,6': { portal: 'B' }, '2,5': { locked: true, underColors: [3, 2] } }
    }
  },
  {
    id: 58, title: '朱门迷津', subtitle: '第六章卡点2 · 双塔侧柱',
    whisper: '朱砂大考！顺旋齿轮双塔同步惊鸦破锁，配合侧柱与三星门登顶！',
    kind: 'bossSanctuary', moves: 17, colorCount: 5, theme: 'vermilionPalace', shift: 4,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { underColors: [1, 3, 2] }, '1,1': { locked: true, underColors: [0, 4] } },
      rotA: { '1,3': { crow: true, underColors: [2, 1, 0] }, '2,2': { portal: 'B' }, '0,4': { portal: 'C' } },
      rotB: { '1,6': { crow: true, underColors: [4, 0, 3] }, '0,7': { portal: 'B' }, '2,5': { portal: 'C' } },
      elev: { '3,4': { underColors: [1, 3] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, underColors: [2, 0, 4] } }
    }
  },
  {
    id: 59, title: '千樱回廊', subtitle: '双空洞 × 四层重封',
    whisper: '双空千樱回廊暗藏重封暗石！右移双桥借三星门层层突破。',
    kind: 'hollowRing', moves: 17, colorCount: 5, theme: 'sakuraMist', shift: 3,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,0': { sealLayers: 2, underColors: [2, 4, 0] }, '2,1': { locked: true, underColors: [1, 3] } },
      bridgeA: { '2,2': { underColors: [0, 2, 1] } },
      ring: { '2,3': { crow: true, underColors: [3, 1, 4] }, '2,4': { sealLayers: 2, underColors: [0, 2] }, '0,3': { portal: 'B' }, '4,4': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [4, 1] } },
      start: { '4,7': { portal: 'A' }, '2,6': { locked: true, underColors: [3, 0, 2] } }
    }
  },
  {
    id: 60, title: '绯樱万象阁', subtitle: '第六章终幕 · 绯樱圣阁',
    whisper: '第六章终幕！顺旋双塔与侧柱联动，在花瓣星海中登顶万象阁！',
    kind: 'bossSanctuary', moves: 18, colorCount: 5, theme: 'sakuraMist', shift: 2,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { sealLayers: 2, underColors: [3, 0, 2] }, '1,1': { locked: true, underColors: [1, 4, 0] } },
      rotA: { '1,3': { crow: true, underColors: [4, 2, 1] }, '2,2': { portal: 'B' }, '0,4': { portal: 'C' } },
      rotB: { '1,6': { crow: true, underColors: [0, 3, 4] }, '0,7': { portal: 'B' }, '2,5': { portal: 'C' } },
      elev: { '3,4': { underColors: [2, 1, 0] }, '3,5': { underColors: [3, 4] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, underColors: [0, 2, 3] } }
    }
  },

  // ===================== 第七章 · 深渊琉璃（61–70）：倒悬重力 × 重封双层基石 × 4层叠砖 =====================
  {
    id: 61, title: '碧渊初光', subtitle: '轻松新章 · 深渊琉璃',
    whisper: '第七章轻松启程！深海倒悬重力下右移浮桥，感受碧蓝逆流！',
    kind: 'portalIsland', moves: 15, colorCount: 4, theme: 'abyssTeal', gravityDir: -1, shift: 1
  },
  {
    id: 62, title: '沧溟纵横', subtitle: '倒悬纵横桥 · 重封石',
    whisper: '深海暗石带重封基石（底层需再消1次），先「↗ 纵前」破局！',
    kind: 'crossSlider', moves: 16, colorCount: 5, theme: 'abyssTeal', gravityDir: -1, shift: 2,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, sealLayers: 2, underColors: [1, 3] } },
      left: { '0,3': { crow: true, underColors: [2, 0] } },
      qBridge: { '1,2': { underColors: [4, 1] } },
      pBridge: { '2,4': { sealLayers: 2, underColors: [0, 3] } },
      start: { '3,6': { portal: 'A' }, '2,5': { underColors: [2, 4, 1] } }
    }
  },
  {
    id: 63, title: '珊瑚升柱', subtitle: '倒悬 L 殿 · 升降×旋转',
    whisper: '珊瑚礁倒悬神殿！旋转圣塔配合升空石柱，瓦解重封四层砖。',
    kind: 'lElevator', moves: 16, colorCount: 5, theme: 'coralReef', gravityDir: -1, shift: 3, useRotator: true,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,1': { locked: true, sealLayers: 2, underColors: [0, 2, 4] } },
      rot: { '1,3': { crow: true, underColors: [3, 1, 0] }, '2,4': { underColors: [2, 4] } },
      elev: { '3,2': { underColors: [1, 3] }, '4,3': { portal: 'A' } },
      start: { '2,5': { locked: true, underColors: [0, 4] }, '3,5': { crow: true, underColors: [1, 2] } }
    }
  },
  {
    id: 64, title: '深海双轮', subtitle: '倒悬齿轮双塔 · 重封',
    whisper: '顺旋深海双轮同步破双锁惊双鸦！倒悬重力助你连续揭层。',
    kind: 'dualRotator', moves: 16, colorCount: 5, theme: 'abyssTeal', gravityDir: -1, shift: 0,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, sealLayers: 2, underColors: [3, 1, 2] } },
      rotA: { '1,3': { crow: true, underColors: [0, 4, 1] }, '2,3': { portal: 'B' } },
      rotB: { '0,5': { portal: 'B' }, '1,6': { crow: true, underColors: [2, 3, 0] } },
      start: { '2,8': { portal: 'A' }, '1,8': { locked: true, sealLayers: 2, underColors: [4, 1] } }
    }
  },
  {
    id: 65, title: '琉璃深渊', subtitle: '第七章卡点 · 倒悬天平',
    whisper: '深渊卡点！点击「升柱 ▲」触发倒悬天平双消，直击重封核心！',
    kind: 'seesawRotator', moves: 16, colorCount: 5, theme: 'abyssTeal', gravityDir: -1, shift: 1,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, sealLayers: 2, underColors: [2, 0, 4] } },
      rot: { '2,3': { crow: true, sealLayers: 2, underColors: [1, 3, 2] }, '2,2': { underColors: [0, 4] }, '2,4': { underColors: [3, 1] } },
      elevA: { '0,3': { underColors: [4, 0] } },
      elevB: { '5,4': { underColors: [2, 1] } },
      start: { '4,6': { portal: 'A' }, '2,5': { locked: true, underColors: [0, 3] }, '3,5': { crow: true, underColors: [4] } }
    }
  },
  {
    id: 66, title: '潮汐共鸣', subtitle: '双图腾核爆 · 深海爽关',
    whisper: '右移浮桥贴合双星辰图腾！互换引爆深海潮汐，狂扫四层叠砖！',
    kind: 'resonance', moves: 15, colorCount: 4, theme: 'coralReef', gravityDir: -1, shift: 0, specA: 'totem', specB: 'totem',
    extraOv: {
      shrine: { '1,0': { underColors: [2, 0, 3] }, '1,1': { underColors: [1, 3, 0] } },
      start: { '1,4': { underColors: [0, 2, 1] }, '2,3': { underColors: [3, 1, 2] }, '2,4': { underColors: [1, 0] } }
    }
  },
  {
    id: 67, title: '珊瑚回环', subtitle: '倒悬双空环 · 三星门',
    whisper: '珊瑚双空天廊配三星门！右移联动双桥开启倒悬双重连消！',
    kind: 'hollowRing', moves: 17, colorCount: 5, theme: 'coralReef', gravityDir: -1, shift: 2,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '4,1': { portal: 'C' }, '2,1': { locked: true, sealLayers: 2, underColors: [1, 4, 0] } },
      bridgeA: { '2,2': { underColors: [3, 2] } },
      ring: { '2,3': { crow: true, underColors: [0, 1, 4] }, '2,4': { sealLayers: 2, underColors: [2, 3] }, '0,4': { portal: 'B' }, '4,3': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [1, 0] } },
      start: { '4,7': { portal: 'A' }, '0,7': { portal: 'C' }, '2,6': { locked: true, underColors: [4, 2, 1] } }
    }
  },
  {
    id: 68, title: '渊底星钟', subtitle: '第七章卡点2 · 双塔侧柱',
    whisper: '深渊重镇！在倒悬重力下顺旋双塔、升起侧柱，攻破重封圣石！',
    kind: 'bossSanctuary', moves: 17, colorCount: 5, theme: 'abyssTeal', gravityDir: -1, shift: 3,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { sealLayers: 2, underColors: [2, 4, 1] }, '1,1': { locked: true, underColors: [0, 3, 2] } },
      rotA: { '1,3': { crow: true, underColors: [1, 0, 4] }, '2,2': { portal: 'B' }, '1,2': { underColors: [3, 2] } },
      rotB: { '1,6': { crow: true, underColors: [4, 2, 0] }, '0,7': { portal: 'B' }, '2,6': { underColors: [1, 3] } },
      elev: { '3,4': { underColors: [0, 2, 4] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, sealLayers: 2, underColors: [3, 1, 0] } }
    }
  },
  {
    id: 69, title: '碧海双梯', subtitle: '倒悬双空环 · 四层重封',
    whisper: '深渊终战前夕！借倒悬重力与双星门连穿四层重封琉璃！',
    kind: 'hollowRing', moves: 17, colorCount: 5, theme: 'coralReef', gravityDir: -1, shift: 4,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,0': { sealLayers: 2, underColors: [0, 3, 1] }, '2,1': { locked: true, sealLayers: 2, underColors: [4, 2] } },
      bridgeA: { '2,2': { underColors: [2, 0, 3] } },
      ring: { '2,3': { crow: true, underColors: [1, 4, 2] }, '2,4': { sealLayers: 2, underColors: [3, 0, 4] }, '0,3': { portal: 'B' }, '4,4': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [1, 3] } },
      start: { '4,7': { portal: 'A' }, '2,6': { locked: true, underColors: [2, 4, 0] } }
    }
  },
  {
    id: 70, title: '深渊琉璃殿', subtitle: '第七章终幕 · 琉璃圣殿',
    whisper: '第七章终幕！顺旋深海双塔、配合侧柱与三星门，登临琉璃殿！',
    kind: 'bossSanctuary', moves: 18, colorCount: 5, theme: 'abyssTeal', gravityDir: -1, shift: 0,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { sealLayers: 2, underColors: [4, 1, 3] }, '1,1': { locked: true, sealLayers: 2, underColors: [2, 0, 4] } },
      rotA: { '1,3': { crow: true, underColors: [0, 3, 1] }, '2,2': { portal: 'B' }, '0,4': { portal: 'C' } },
      rotB: { '1,6': { crow: true, underColors: [3, 2, 0] }, '0,7': { portal: 'B' }, '2,5': { portal: 'C' } },
      elev: { '3,4': { underColors: [1, 4, 2] }, '3,5': { underColors: [0, 3] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, sealLayers: 2, underColors: [1, 2, 4] } }
    }
  },

  // ===================== 第八章 · 黄金日晷（71–80）：★ 5 层至尊叠砖首秀 × 精密联锁 =====================
  {
    id: 71, title: '晨光日晷', subtitle: '轻松新章 · 黄金日晷',
    whisper: '第八章轻松启程！沐浴日晷晨光，右移浮桥畅享跨层连消！',
    kind: 'portalIsland', moves: 15, colorCount: 4, theme: 'sunDialGold', shift: 2
  },
  {
    id: 72, title: '五叠金阶', subtitle: '五层至尊叠砖首秀！',
    whisper: '数字「5」为五层至尊叠砖！先「↗ 纵前」再「桥右 ↘」层层击破！',
    kind: 'crossSlider', moves: 16, colorCount: 5, theme: 'sunDialGold', shift: 3,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, underColors: [0, 2, 4, 1] } }, // 5-layer debut!
      qBridge: { '1,2': { underColors: [3, 1, 0] } },
      pBridge: { '2,4': { underColors: [2, 4, 1] } },
      start: { '3,5': { portal: 'A' }, '2,5': { underColors: [1, 3, 0, 2] } } // 5-layer!
    }
  },
  {
    id: 73, title: '琥珀升塔', subtitle: 'L型峡谷 · 五层升降',
    whisper: '琥珀圣峡 L 型双机关！旋转圣塔配合升空石柱，凿穿五层叠石！',
    kind: 'lElevator', moves: 16, colorCount: 5, theme: 'amberCanyon', shift: 1, useRotator: true,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,1': { locked: true, underColors: [2, 0, 3, 4] } },
      rot: { '1,3': { crow: true, underColors: [1, 4, 2, 0] }, '2,4': { underColors: [3, 1] } },
      elev: { '3,2': { underColors: [0, 2, 4] }, '4,3': { portal: 'A' } },
      start: { '2,5': { locked: true, underColors: [3, 1, 0] }, '3,5': { crow: true, underColors: [2, 4] } }
    }
  },
  {
    id: 74, title: '日晷双轮', subtitle: '齿轮双塔 × 五层圣核',
    whisper: '顺旋日晷双轮同步碎双锁！五层金核需巧用特效与连锁瓦解。',
    kind: 'dualRotator', moves: 17, colorCount: 5, theme: 'sunDialGold', shift: 4,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, underColors: [1, 3, 0, 2] } },
      rotA: { '1,3': { crow: true, underColors: [4, 2, 1, 3] }, '2,3': { portal: 'B' } },
      rotB: { '0,5': { portal: 'B' }, '1,6': { crow: true, underColors: [0, 4, 2] } },
      start: { '2,8': { portal: 'A' }, '1,8': { locked: true, underColors: [3, 1, 4] } }
    }
  },
  {
    id: 75, title: '炽金试炼', subtitle: '第八章卡点 · 五层天平',
    whisper: '日晷卡点！点击「升柱 ▲」触发天平双连消，冲击五层日晷核心！',
    kind: 'seesawRotator', moves: 17, colorCount: 5, theme: 'sunDialGold', shift: 2,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '1,1': { locked: true, sealLayers: 2, underColors: [0, 3, 1, 4] } },
      rot: { '2,3': { crow: true, underColors: [2, 4, 0, 1] }, '2,2': { underColors: [3, 2, 0] }, '2,4': { underColors: [1, 4] } },
      elevA: { '0,3': { underColors: [2, 3, 1] } },
      elevB: { '5,4': { underColors: [0, 4, 2] } },
      start: { '4,6': { portal: 'A' }, '2,5': { locked: true, underColors: [1, 3, 0] }, '3,5': { crow: true, underColors: [2] } }
    }
  },
  {
    id: 76, title: '烈阳共鸣', subtitle: '双图腾核爆 · 狂削五层',
    whisper: '右移浮桥贴合双星辰图腾！互换引爆烈阳风暴，畅快削平五层塔！',
    kind: 'resonance', moves: 16, colorCount: 4, theme: 'amberCanyon', shift: 1, specA: 'totem', specB: 'totem',
    extraOv: {
      shrine: { '1,0': { underColors: [3, 1, 2, 0] }, '1,1': { underColors: [0, 2, 1, 3] } },
      start: { '1,4': { underColors: [2, 0, 3, 1] }, '2,3': { underColors: [1, 3, 0, 2] }, '2,4': { underColors: [0, 1, 2] } }
    }
  },
  {
    id: 77, title: '琥珀双环', subtitle: '双空洞回环 · 五层三门',
    whisper: '三星门贯穿双空琥珀环！右移联动双桥激发双边四连大揭层！',
    kind: 'hollowRing', moves: 17, colorCount: 5, theme: 'amberCanyon', shift: 0,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '4,1': { portal: 'C' }, '2,1': { locked: true, underColors: [4, 2, 0, 1] } },
      bridgeA: { '2,2': { underColors: [3, 1, 4] } },
      ring: { '2,3': { crow: true, underColors: [2, 0, 3, 1] }, '2,4': { sealLayers: 2, underColors: [4, 1, 2] }, '0,3': { portal: 'B' }, '4,4': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [0, 3, 2] } },
      start: { '4,7': { portal: 'A' }, '0,7': { portal: 'C' }, '2,6': { locked: true, underColors: [1, 4, 3] } }
    }
  },
  {
    id: 78, title: '日晷圣钟', subtitle: '第八章卡点2 · 五层双塔',
    whisper: '黄金圣钟试炼！顺旋双塔惊双鸦破双锁，借侧柱与三星门破局！',
    kind: 'bossSanctuary', moves: 18, colorCount: 5, theme: 'sunDialGold', shift: 1,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { sealLayers: 2, underColors: [1, 4, 2, 0] }, '1,1': { locked: true, underColors: [3, 0, 1] } },
      rotA: { '1,3': { crow: true, underColors: [2, 3, 0, 4] }, '2,2': { portal: 'B' }, '0,4': { portal: 'C' } },
      rotB: { '1,6': { crow: true, underColors: [0, 1, 4, 2] }, '0,7': { portal: 'B' }, '2,5': { portal: 'C' } },
      elev: { '3,4': { underColors: [4, 2, 1] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, underColors: [3, 2, 0, 1] } }
    }
  },
  {
    id: 79, title: '赤金迷廊', subtitle: '倒悬双空环 · 五层重封',
    whisper: '琥珀倒悬双环！在逆流重力下联动双桥，击溃五层重封圣石！',
    kind: 'hollowRing', moves: 18, colorCount: 5, theme: 'amberCanyon', gravityDir: -1, shift: 3,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,0': { sealLayers: 2, underColors: [3, 1, 4, 0] }, '2,1': { locked: true, underColors: [2, 0, 3] } },
      bridgeA: { '2,2': { underColors: [4, 2, 1] } },
      ring: { '2,3': { crow: true, underColors: [0, 3, 2, 4] }, '2,4': { sealLayers: 2, underColors: [1, 4, 0] }, '0,4': { portal: 'B' }, '4,3': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [2, 3, 1] } },
      start: { '4,7': { portal: 'A' }, '2,6': { locked: true, sealLayers: 2, underColors: [0, 4, 2] } }
    }
  },
  {
    id: 80, title: '黄金日晷殿', subtitle: '第八章终幕 · 五层金殿',
    whisper: '第八章终幕！驾驭日晷双塔与五层至尊金塔，铸就太阳圣路！',
    kind: 'bossSanctuary', moves: 18, colorCount: 5, theme: 'sunDialGold', gravityDir: 1, shift: 2,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { sealLayers: 2, underColors: [4, 2, 0, 3] }, '1,1': { locked: true, sealLayers: 2, underColors: [1, 3, 4] } },
      rotA: { '1,3': { crow: true, underColors: [3, 0, 2, 1] }, '2,2': { portal: 'B' }, '0,4': { portal: 'C' } },
      rotB: { '1,6': { crow: true, underColors: [2, 4, 1, 0] }, '0,7': { portal: 'B' }, '2,5': { portal: 'C' } },
      elev: { '3,4': { underColors: [0, 3, 2, 4] }, '3,5': { underColors: [1, 2] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, sealLayers: 2, underColors: [4, 0, 3] } }
    }
  },

  // ===================== 第九章 · 极夜星辰（81–90）：倒悬五层叠塔 × 极夜重封 × 三星门 =====================
  {
    id: 81, title: '极光初夜', subtitle: '轻松新章 · 极夜星辰',
    whisper: '第九章轻松启程！极夜绿光下右移浮桥，在倒悬星尘中轻松连消！',
    kind: 'portalIsland', moves: 15, colorCount: 4, theme: 'polarAurora', gravityDir: -1, shift: 0
  },
  {
    id: 82, title: '冰晶纵横', subtitle: '极夜倒悬 · 五层纵横桥',
    whisper: '极夜倒悬配五层冰晶！先「↗ 纵前」再「桥右 ↘」借三星门破局！',
    kind: 'crossSlider', moves: 16, colorCount: 5, theme: 'polarAurora', gravityDir: -1, shift: 4,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '3,0': { portal: 'B' }, '1,1': { locked: true, sealLayers: 2, underColors: [1, 4, 2, 0] } },
      left: { '0,2': { portal: 'C' }, '0,3': { crow: true, underColors: [3, 1] } },
      qBridge: { '1,2': { underColors: [2, 0, 4] } },
      pBridge: { '2,4': { sealLayers: 2, underColors: [3, 1, 2] } },
      start: { '3,5': { portal: 'A' }, '0,6': { portal: 'B' }, '3,6': { portal: 'C' }, '2,5': { underColors: [0, 4, 3, 1] } }
    }
  },
  {
    id: 83, title: '霜柱折廊', subtitle: '倒悬 L 殿 · 五层冰柱',
    whisper: '冰晶折廊！倒悬重力下旋转圣塔并升起冰柱，直击五层星碑！',
    kind: 'lElevator', moves: 17, colorCount: 5, theme: 'frostCrystal', gravityDir: -1, shift: 2, useRotator: true,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,1': { portal: 'B' }, '1,1': { locked: true, sealLayers: 2, underColors: [3, 0, 4, 1] } },
      rot: { '1,3': { crow: true, underColors: [2, 1, 3, 0] }, '2,4': { underColors: [4, 2, 1] } },
      elev: { '3,2': { underColors: [0, 3, 2] }, '4,3': { portal: 'A' } },
      start: { '5,5': { portal: 'B' }, '2,5': { locked: true, underColors: [1, 4, 0] }, '3,5': { crow: true, underColors: [3, 2] } }
    }
  },
  {
    id: 84, title: '极夜双轮', subtitle: '倒悬齿轮双塔 · 五层核',
    whisper: '顺旋极夜双轮同步惊双鸦碎双锁！借倒悬重力连削五层双核！',
    kind: 'dualRotator', moves: 17, colorCount: 5, theme: 'polarAurora', gravityDir: -1, shift: 1,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,1': { portal: 'B' }, '1,1': { locked: true, sealLayers: 2, underColors: [2, 4, 1, 0] } },
      rotA: { '1,3': { crow: true, underColors: [0, 3, 2, 4] }, '0,4': { portal: 'C' } },
      rotB: { '2,5': { portal: 'C' }, '0,7': { portal: 'B' }, '1,6': { crow: true, underColors: [1, 0, 3, 2] } },
      start: { '2,9': { portal: 'A' }, '1,8': { locked: true, sealLayers: 2, underColors: [4, 2, 1] } }
    }
  },
  {
    id: 85, title: '冰穹试炼', subtitle: '第九章卡点 · 倒悬天平',
    whisper: '极夜卡点！先「升柱 ▲」触发倒悬天平双消，层层瓦解五层冰核！',
    kind: 'seesawRotator', moves: 17, colorCount: 5, theme: 'frostCrystal', gravityDir: -1, shift: 3,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '3,0': { portal: 'B' }, '1,1': { locked: true, sealLayers: 2, underColors: [4, 1, 3, 0] } },
      rot: { '2,3': { crow: true, sealLayers: 2, underColors: [0, 2, 4, 1] }, '2,2': { underColors: [3, 1, 2] }, '3,4': { portal: 'C' } },
      elevA: { '0,3': { underColors: [1, 4, 0] } },
      elevB: { '5,4': { portal: 'C', underColors: [2, 3, 1] } },
      start: { '4,6': { portal: 'A' }, '1,6': { portal: 'B' }, '2,5': { locked: true, underColors: [0, 4, 2] }, '3,5': { crow: true, underColors: [3, 1] } }
    }
  },
  {
    id: 86, title: '极星共鸣', subtitle: '双图腾核爆 · 冰晶爽关',
    whisper: '右移浮桥让双星辰图腾贴合！互换引爆极光核爆，横扫五层冰殿！',
    kind: 'resonance', moves: 16, colorCount: 4, theme: 'polarAurora', gravityDir: -1, shift: 3, specA: 'totem', specB: 'totem',
    extraOv: {
      shrine: { '1,0': { underColors: [1, 3, 0, 2] }, '1,1': { underColors: [2, 0, 3, 1] } },
      start: { '1,4': { underColors: [0, 2, 1, 3] }, '2,3': { underColors: [3, 1, 2, 0] }, '2,4': { underColors: [1, 2, 0] } }
    }
  },
  {
    id: 87, title: '霜星双环', subtitle: '倒悬双空环 · 五层三星门',
    whisper: '三星门织就极夜回环！右移联动双桥开启倒悬双重五层揭层！',
    kind: 'hollowRing', moves: 18, colorCount: 5, theme: 'frostCrystal', gravityDir: -1, shift: 1,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '4,1': { portal: 'C' }, '2,1': { locked: true, sealLayers: 2, underColors: [2, 0, 4, 3] } },
      bridgeA: { '2,2': { underColors: [1, 3, 0] } },
      ring: { '2,3': { crow: true, underColors: [4, 2, 1, 0] }, '2,4': { sealLayers: 2, underColors: [3, 0, 2, 4] }, '0,3': { portal: 'B' }, '4,4': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [1, 4, 2] } },
      start: { '4,7': { portal: 'A' }, '0,7': { portal: 'C' }, '2,6': { locked: true, sealLayers: 2, underColors: [0, 3, 1] } }
    }
  },
  {
    id: 88, title: '极夜星穹', subtitle: '第九章卡点2 · 五层双塔柱',
    whisper: '极夜决战！在倒悬重力下顺旋双塔、升起侧柱，冲破五层重封！',
    kind: 'bossSanctuary', moves: 18, colorCount: 5, theme: 'polarAurora', gravityDir: -1, shift: 4,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { sealLayers: 2, underColors: [0, 3, 1, 4] }, '1,1': { locked: true, sealLayers: 2, underColors: [2, 4, 0] } },
      rotA: { '1,3': { crow: true, underColors: [1, 2, 4, 3] }, '2,2': { portal: 'B' }, '0,4': { portal: 'C' } },
      rotB: { '1,6': { crow: true, underColors: [3, 0, 2, 1] }, '0,7': { portal: 'B' }, '2,5': { portal: 'C' } },
      elev: { '3,4': { underColors: [4, 1, 3, 0] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, sealLayers: 2, underColors: [2, 3, 1, 4] } }
    }
  },
  {
    id: 89, title: '永夜星环', subtitle: '倒悬双环 · 五层重封群',
    whisper: '穿越极夜最后一重迷宫！借倒悬重力与三星门点亮圣路！',
    kind: 'hollowRing', moves: 18, colorCount: 5, theme: 'frostCrystal', gravityDir: -1, shift: 2,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '4,0': { portal: 'C' }, '2,0': { sealLayers: 2, underColors: [1, 4, 0, 2] }, '2,1': { locked: true, sealLayers: 2, underColors: [3, 1, 4] } },
      bridgeA: { '2,2': { underColors: [0, 2, 3, 1] } },
      ring: { '2,3': { crow: true, underColors: [2, 4, 1, 3] }, '2,4': { sealLayers: 2, underColors: [0, 3, 4, 2] }, '0,4': { portal: 'B' }, '4,3': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [4, 1, 0] } },
      start: { '4,7': { portal: 'A' }, '0,7': { portal: 'C' }, '2,6': { locked: true, sealLayers: 2, underColors: [2, 0, 3] } }
    }
  },
  {
    id: 90, title: '极夜星辰殿', subtitle: '第九章终幕 · 极夜圣殿',
    whisper: '第九章终幕！顺旋极夜双塔、联动侧柱与三星门，点亮北极星碑！',
    kind: 'bossSanctuary', moves: 19, colorCount: 5, theme: 'polarAurora', gravityDir: -1, shift: 1,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { sealLayers: 2, underColors: [3, 1, 4, 2] }, '1,1': { locked: true, sealLayers: 2, underColors: [0, 2, 3, 1] } },
      rotA: { '1,3': { crow: true, underColors: [4, 0, 2, 3] }, '2,2': { portal: 'B' }, '0,4': { portal: 'C' } },
      rotB: { '1,6': { crow: true, underColors: [1, 3, 0, 4] }, '0,7': { portal: 'B' }, '2,5': { portal: 'C' } },
      elev: { '3,4': { underColors: [2, 4, 1, 0] }, '3,5': { underColors: [3, 0, 2] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, sealLayers: 2, underColors: [1, 4, 0, 3] } }
    }
  },

  // ===================== 第十章 · 苍穹神殿（91–100）：百幕巅峰终章！ =====================
  {
    id: 91, title: '天穹序曲', subtitle: '终章轻松启程 · 圣白金穹',
    whisper: '最终第十章轻松启程！右移天穹浮桥，开启通往百幕巅峰的序曲！',
    kind: 'portalIsland', moves: 15, colorCount: 4, theme: 'heavenlyGold', shift: 1
  },
  {
    id: 92, title: '云巅纵横', subtitle: '天穹双桥 · 五层三星门',
    whisper: '纵横云巅双桥配三星门！先「↗ 纵前」再「桥右 ↘」开启双连消！',
    kind: 'crossSlider', moves: 17, colorCount: 5, theme: 'heavenlyGold', shift: 0,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '3,0': { portal: 'B' }, '1,1': { locked: true, sealLayers: 2, underColors: [2, 4, 0, 1] } },
      left: { '0,2': { portal: 'C' }, '0,3': { crow: true, underColors: [1, 3, 2] } },
      qBridge: { '1,2': { underColors: [4, 0, 3] } },
      pBridge: { '2,4': { sealLayers: 2, underColors: [1, 2, 4] } },
      start: { '3,5': { portal: 'A' }, '0,6': { portal: 'B' }, '3,6': { portal: 'C' }, '2,5': { underColors: [3, 0, 1, 4] } }
    }
  },
  {
    id: 93, title: '金冠折廊', subtitle: 'L型天殿 · 倒悬五层柱',
    whisper: '宇宙金冠 L 型圣殿！倒悬重力下旋转圣塔并升起天穹石柱！',
    kind: 'lElevator', moves: 17, colorCount: 5, theme: 'cosmicCrown', gravityDir: -1, shift: 3, useRotator: true,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,1': { portal: 'B' }, '1,1': { locked: true, sealLayers: 2, underColors: [4, 2, 1, 0] } },
      rot: { '1,3': { crow: true, underColors: [0, 3, 4, 2] }, '2,4': { underColors: [1, 0, 3] } },
      elev: { '3,2': { underColors: [2, 4, 1] }, '4,3': { portal: 'A' } },
      start: { '5,5': { portal: 'B' }, '2,5': { locked: true, sealLayers: 2, underColors: [3, 1, 2] }, '3,5': { crow: true, underColors: [0, 4] } }
    }
  },
  {
    id: 94, title: '苍穹双轮', subtitle: '倒悬双转塔 × 三星门',
    whisper: '顺旋苍穹双轮惊双鸦破双锁！在逆流光尘中攻克五层核心！',
    kind: 'dualRotator', moves: 17, colorCount: 5, theme: 'heavenlyGold', gravityDir: -1, shift: 2,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '2,1': { portal: 'B' }, '1,1': { locked: true, sealLayers: 2, underColors: [0, 3, 2, 4] } },
      rotA: { '1,3': { crow: true, underColors: [1, 4, 0, 3] }, '0,4': { portal: 'C' } },
      rotB: { '2,5': { portal: 'C' }, '0,7': { portal: 'B' }, '1,6': { crow: true, underColors: [2, 1, 3, 0] } },
      start: { '2,9': { portal: 'A' }, '1,8': { locked: true, sealLayers: 2, underColors: [4, 0, 2, 1] } }
    }
  },
  {
    id: 95, title: '神殿试炼', subtitle: '终章卡点1 · 苍穹天平',
    whisper: '苍穹试炼！升起天平双柱触发双消，向中央五层重封圣核进发！',
    kind: 'seesawRotator', moves: 17, colorCount: 5, theme: 'cosmicCrown', gravityDir: 1, shift: 1,
    extraOv: {
      shrine: { '0,1': { portal: 'A' }, '3,0': { portal: 'B' }, '1,1': { locked: true, sealLayers: 2, underColors: [3, 0, 4, 2] } },
      rot: { '2,3': { crow: true, sealLayers: 2, underColors: [1, 2, 0, 4] }, '2,2': { underColors: [4, 3, 1] }, '3,4': { portal: 'C' } },
      elevA: { '0,3': { underColors: [2, 0, 3] } },
      elevB: { '5,4': { portal: 'C', underColors: [1, 4, 2] } },
      start: { '4,6': { portal: 'A' }, '1,6': { portal: 'B' }, '2,5': { locked: true, sealLayers: 2, underColors: [3, 1, 0] }, '3,5': { crow: true, underColors: [4, 2] } }
    }
  },
  {
    id: 96, title: '诸天共鸣', subtitle: '百幕前狂欢 · 双图腾核爆',
    whisper: '右移浮桥贴合双星辰图腾！互换引爆诸天圣光，狂扫五层神殿！',
    kind: 'resonance', moves: 16, colorCount: 4, theme: 'heavenlyGold', gravityDir: 1, shift: 2, specA: 'totem', specB: 'totem',
    extraOv: {
      shrine: { '1,0': { underColors: [0, 3, 1, 2] }, '1,1': { underColors: [2, 1, 3, 0] } },
      start: { '1,4': { underColors: [3, 0, 2, 1] }, '2,3': { underColors: [1, 2, 0, 3] }, '2,4': { underColors: [2, 3, 1] } }
    }
  },
  {
    id: 97, title: '星冠双环', subtitle: '倒悬双环 · 五层三星门',
    whisper: '三星门连结倒悬星冠双环！右移联动双桥引发向上倒流大揭层！',
    kind: 'hollowRing', moves: 18, colorCount: 5, theme: 'cosmicCrown', gravityDir: -1, shift: 4,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '4,1': { portal: 'C' }, '2,1': { locked: true, sealLayers: 2, underColors: [4, 1, 3, 0] } },
      bridgeA: { '2,2': { underColors: [2, 0, 4, 1] } },
      ring: { '2,3': { crow: true, underColors: [3, 2, 0, 4] }, '2,4': { sealLayers: 2, underColors: [1, 3, 2, 0] }, '0,3': { portal: 'B' }, '4,4': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [4, 2, 1] } },
      start: { '4,7': { portal: 'A' }, '0,7': { portal: 'C' }, '2,6': { locked: true, sealLayers: 2, underColors: [3, 0, 4] } }
    }
  },
  {
    id: 98, title: '天穹圣钟', subtitle: '终章卡点2 · 五层双塔柱',
    whisper: '距离第 100 幕仅两步！在倒悬重力下联动双塔、侧柱与三星门！',
    kind: 'bossSanctuary', moves: 18, colorCount: 5, theme: 'heavenlyGold', gravityDir: -1, shift: 0,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { sealLayers: 2, underColors: [2, 0, 4, 1] }, '1,1': { locked: true, sealLayers: 2, underColors: [3, 1, 2, 0] } },
      rotA: { '1,3': { crow: true, underColors: [4, 3, 0, 2] }, '2,2': { portal: 'B' }, '0,4': { portal: 'C' } },
      rotB: { '1,6': { crow: true, underColors: [0, 2, 1, 4] }, '0,7': { portal: 'B' }, '2,5': { portal: 'C' } },
      elev: { '3,4': { underColors: [1, 4, 3, 2] }, '3,5': { underColors: [0, 2, 1] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, sealLayers: 2, underColors: [4, 1, 0, 3] } }
    }
  },
  {
    id: 99, title: '九九归真', subtitle: '百幕前夜 · 终极双空环',
    whisper: '第九十九幕归真之试！穿透五层重封圣环，叩响百碑天穹大门！',
    kind: 'hollowRing', moves: 19, colorCount: 5, theme: 'cosmicCrown', gravityDir: -1, shift: 3,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '4,0': { portal: 'C' }, '2,0': { sealLayers: 2, underColors: [0, 4, 2, 1] }, '2,1': { locked: true, sealLayers: 2, underColors: [3, 0, 1, 4] } },
      bridgeA: { '2,2': { underColors: [2, 3, 4, 0] } },
      ring: { '2,3': { crow: true, sealLayers: 2, underColors: [1, 2, 3, 4] }, '2,4': { sealLayers: 2, underColors: [4, 0, 1, 2] }, '0,4': { portal: 'B' }, '4,3': { portal: 'B' } },
      bridgeB: { '2,5': { underColors: [3, 1, 2, 0] } },
      start: { '4,7': { portal: 'A' }, '0,7': { portal: 'C' }, '2,6': { locked: true, sealLayers: 2, underColors: [4, 2, 0, 3] } }
    }
  },
  {
    id: 100, title: '百碑天穹', subtitle: '第100幕终极大殿 · 传奇终章',
    whisper: '第 100 幕传奇圣殿！全机制大交响，引领寻光者登临百碑之巅！',
    kind: 'bossSanctuary', moves: 20, colorCount: 5, theme: 'cosmicCrown', gravityDir: -1, shift: 2,
    extraOv: {
      shrine: { '0,0': { portal: 'A' }, '1,0': { sealLayers: 2, underColors: [4, 2, 0, 1] }, '1,1': { locked: true, sealLayers: 2, underColors: [3, 1, 4, 2] } },
      rotA: { '1,3': { crow: true, sealLayers: 2, underColors: [2, 4, 1, 0] }, '2,2': { portal: 'B' }, '0,4': { portal: 'C' }, '1,2': { underColors: [3, 0, 2] } },
      rotB: { '1,6': { crow: true, sealLayers: 2, underColors: [0, 3, 2, 4] }, '0,7': { portal: 'B' }, '2,5': { portal: 'C' }, '2,6': { underColors: [1, 4, 3] } },
      elev: { '3,4': { underColors: [4, 1, 0, 3] }, '3,5': { underColors: [2, 3, 1] }, '4,5': { portal: 'A' } },
      start: { '1,8': { locked: true, sealLayers: 2, underColors: [0, 4, 3, 1] } }
    }
  }
];

const BUILDERS = {
  portalIsland: makePortalIslandStage,
  crossSlider: makeCrossSliderStage,
  lElevator: makeLElevatorStage,
  dualPortalRotator: makeDualPortalRotatorStage,
  resonance: makeResonanceStage,
  dualRotator: makeDualRotatorStage,
  seesawRotator: makeSeesawRotatorStage,
  hollowRing: makeHollowRingStage,
  bossSanctuary: makeBossSanctuaryStage
};

export const CHAPTERS_6_TO_10 = CHAPTER_SPECS.map((sp) => {
  const fn = BUILDERS[sp.kind];
  return fn({
    ...sp,
    roman: String(sp.id),
    theme: CH6_10_THEMES[sp.theme]
  });
});
