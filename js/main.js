// Unified Web Controller for 《错位碑廊》 (Illusion Match)
// Runs 100% synced 10-Chapter 100-Stage Campaign on BOTH WebGL 3D & HTML5 Canvas 2D Engines!

import { platform } from './web_platform.js';
import { LEVELS, TILE_TYPES } from './levels.js';
import { GameEngine } from './engine.js';
import { IsometricRenderer2D } from './renderer2d.js';
import { WebGLMonumentRenderer } from './renderer_webgl.js';
import { sound } from './audio.js';

const STORAGE_KEY = 'illusion_match_web_save_v2';

const CHAPTERS = [
  { id: 0, short: '一', title: '第一章 · 初入碑廊', range: [0, 10] },
  { id: 1, short: '二', title: '第二章 · 镜穹云殿', range: [10, 20] },
  { id: 2, short: '三', title: '第三章 · 倒悬星海', range: [20, 30] },
  { id: 3, short: '四', title: '第四章 · 镜像沙海', range: [30, 40] },
  { id: 4, short: '五', title: '第五章 · 永恒圣穹', range: [40, 50] },
  { id: 5, short: '六', title: '第六章 · 绯樱浮庭', range: [50, 60] },
  { id: 6, short: '七', title: '第七章 · 深渊琉璃', range: [60, 70] },
  { id: 7, short: '八', title: '第八章 · 黄金日晷', range: [70, 80] },
  { id: 8, short: '九', title: '第九章 · 极夜星辰', range: [80, 90] },
  { id: 9, short: '十', title: '第十章 · 苍穹神殿', range: [90, 100] }
];

// --- DOM References ---
const appEl = document.getElementById('app');
const canvasWebGL = document.getElementById('game-canvas-webgl');
const canvas2D = document.getElementById('game-canvas-2d');
const canvasOverlay = document.getElementById('game-canvas-overlay');

const elLevelBadge = document.getElementById('level-badge');
const elLevelTitle = document.getElementById('level-title');
const elLevelSubtitle = document.getElementById('level-subtitle');
const elMovesValue = document.getElementById('moves-value');
const elPillMoves = document.getElementById('pill-moves');
const elPathLabel = document.getElementById('path-label');
const elPathValue = document.getElementById('path-value');
const elPillPath = document.getElementById('pill-path');
const elScoreValue = document.getElementById('score-value');
const elWhisperText = document.getElementById('whisper-text');
const elMechControls = document.getElementById('mech-controls');

const btnModeWebGL = document.getElementById('btn-mode-webgl');
const btnModeHTML = document.getElementById('btn-mode-html');
const btnLevels = document.getElementById('btn-levels');
const btnPostcard = document.getElementById('btn-postcard');
const btnSound = document.getElementById('btn-sound');
const btnHelp = document.getElementById('btn-help');

const btnCamCCW = document.getElementById('btn-cam-ccw');
const btnCamCW = document.getElementById('btn-cam-cw');
const btnCamReset = document.getElementById('btn-cam-reset');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');

const toolHammer = document.getElementById('tool-hammer');
const toolHand = document.getElementById('tool-hand');
const toolShuffle = document.getElementById('tool-shuffle');
const toolHint = document.getElementById('tool-hint');
const toolRestart = document.getElementById('tool-restart');
const badgeHammer = document.getElementById('badge-hammer');
const badgeHand = document.getElementById('badge-hand');
const badgeShuffle = document.getElementById('badge-shuffle');

const levelsModal = document.getElementById('levels-modal');
const chapterHeading = document.getElementById('chapter-heading');
const levelsProgress = document.getElementById('levels-progress');
const chapterTabs = document.getElementById('chapter-tabs');
const stageGrid = document.getElementById('stage-grid');
const btnCloseLevels = document.getElementById('btn-close-levels');

const resultModal = document.getElementById('result-modal');
const modalEmblem = document.getElementById('modal-emblem');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-desc');
const modalMetrics = document.getElementById('modal-metrics');
const modalButtons = document.getElementById('modal-buttons');

const helpModal = document.getElementById('help-modal');
const btnCloseHelp = document.getElementById('btn-close-help');

const rechargeToast = document.getElementById('recharge-toast');
const rechargeText = document.getElementById('recharge-text');
const rechargeFill = document.getElementById('recharge-fill');

// --- Save Persistence ---
function loadSave() {
  const def = {
    currentLevelIndex: 0,
    clearedIds: [],
    failStreaks: {},
    inventory: { hammer: 3, hand: 3, shuffle: 3 }
  };
  const saved = platform.getStorage(STORAGE_KEY, null);
  if (!saved || typeof saved !== 'object') return def;
  return {
    currentLevelIndex: Math.min(LEVELS.length - 1, Math.max(0, saved.currentLevelIndex || 0)),
    clearedIds: Array.isArray(saved.clearedIds) ? saved.clearedIds : [],
    failStreaks: saved.failStreaks && typeof saved.failStreaks === 'object' ? saved.failStreaks : {},
    inventory: {
      hammer: saved.inventory?.hammer ?? 3,
      hand: saved.inventory?.hand ?? 3,
      shuffle: saved.inventory?.shuffle ?? 3
    }
  };
}

const saveData = loadSave();
let currentLevelIndex = saveData.currentLevelIndex;
let engine = new GameEngine(LEVELS[currentLevelIndex]);

const state = {
  phase: 'idle', // 'idle' | 'busy' | 'walking' | 'victory' | 'gameover'
  rendererMode: 'webgl',
  muted: false,
  selectedCell: null,
  activeTool: null, // null | 'hammer' | 'hand' | 'guide'
  handFirstCell: null,
  hint: null,
  whisper: '',
  movesPulse: 0,
  travelerGreet: 0,
  idleSeconds: 0,
  drawerChapter: Math.floor(currentLevelIndex / 10),
  clearedLevels: new Set(saveData.clearedIds),
  inventory: { ...saveData.inventory },
  pointerDown: null,
  particles: [],
  beams: [],
  arcs: [],
  waves: [],
  popups: [],
  screenFlash: 0,
  cameraShake: 0,
  cameraSteps: 0,
  cameraBusy: false,
  shrinePulse: null,
  travelerWalk: { active: false, curP: 0, curQ: 0, hopLift: 0 }
};

function persistSave() {
  platform.setStorage(STORAGE_KEY, {
    currentLevelIndex,
    clearedIds: Array.from(state.clearedLevels),
    failStreaks: saveData.failStreaks,
    inventory: state.inventory
  });
}

// --- Dual Renderer Management (WebGL 3D <-> HTML5 Canvas 2D Live Hot-Swap) ---

let renderer = null;
let webglSupported = true;
let activeInputCanvas = canvasWebGL;

function determineInitialMode() {
  const params = new URLSearchParams(window.location.search);
  const qMode = (params.get('mode') || params.get('renderer') || '').toLowerCase();
  if (qMode === 'html' || qMode === 'html5' || qMode === '2d' || qMode === 'html2d') return 'html2d';
  if (qMode === 'webgl' || qMode === '3d') return 'webgl';
  return document.documentElement.dataset.defaultRenderer === 'html2d' ? 'html2d' : 'webgl';
}

function initRenderer(targetMode) {
  platform.refreshMetrics(appEl);

  const prevAngle = renderer ? renderer.cameraAngle : 0;
  const prevPitch = renderer ? renderer.cameraPitch : 0;
  const prevZoom = renderer ? renderer.cameraZoom : 1.0;

  if (renderer && renderer.dispose) {
    renderer.dispose();
  }

  let actualMode = targetMode;
  if (targetMode === 'webgl') {
    try {
      renderer = new WebGLMonumentRenderer(canvasWebGL, canvasOverlay);
      canvasWebGL.classList.remove('hidden');
      canvasOverlay.classList.remove('hidden');
      canvas2D.classList.add('hidden');
      activeInputCanvas = canvasWebGL;
      actualMode = 'webgl';
    } catch (err) {
      console.warn('WebGL unavailable, falling back to HTML5 Canvas 2D:', err);
      webglSupported = false;
      actualMode = 'html2d';
    }
  }

  if (actualMode === 'html2d') {
    renderer = new IsometricRenderer2D(canvas2D);
    canvas2D.classList.remove('hidden');
    canvasWebGL.classList.add('hidden');
    canvasOverlay.classList.add('hidden');
    activeInputCanvas = canvas2D;
  }

  state.rendererMode = actualMode;
  renderer.cameraAngle = prevAngle;
  renderer.cameraPitch = actualMode === 'webgl' ? prevPitch : 0;
  renderer.cameraZoom = prevZoom;
  renderer.computeCamera(engine);

  btnModeWebGL.classList.toggle('active', actualMode === 'webgl');
  btnModeHTML.classList.toggle('active', actualMode === 'html2d');
  if (!webglSupported) {
    btnModeWebGL.title = '当前设备不支持 WebGL，已自动回退至 HTML5 2D';
  }
  updateCameraResetUI();
}

// --- Timing & Easing Helpers ---
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}
function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

function animate(duration, onUpdate) {
  return new Promise((resolve) => {
    const start = nowMs();
    function step() {
      const t = Math.max(0, Math.min(1, (nowMs() - start) / duration));
      onUpdate(t);
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    }
    requestAnimationFrame(step);
  });
}

platform.onLifecycle({
  onHide: () => sound.suspend(),
  onShow: () => sound.resume()
});

// --- HUD Synchronization ---

function setWhisper(text) {
  state.whisper = text || '';
  elWhisperText.textContent = state.whisper;
}

function updateCameraResetUI() {
  if (!renderer) return;
  const deg = Math.round(((((renderer.cameraAngle * 180) / Math.PI) % 360) + 360) % 360);
  const pitchDeg = Math.round((renderer.cameraPitch * 180) / Math.PI);
  const isCanonical = renderer.isCanonicalView() && Math.abs(renderer.cameraZoom - 1.0) < 0.04;
  if (isCanonical) {
    btnCamReset.classList.add('hidden');
  } else {
    btnCamReset.classList.remove('hidden');
    const pitchStr = Math.abs(pitchDeg) >= 2 ? ` · 俯仰 ${pitchDeg > 0 ? '+' : ''}${pitchDeg}°` : '';
    btnCamReset.textContent = `视角 ${deg}°${pitchStr} · 回正`;
  }
}

function updateHUD() {
  const lvl = engine.config;
  elLevelBadge.textContent = lvl.roman;
  elLevelTitle.textContent = `${lvl.id}. ${lvl.title}`;
  elLevelSubtitle.textContent = lvl.subtitle;

  elMovesValue.textContent = `${engine.movesLeft}`;
  elPillMoves.classList.toggle('low-moves', engine.movesLeft <= 3 && engine.movesLeft >= 0);

  const prog = engine.getPathProgress();
  elPathLabel.textContent = engine.gravityDir < 0 ? '倒悬↑' : '圣路';
  elPathValue.textContent = `${prog.lit} / ${prog.total}`;
  elPillPath.classList.toggle('gold-glow', prog.allSpineLit || engine.gravityDir < 0);

  elScoreValue.textContent = `${engine.score}`;

  // Power-up badges & active highlight
  const setBadge = (el, n) => {
    el.textContent = n > 0 ? `${n}` : '+';
    el.classList.toggle('empty', n <= 0);
  };
  setBadge(badgeHammer, state.inventory.hammer);
  setBadge(badgeHand, state.inventory.hand);
  setBadge(badgeShuffle, state.inventory.shuffle);

  toolHammer.classList.toggle('active', state.activeTool === 'hammer');
  toolHand.classList.toggle('active', state.activeTool === 'hand');

  updateMechanismButtonsState();
  updateCameraResetUI();
}

function buildMechanismControls() {
  elMechControls.innerHTML = '';
  const mechs = engine.platforms.filter(
    (p) => (p.type === 'slider' || p.type === 'elevator' || p.type === 'rotator') && p.primaryControl !== false
  );
  for (const plat of mechs) {
    const group = document.createElement('div');
    group.className = 'mech-group';

    const label = document.createElement('span');
    label.className = 'mech-label';
    label.innerHTML = `<span class="mech-dot"></span>${plat.label}`;
    group.appendChild(label);

    const defs = plat.type === 'slider'
      ? (plat.axis === 'q'
        ? [{ dir: -1, text: '↗ 前移' }, { dir: 1, text: '后移 ↙' }]
        : [{ dir: -1, text: '↖ 左移' }, { dir: 1, text: '右移 ↘' }])
      : plat.type === 'elevator'
        ? [{ dir: -1, text: '▼ 下降' }, { dir: 1, text: '上升 ▲' }]
        : [{ dir: -1, text: '↺ 逆旋' }, { dir: 1, text: '顺旋 ↻' }];

    for (const d of defs) {
      const btn = document.createElement('button');
      btn.className = 'mech-btn';
      btn.dataset.platId = plat.id;
      btn.dataset.mechType = plat.type;
      btn.dataset.dir = String(d.dir);
      btn.textContent = d.text;
      btn.addEventListener('click', () => {
        sound.ensureContext();
        if (plat.type === 'rotator') handleRotate(plat.id, d.dir);
        else handleSlide(plat.id, d.dir);
      });
      group.appendChild(btn);
    }
    elMechControls.appendChild(group);
  }
  updateMechanismButtonsState();
}

function updateMechanismButtonsState() {
  const buttons = elMechControls.querySelectorAll('.mech-btn');
  for (const btn of buttons) {
    const platId = btn.dataset.platId;
    const type = btn.dataset.mechType;
    const dir = Number(btn.dataset.dir);
    const disabled = state.phase !== 'idle' || (type !== 'rotator' && !engine.canSlide(platId, dir));
    btn.disabled = disabled;

    const isHinted =
      state.hint &&
      (((state.hint.type === 'slide' || state.hint.type === 'elevate') && state.hint.platformId === platId && state.hint.delta === dir) ||
       (state.hint.type === 'rotate' && state.hint.platformId === platId && state.hint.dir === dir));
    btn.classList.toggle('hinted', !!isHinted);
  }
}

// --- 10-Chapter, 100-Stage Drawer ---

function renderLevelsDrawer() {
  const chap = Math.max(0, Math.min(CHAPTERS.length - 1, state.drawerChapter));
  const curChap = CHAPTERS[chap];
  chapterHeading.textContent = curChap.title;
  levelsProgress.textContent = `已通 ${state.clearedLevels.size} / ${LEVELS.length}`;

  chapterTabs.innerHTML = '';
  CHAPTERS.forEach((ch, ci) => {
    const b = document.createElement('button');
    b.className = 'chapter-tab' + (ci === chap ? ' active' : '');
    b.textContent = `第${ch.short}章`;
    b.addEventListener('click', () => {
      sound.playSelect();
      state.drawerChapter = ci;
      renderLevelsDrawer();
    });
    chapterTabs.appendChild(b);
  });

  stageGrid.innerHTML = '';
  const [startIdx, endIdx] = curChap.range;
  LEVELS.slice(startIdx, endIdx).forEach((lvl, localIdx) => {
    const idx = startIdx + localIdx;
    const isCur = lvl.id === engine.config.id;
    const isCleared = state.clearedLevels.has(lvl.id);

    const card = document.createElement('button');
    card.className = 'stage-card' + (isCur ? ' current' : isCleared ? ' cleared' : '');
    card.innerHTML = `
      <div class="stage-name">${lvl.id}. ${lvl.title}</div>
      <div class="stage-sub">${lvl.subtitle}</div>
      ${isCleared ? '<span class="stage-check">✓</span>' : ''}
    `;
    card.addEventListener('click', () => {
      sound.playSelect();
      levelsModal.classList.add('hidden');
      loadLevel(idx);
    });
    stageGrid.appendChild(card);
  });
}

function openLevelsDrawer() {
  state.drawerChapter = Math.floor(currentLevelIndex / 10);
  renderLevelsDrawer();
  levelsModal.classList.remove('hidden');
}

// --- Result Modal (Victory / Out-of-Moves) ---

function showVictoryModal() {
  const hasNext = engine.config.id < LEVELS.length;
  modalEmblem.textContent = '✦';
  modalTitle.textContent = `${engine.config.roman} · ${engine.config.title} 通关`;
  modalDesc.textContent = hasNext
    ? '寻光者已跨越视错觉之桥，抵达星碑祭坛。'
    : `恭喜通关全部 ${LEVELS.length} 幕奇观！已解锁终极碑廊纪念明信片！`;

  modalMetrics.innerHTML = `
    <div class="metric-box"><div class="metric-val">${engine.score}</div><div class="metric-lbl">共鸣得分</div></div>
    <div class="metric-box"><div class="metric-val">${engine.movesUsed}</div><div class="metric-lbl">消耗步数</div></div>
    <div class="metric-box"><div class="metric-val">${engine.illusionMatches}</div><div class="metric-lbl">错觉连消</div></div>
  `;

  modalButtons.innerHTML = '';
  const btnNext = document.createElement('button');
  btnNext.className = 'btn-primary';
  btnNext.textContent = hasNext ? '前往下一幕 →' : '重温第一幕 ↺';
  btnNext.addEventListener('click', () => {
    sound.playSelect();
    resultModal.classList.add('hidden');
    loadLevel(currentLevelIndex < LEVELS.length - 1 ? currentLevelIndex + 1 : 0);
  });

  const row = document.createElement('div');
  row.className = 'modal-buttons-row';

  const btnSave = document.createElement('button');
  btnSave.className = 'btn-gold';
  btnSave.textContent = '❖ 保存明信片';
  btnSave.addEventListener('click', () => {
    sound.playSelect();
    exportPostcard();
  });

  const btnReplay = document.createElement('button');
  btnReplay.className = 'btn-secondary';
  btnReplay.textContent = '↺ 重玩本关';
  btnReplay.addEventListener('click', () => {
    sound.playSelect();
    resultModal.classList.add('hidden');
    loadLevel(currentLevelIndex);
  });

  row.append(btnSave, btnReplay);
  modalButtons.append(btnNext, row);
  resultModal.classList.remove('hidden');
}

function showGameOverModal() {
  const prog = engine.getPathProgress();
  const remain = Math.max(1, prog.total - prog.lit);
  const canRevive = engine.reviveCount < 2;
  const bonusSteps = engine.reviveCount === 0 ? 5 : 8;
  const bonusGift = engine.reviveCount === 0 ? '折光棱镜' : '星辰图腾';

  modalEmblem.textContent = '◇';
  modalTitle.textContent = remain <= 2 ? `仅差 ${remain} 格即可登碑！` : '步数已尽';
  modalDesc.textContent = canRevive
    ? `当前圣路已点亮 ${prog.lit} / ${prog.total} 格。星辉续缘可获 +${bonusSteps} 步与 1 枚「${bonusGift}」！`
    : '善用机关变阵触发「灵光返步」可节省宝贵步数。';

  modalMetrics.innerHTML = `
    <div class="metric-box"><div class="metric-val">${prog.lit}/${prog.total}</div><div class="metric-lbl">圣路进度</div></div>
    <div class="metric-box"><div class="metric-val">${engine.score}</div><div class="metric-lbl">当前共鸣</div></div>
    <div class="metric-box"><div class="metric-val">${engine.illusionMatches}</div><div class="metric-lbl">错觉连消</div></div>
  `;

  modalButtons.innerHTML = '';
  if (canRevive) {
    const btnRevive = document.createElement('button');
    btnRevive.className = 'btn-gold';
    btnRevive.textContent = `✦ 星辉续缘 (+${bonusSteps}步 赠${bonusGift})`;
    btnRevive.addEventListener('click', () => handleStarlightRevive());
    modalButtons.appendChild(btnRevive);
  }

  const btnReplay = document.createElement('button');
  btnReplay.className = 'btn-primary';
  btnReplay.textContent = '↺ 重玩本关';
  btnReplay.addEventListener('click', () => {
    sound.playSelect();
    resultModal.classList.add('hidden');
    loadLevel(currentLevelIndex);
  });
  modalButtons.appendChild(btnReplay);
  resultModal.classList.remove('hidden');
}

async function runStarlightRecharge(label) {
  rechargeText.textContent = `✦ ${label}`;
  rechargeFill.style.width = '0%';
  rechargeToast.classList.remove('hidden');
  await animate(680, (t) => {
    rechargeFill.style.width = `${Math.round(t * 100)}%`;
  });
  rechargeToast.classList.add('hidden');
  return true;
}

// --- Level Loading ---

function loadLevel(index, { openingBlessing = false } = {}) {
  currentLevelIndex = index;
  const lvl = LEVELS[index];
  const streak = saveData.failStreaks[lvl.id] || 0;
  engine = new GameEngine(lvl, { failStreak: streak, openingBlessing });

  state.phase = 'idle';
  state.selectedCell = null;
  state.activeTool = null;
  state.handFirstCell = null;
  state.hint = null;
  state.idleSeconds = 0;
  state.movesPulse = 0;
  state.travelerGreet = 0;
  state.particles = [];
  state.beams = [];
  state.arcs = [];
  state.waves = [];
  state.popups = [];
  state.screenFlash = 0;
  state.cameraShake = 0;
  state.cameraSteps = 0;
  state.cameraBusy = false;
  state.shrinePulse = null;
  state.travelerWalk = { active: false, curP: engine.traveler.p, curQ: engine.traveler.q, hopLift: 0 };

  if (renderer) {
    renderer.cameraAngle = 0;
    renderer.cameraPitch = 0;
    renderer.cameraZoom = 1.0;
    platform.refreshMetrics(appEl);
    renderer.computeCamera(engine);
  }

  setWhisper(openingBlessing ? '已获得开局星辉祝福：+2 步与 1 枚折光棱镜！' : lvl.whisper);
  buildMechanismControls();
  updateHUD();
  persistSave();

  if (index <= 2) {
    const snapIdx = index;
    setTimeout(() => {
      if (currentLevelIndex === snapIdx && state.phase === 'idle' && engine.score === 0 && levelsModal.classList.contains('hidden')) {
        state.hint = engine.findHint();
        updateMechanismButtonsState();
      }
    }, 1100);
  }
}

// --- VFX Helpers ---

function spawnNoteFloat(cell, colorIdx, count = 2, big = false) {
  const pos = renderer.projectPQ(cell.p + 0.5, cell.q + 0.5, 0.28, cell.y);
  const tDef = TILE_TYPES[colorIdx] || TILE_TYPES[0];
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: pos.x + (Math.random() - 0.5) * 18,
      y: pos.y - 4 + (Math.random() - 0.5) * 8,
      vx: (Math.random() - 0.5) * 34,
      vy: -(52 + Math.random() * 44),
      gravity: -12,
      size: (big ? 9.5 : 7.5) + Math.random() * 2.5,
      color: i === 0 ? '#fffdf0' : tDef.topLight,
      glow: tDef.topLight,
      rot: Math.random() * Math.PI * 2,
      vrot: 3.2 + Math.random() * 2,
      life: 1.05 + Math.random() * 0.4,
      shape: 'note',
      doubleNote: big || i % 2 === 1
    });
  }
}

function triggerKeyNoteFeedback(cell) {
  if (!cell || !cell.tile) return;
  const col = cell.tile.color;
  const tDef = TILE_TYPES[col] || TILE_TYPES[0];
  cell.tile.pressDip = 1.0;
  sound.playSelect(col);
  state.shrinePulse = { color: tDef.topLight, life: 0.9 };
  const pos = renderer.projectPQ(cell.p + 0.5, cell.q + 0.5, 0.22, cell.y);
  state.waves.push({ x: pos.x, y: pos.y, radius: 5, maxRadius: renderer.tileSize * 0.85, color: tDef.topLight, thick: 2.2, life: 0.65, delay: 0 });
  spawnNoteFloat(cell, col, 1, false);
}

function spawnTileParticles(cell, colorIdx, count = 10) {
  const pos = renderer.projectPQ(cell.p + 0.5, cell.q + 0.5, 0.22, cell.y);
  const tDef = TILE_TYPES[colorIdx] || TILE_TYPES[0];
  spawnNoteFloat(cell, colorIdx, count >= 12 ? 2 : 1, count >= 14);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 50 + Math.random() * 135;
    state.particles.push({
      x: pos.x + (Math.random() - 0.5) * 12,
      y: pos.y + (Math.random() - 0.5) * 10,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 60,
      gravity: 230,
      size: 3.2 + Math.random() * 4.2,
      color: i % 3 === 0 ? '#fff3cc' : tDef.topLight,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 8,
      life: 0.72 + Math.random() * 0.35,
      shape: i % 2 === 0 ? 'diamond' : 'circle'
    });
  }
}

function spawnCrowFeathers(cell) {
  const pos = renderer.projectPQ(cell.p + 0.5, cell.q + 0.5, 0.35, cell.y);
  for (let i = 0; i < 15; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 55 + Math.random() * 130;
    state.particles.push({
      x: pos.x,
      y: pos.y - 10,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 105,
      gravity: 125,
      size: 3.8 + Math.random() * 3.8,
      color: i % 4 === 0 ? '#f2b857' : '#29304d',
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 10,
      life: 0.85 + Math.random() * 0.4,
      shape: 'diamond'
    });
  }
}

function spawnPopup(cellOrPos, text, color = '#fff5cf', size = 16) {
  const pos = cellOrPos.p !== undefined
    ? renderer.projectPQ(cellOrPos.p + 0.5, cellOrPos.q + 0.5, 0.5, cellOrPos.y)
    : cellOrPos;
  state.popups.push({ x: pos.x, y: pos.y - 12, vy: -40, text, color, size, life: 1.35 });
}

function pulseMovesPill() {
  elPillMoves.classList.remove('pulse');
  void elPillMoves.offsetWidth;
  elPillMoves.classList.add('pulse');
}

function spawnSpecialVFX(triggeredSpecials, targetCells = []) {
  state.screenFlash = 0.85;
  state.cameraShake = 0.42;

  for (const sp of triggeredSpecials) {
    const pos = renderer.projectPQ(sp.cell.p + 0.5, sp.cell.q + 0.5, 0.28, sp.cell.y);
    const tDef = TILE_TYPES[sp.color] || TILE_TYPES[2];

    state.waves.push({ x: pos.x, y: pos.y, radius: 10, maxRadius: renderer.tileSize * 1.9, color: '#fff2b0', thick: 4.5, life: 1.0, delay: 0 });

    if (sp.type === 'prism_p' || sp.type === 'cross_beam') {
      const a = renderer.projectPQ(-1.8, sp.cell.q + 0.5, 0.26, sp.cell.y);
      const b = renderer.projectPQ(5.6, sp.cell.q + 0.5, 0.26, sp.cell.y);
      state.beams.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, ox: pos.x, oy: pos.y, color: tDef.topLight, life: 1.0 });
    }
    if (sp.type === 'prism_q' || sp.type === 'cross_beam') {
      const a = renderer.projectPQ(sp.cell.p + 0.5, -1.2, 0.26, sp.cell.y);
      const b = renderer.projectPQ(sp.cell.p + 0.5, engine.traveler.q + 0.8, 0.26, sp.cell.y);
      state.beams.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, ox: pos.x, oy: pos.y, color: tDef.topLight, life: 1.0 });
    }
    if (sp.type === 'bell' || sp.type === 'cross_beam') {
      state.waves.push({ x: pos.x, y: pos.y, radius: 12, maxRadius: renderer.tileSize * 3.1, color: '#ffe699', thick: 4.6, life: 1.0, delay: 0 });
      state.waves.push({ x: pos.x, y: pos.y, radius: 10, maxRadius: renderer.tileSize * 2.8, color: '#7ff5e3', thick: 3.6, life: 1.0, delay: 0.14 });
      state.waves.push({ x: pos.x, y: pos.y, radius: 8, maxRadius: renderer.tileSize * 3.4, color: '#fff3c4', thick: 3.0, life: 1.0, delay: 0.28 });
    }
    if (sp.type === 'totem' || sp.type === 'totem_burst') {
      state.waves.push({ x: pos.x, y: pos.y, radius: 14, maxRadius: renderer.tileSize * 5.0, color: '#ffe699', thick: 5.0, life: 1.0, delay: 0 });
      state.waves.push({ x: pos.x, y: pos.y, radius: 10, maxRadius: renderer.tileSize * 4.4, color: '#7ff5e3', thick: 3.8, life: 1.0, delay: 0.18 });
      for (const tc of targetCells) {
        if (tc === sp.cell) continue;
        const tp = renderer.projectPQ(tc.p + 0.5, tc.q + 0.5, 0.24, tc.y);
        state.arcs.push({ x1: pos.x, y1: pos.y - 14, x2: tp.x, y2: tp.y, color: tDef.topLight || '#ffd978', life: 1.0 });
      }
    }
    spawnTileParticles(sp.cell, sp.color, 22);
  }
}

// --- Core Actions (100% Synced with WX Edition) ---

async function handleSlide(platformId, delta) {
  if (state.phase !== 'idle') return;
  const plan = engine.getLinkedMovePlan(platformId, delta);
  if (!plan) {
    sound.playInvalid();
    return;
  }

  state.phase = 'busy';
  state.selectedCell = null;
  state.activeTool = null;
  state.hint = null;
  state.idleSeconds = 0;
  updateHUD();

  const isElevator = plan[0].plat.type === 'elevator';
  const startOffsets = plan.map((item) => ({ plat: item.plat, start: item.plat.offset, delta: item.delta }));
  sound.playStoneMechanism(delta > 0 ? 2 : -1);
  platform.vibrate('light');

  await animate(isElevator ? 290 : 250, (t) => {
    const e = easeOutCubic(t);
    for (const s of startOffsets) {
      s.plat.visualOffset = s.start + s.delta * e;
    }
  });

  engine.commitSlide(platformId, delta);
  engine.movesLeft = Math.max(0, engine.movesLeft - 1);
  engine.movesUsed += 1;

  const match = engine.findMatches();
  if (match.cells.size > 0) {
    engine.movesLeft += 1;
    engine.movesUsed = Math.max(0, engine.movesUsed - 1);
    engine.illusionMatches += 1;
    state.movesPulse = 0.85;
    pulseMovesPill();
    platform.vibrate('medium');
    const anchor = Array.from(match.cells)[0];
    const msg = isElevator
      ? (plan.length > 1 ? '✦ 升降双柱错觉消！返步' : '✦ 升空视错觉消！返步')
      : (plan.length > 1 ? '✦ 双桥错觉消！步数返还' : '✦ 错觉连消！步数返还');
    spawnPopup(anchor, msg, '#ffe58f', 17);
    setWhisper('精妙的视错觉拼接！机关变阵直接消除返还本次步数。');
    updateHUD();
    await resolveCascadeLoop([], null, true);
  }

  updateHUD();
  await checkEndState();
}

async function handleRotate(platformId, dir) {
  if (state.phase !== 'idle') return;
  const plan = engine.getLinkedRotatePlan(platformId, dir);
  if (!plan) return;

  state.phase = 'busy';
  state.selectedCell = null;
  state.activeTool = null;
  state.hint = null;
  state.idleSeconds = 0;
  updateHUD();

  sound.playStoneMechanism(dir > 0 ? 2 : 0);
  platform.vibrate('light');

  await animate(300, (t) => {
    const e = easeInOutQuad(t);
    for (const item of plan) {
      item.plat.visualAngle = (Math.PI / 2) * item.dir * e;
    }
  });

  engine.commitRotate(platformId, dir);
  engine.movesLeft = Math.max(0, engine.movesLeft - 1);
  engine.movesUsed += 1;

  const match = engine.findMatches();
  if (match.cells.size > 0) {
    engine.movesLeft += 1;
    engine.movesUsed = Math.max(0, engine.movesUsed - 1);
    engine.illusionMatches += 1;
    state.movesPulse = 0.85;
    pulseMovesPill();
    platform.vibrate('medium');
    const anchor = Array.from(match.cells)[0];
    spawnPopup(anchor, plan.length > 1 ? '✦ 双塔齿轮错觉消！返步' : '✦ 回旋错觉消！步数返还', '#ffe58f', 17);
    setWhisper('绝佳的立体回旋！触发错觉消除并返还本次步数。');
    updateHUD();
    await resolveCascadeLoop([], null, true);
  }

  updateHUD();
  await checkEndState();
}

async function handleSwap(a, b, { freeHand = false } = {}) {
  if (state.phase !== 'idle') return;
  if (!freeHand && !engine.canSwap(a, b)) {
    sound.playInvalid();
    return;
  }

  state.phase = 'busy';
  state.selectedCell = null;
  state.activeTool = null;
  state.handFirstCell = null;
  state.hint = null;
  state.idleSeconds = 0;
  updateHUD();

  sound.playSwap(a.tile?.color, b.tile?.color);
  const dp = b.p - a.p;
  const dq = b.q - a.q;

  await animate(175, (t) => {
    const e = easeInOutQuad(t);
    if (a.tile) { a.tile.offsetP = dp * e; a.tile.offsetQ = dq * e; }
    if (b.tile) { b.tile.offsetP = -dp * e; b.tile.offsetQ = -dq * e; }
  });
  if (a.tile) { a.tile.offsetP = 0; a.tile.offsetQ = 0; }
  if (b.tile) { b.tile.offsetP = 0; b.tile.offsetQ = 0; }

  engine.swapTiles(a, b);

  const isSpecialSwap =
    (a.tile?.special === 'totem' || b.tile?.special === 'totem') ||
    (a.tile?.special && b.tile?.special);

  const match = engine.findMatches([a, b]);
  if (!freeHand && !isSpecialSwap && match.cells.size === 0) {
    sound.playInvalid();
    engine.swapTiles(a, b);
    await animate(150, (t) => {
      const e = 1 - easeOutCubic(t);
      if (a.tile) { a.tile.offsetP = dp * e; a.tile.offsetQ = dq * e; }
      if (b.tile) { b.tile.offsetP = -dp * e; b.tile.offsetQ = -dq * e; }
    });
    if (a.tile) { a.tile.offsetP = 0; a.tile.offsetQ = 0; }
    if (b.tile) { b.tile.offsetP = 0; b.tile.offsetQ = 0; }
    state.phase = 'idle';
    updateHUD();
    return;
  }

  if (!freeHand) {
    engine.movesLeft = Math.max(0, engine.movesLeft - 1);
    engine.movesUsed += 1;
    if (a.y !== b.y) {
      setWhisper('跨层交换成功！视错觉接缝上的石砖可自由换位。');
    }
  } else {
    state.inventory.hand = Math.max(0, state.inventory.hand - 1);
    persistSave();
    spawnPopup(b, '⇄ 神之手换位！', '#ffe699', 16);
  }

  updateHUD();
  if (isSpecialSwap || match.cells.size > 0) {
    await resolveCascadeLoop([a, b], isSpecialSwap ? { a, b } : null, false);
  }
  await checkEndState();
}

async function resolveCascadeLoop(pivotCells = [], specialSwapTrigger = null, fromMechanism = false) {
  let combo = 0;
  let extraTrigger = specialSwapTrigger;
  let pivots = pivotCells;

  while (true) {
    const match = engine.findMatches(pivots);
    if (!extraTrigger && match.cells.size === 0) break;

    combo += 1;
    const { toClear, triggeredSpecials } = engine.expandSpecialClears(match.cells, extraTrigger);
    extraTrigger = null;
    pivots = [];

    const ySet = new Set(Array.from(toClear).map((c) => c.y));
    const isIllusion = match.hasIllusionSeam || ySet.size > 1;
    if (isIllusion && !fromMechanism && combo === 1) {
      engine.illusionMatches += 1;
      platform.vibrate('medium');
    }

    const hasSkillTrigger = triggeredSpecials.length > 0;
    const matchedColors = Array.from(new Set(Array.from(toClear).map((c) => c.tile?.color).filter((v) => v !== undefined)));
    sound.playMatch(combo, isIllusion, matchedColors);
    if (matchedColors.length > 0) {
      const primaryDef = TILE_TYPES[matchedColors[0]] || TILE_TYPES[0];
      state.shrinePulse = { color: primaryDef.topLight, life: 1.0 };
    }
    if (hasSkillTrigger) {
      sound.playSpecial();
      platform.vibrate('medium');
      spawnSpecialVFX(triggeredSpecials, Array.from(toClear));
    }

    engine.score += toClear.size * 50 * combo + (isIllusion ? 120 : 0);
    updateHUD();

    const centerCell = Array.from(toClear)[Math.floor(toClear.size / 2)];
    if (hasSkillTrigger) {
      const sp0 = triggeredSpecials[0];
      const spTitle = sp0.type === 'cross_beam' ? '★ 空间共振爆发！'
        : (sp0.type === 'totem' || sp0.type === 'totem_burst') ? '★ 星辰图腾圣光！'
        : sp0.type === 'bell' ? '◈ 回响圣钟震荡！'
        : '✧ 折光棱镜贯通！';
      spawnPopup(sp0.cell, spTitle, '#fff6bf', 18);
    } else if (combo >= 2) {
      spawnPopup(centerCell, `连锁 ×${combo}`, '#ffe9a8', 17);
    } else if (isIllusion && !fromMechanism) {
      spawnPopup(centerCell, '✦ 跨层错觉消！', '#ffe699', 16);
    }

    for (const sp of match.spawns) {
      const label = sp.special === 'totem' ? '★ 星辰图腾降临！' : sp.special === 'bell' ? '◈ 回响圣钟凝聚！' : '✧ 折光棱镜凝聚！';
      spawnPopup(sp.cell, label, '#ffffff', 16);
    }

    if (hasSkillTrigger) await sleep(220);

    const clearingTiles = Array.from(toClear).map((c) => c.tile).filter(Boolean);
    await animate(hasSkillTrigger ? 340 : 210, (t) => {
      const e = easeInOutQuad(t);
      const s = 1 - e * 0.85;
      const a = 1 - t;
      for (const tile of clearingTiles) {
        tile.scale = s;
        tile.alpha = a;
      }
    });

    for (const c of toClear) {
      spawnTileParticles(c, c.tile ? c.tile.color : 2, hasSkillTrigger ? 15 : isIllusion ? 12 : 8);
    }
    if (isIllusion && centerCell) {
      const p = renderer.projectPQ(centerCell.p + 0.5, centerCell.q + 0.5, 0.2, centerCell.y);
      state.waves.push({ x: p.x, y: p.y, radius: 10, maxRadius: renderer.tileSize * 2.2, color: '#ffe599', thick: 3.6, life: 0.95, delay: 0 });
    }

    const { shooedCrows, peeledStacks, crackedDoubleSeals } = engine.applyClear(toClear, match.spawns);
    updateHUD();

    if (shooedCrows.length > 0) {
      sound.playCrowShoo();
      for (const crowCell of shooedCrows) {
        spawnCrowFeathers(crowCell);
        spawnPopup(crowCell, '乌鸦惊飞！', '#ffd782', 15);
      }
    }
    if (peeledStacks.length > 0) {
      await animate(170, (t) => {
        const s = 0.35 + 0.65 * easeOutCubic(t);
        for (const pc of peeledStacks) {
          if (pc.tile) pc.tile.scale = s;
        }
      });
      if (peeledStacks.length >= 2) {
        spawnPopup(peeledStacks[0], `叠砖揭层 ×${peeledStacks.length}`, '#fff0be', 15);
      }
    }
    for (const ds of crackedDoubleSeals) {
      spawnPopup(ds, '重封碎裂 (1/2)', '#ffdfa0', 14);
    }

    if (match.spawns.length > 0) {
      for (const sp of match.spawns) {
        const spPos = renderer.projectPQ(sp.cell.p + 0.5, sp.cell.q + 0.5, 0.26, sp.cell.y);
        state.waves.push({ x: spPos.x, y: spPos.y, radius: 6, maxRadius: renderer.tileSize * 1.5, color: '#fff3b0', thick: 3.5, life: 0.95, delay: 0 });
      }
      await animate(300, (t) => {
        const s = 0.25 + 0.75 * easeOutCubic(t);
        for (const sp of match.spawns) {
          if (sp.cell.tile) sp.cell.tile.scale = s;
        }
      });
    }

    const moved = engine.applyGravityAndRefill();
    if (moved.length > 0) {
      const init = moved.map((m) => ({
        tile: m.tile,
        startQ: m.tile.offsetQ || 0,
        startDrop: m.tile.dropOffset || 0
      }));
      await animate(260, (t) => {
        const e = easeOutCubic(t);
        for (const it of init) {
          it.tile.offsetQ = it.startQ * (1 - e);
          it.tile.dropOffset = it.startDrop * (1 - e);
        }
      });
      for (const it of init) {
        it.tile.offsetQ = 0;
        it.tile.dropOffset = 0;
      }
    }

    await sleep(hasSkillTrigger ? 180 : 85);
    fromMechanism = false;
  }
}

async function walkTravelerAlong(pathCells, { finishAtShrine = false } = {}) {
  if (!pathCells || pathCells.length === 0) return;
  const startP = engine.travelerCell ? engine.travelerCell.p : engine.traveler.p;
  const startQ = engine.travelerCell ? engine.travelerCell.q : engine.traveler.q;

  const waypoints = [{ p: startP, q: startQ }];
  for (const c of pathCells) {
    if (c.p === waypoints[waypoints.length - 1].p && c.q === waypoints[waypoints.length - 1].q) continue;
    waypoints.push({ p: c.p, q: c.q, cell: c });
  }
  if (finishAtShrine) {
    waypoints.push({ p: engine.shrine.p, q: engine.shrine.q, isShrine: true });
  }
  if (waypoints.length <= 1) return;

  const prevPhase = state.phase;
  state.phase = 'walking';
  state.travelerWalk.active = true;
  state.travelerWalk.curP = waypoints[0].p;
  state.travelerWalk.curQ = waypoints[0].q;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const isPortalJump = Math.abs(a.p - b.p) + Math.abs(a.q - b.q) > 1;
    if (isPortalJump) {
      sound.playSpecial();
      const pa = renderer.projectPQ(a.p + 0.5, a.q + 0.5, 0.22);
      const pb = renderer.projectPQ(b.p + 0.5, b.q + 0.5, 0.22);
      state.waves.push({ x: pa.x, y: pa.y, radius: 6, maxRadius: 42, color: '#7ff5e3', life: 0.85 });
      state.waves.push({ x: pb.x, y: pb.y, radius: 6, maxRadius: 42, color: '#7ff5e3', life: 0.85 });
      state.travelerWalk.curP = b.p;
      state.travelerWalk.curQ = b.q;
      state.travelerWalk.hopLift = 0.25;
      await sleep(210);
      state.travelerWalk.hopLift = 0;
    } else {
      sound.playFootstep(i);
      platform.vibrate('light');
      await animate(190, (t) => {
        state.travelerWalk.curP = a.p + (b.p - a.p) * t;
        state.travelerWalk.curQ = a.q + (b.q - a.q) * t;
        state.travelerWalk.hopLift = Math.sin(t * Math.PI) * 0.24;
      });
      const pt = renderer.projectPQ(b.p + 0.5, b.q + 0.5, 0.16);
      state.waves.push({ x: pt.x, y: pt.y, radius: 4, maxRadius: 24, color: '#ffe699', life: 0.7 });
    }
    if (b.cell) engine.travelerCell = b.cell;
  }

  state.travelerWalk.hopLift = 0;
  if (!finishAtShrine) {
    state.travelerWalk.active = false;
    state.phase = prevPhase === 'busy' ? 'idle' : prevPhase;
  }
}

async function checkEndState() {
  const prog = engine.getPathProgress();
  if (!prog.connected && prog.allSpineLit) {
    setWhisper('圣路已点亮！移动机关接通桥梁，寻光者即可登碑！');
  }

  const victoryPath = engine.findVictoryPath();
  if (victoryPath) {
    await runVictorySequence(victoryPath);
    return;
  }

  const adv = engine.findBestAdvancePath();
  if (adv && !adv.reachesShrine && adv.path && adv.path.length > 0) {
    const dest = adv.path[adv.path.length - 1];
    if (dest !== engine.travelerCell) {
      await walkTravelerAlong(adv.path, { finishAtShrine: false });
      spawnPopup(dest, '✦ 寻光者沿金路前行', '#fff4bd', 14);
    }
  }

  if (engine.movesLeft <= 0) {
    state.phase = 'gameover';
    saveData.failStreaks[engine.config.id] = (saveData.failStreaks[engine.config.id] || 0) + 1;
    persistSave();
    updateHUD();
    showGameOverModal();
    return;
  }

  if (!engine.findHint()) {
    engine.shuffleUnlockedTiles();
    spawnPopup({ x: platform.width * 0.5, y: platform.height * 0.44 }, '星阵自动重排 ✦', '#fff2c2', 18);
  }

  state.phase = 'idle';
  updateHUD();
}

async function runVictorySequence(pathCells) {
  setWhisper('金色圣路已贯通！寻光者正跨越不可能之桥登碑……');
  await walkTravelerAlong(pathCells, { finishAtShrine: true });

  state.phase = 'victory';
  state.clearedLevels.add(engine.config.id);
  saveData.failStreaks[engine.config.id] = 0;
  persistSave();
  updateHUD();

  sound.playVictory();
  platform.vibrate('medium');

  const sp = renderer.projectPQ(engine.shrine.p + 0.5, engine.shrine.q + 0.5, 0.4, engine.shrine.y);
  state.waves.push({ x: sp.x, y: sp.y - 16, radius: 10, maxRadius: 150, color: '#fff3c4', life: 1.25 });
  for (let i = 0; i < 36; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 55 + Math.random() * 175;
    state.particles.push({
      x: sp.x, y: sp.y - 18,
      vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 75,
      gravity: 110, size: 3.8 + Math.random() * 4.5,
      color: i % 2 === 0 ? '#fff6d1' : '#f2bc52',
      rot: Math.random() * Math.PI, vrot: (Math.random() - 0.5) * 6,
      life: 1.15 + Math.random() * 0.45, shape: 'diamond'
    });
  }

  await sleep(900);
  showVictoryModal();
}

// --- Power-Ups & Starlight Revive ---

async function handleToolClick(toolName) {
  sound.ensureContext();
  if (state.phase !== 'idle') return;

  if (toolName === 'hint') {
    sound.playSelect();
    state.hint = engine.findHint();
    if (!state.hint) {
      engine.shuffleUnlockedTiles();
      setWhisper('已为你自动重排星阵！');
      updateHUD();
      return;
    }
    if (state.hint.type === 'slide') {
      const p = engine.getPlatform(state.hint.platformId);
      if (p && p.axis === 'q') {
        setWhisper(state.hint.delta < 0 ? '提示：点击「↗ 前移」推动纵移浮桥！' : '提示：点击「后移 ↙」推动纵移浮桥！');
      } else {
        setWhisper(state.hint.delta > 0 ? '提示：向右下方滑动金色浮桥！' : '提示：向左上方滑动金色浮桥！');
      }
    } else if (state.hint.type === 'elevate') {
      setWhisper(state.hint.delta > 0 ? '提示：升起金色垂直碑柱，在半空拼出视错觉！' : '提示：降下金色垂直碑柱，连接下方阶梯！');
    } else if (state.hint.type === 'rotate') {
      setWhisper(state.hint.dir > 0 ? '提示：顺时针旋转中央尖塔！' : '提示：逆时针旋转中央尖塔！');
    } else {
      setWhisper('提示：交换高亮的两块石砖！');
    }
    updateMechanismButtonsState();
    return;
  }

  if (toolName === 'restart') {
    sound.playSelect();
    loadLevel(currentLevelIndex);
    return;
  }

  if (state.activeTool === toolName) {
    state.activeTool = null;
    state.handFirstCell = null;
    state.selectedCell = null;
    setWhisper(engine.config.whisper);
    updateHUD();
    return;
  }

  if (state.inventory[toolName] <= 0) {
    const names = { hammer: '圣光星锤 充能 +1', hand: '神之手 充能 +1', shuffle: '星阵洗牌 充能 +1' };
    await runStarlightRecharge(names[toolName]);
    state.inventory[toolName] += 1;
    persistSave();
    sound.playSpecial();
  }

  if (toolName === 'shuffle') {
    state.inventory.shuffle -= 1;
    persistSave();
    engine.shuffleUnlockedTiles();
    sound.playSpecial();
    platform.vibrate('medium');
    spawnPopup({ x: platform.width * 0.5, y: platform.height * 0.45 }, '✧ 星阵重排完成！', '#ffe699', 18);
    setWhisper('星阵已重新排列，快寻找新的错觉连消吧！');
    updateHUD();
    return;
  }

  sound.playSelect();
  state.activeTool = toolName;
  state.selectedCell = null;
  state.handFirstCell = null;
  setWhisper(toolName === 'hammer'
    ? '圣光星锤已就绪：点击任意 1 格直接破障并点亮金路！'
    : '神之手已就绪：依次点击任意 2 块砖即可无视距离强行互换！');
  updateHUD();
}

async function handleStarlightRevive() {
  const bonusSteps = engine.reviveCount === 0 ? 5 : 8;
  const giftType = engine.reviveCount === 0 ? 'prism_q' : 'totem';
  const giftName = engine.reviveCount === 0 ? '折光棱镜' : '星辰图腾';

  resultModal.classList.add('hidden');
  await runStarlightRecharge(`星辉续缘：+${bonusSteps} 步并赠「${giftName}」`);

  engine.reviveCount += 1;
  engine.movesLeft += bonusSteps;
  const giftedCell = engine.grantBonusSpecial(giftType);
  state.phase = 'idle';
  state.movesPulse = 1.0;
  pulseMovesPill();
  sound.playVictory();
  platform.vibrate('medium');
  setWhisper(`续缘成功！获得 +${bonusSteps} 步与 1 枚「${giftName}」！`);
  if (giftedCell) {
    spawnPopup(giftedCell, `✦ 获赠${giftName}`, '#ffe699', 17);
  }
  updateHUD();
}

// --- Camera Rotation, Free 3D Orbit & Reset ---

async function handleCameraRotate(dir) {
  if (state.cameraBusy || state.phase === 'walking') return;
  state.cameraBusy = true;
  sound.playTone(dir > 0 ? 440 : 392, { duration: 0.16, volume: 0.06, type: 'sine', harmonicVol: 0.015 });

  const startAngle = renderer.cameraAngle;
  const snappedStep = Math.round(startAngle / (Math.PI / 2)) + dir;
  const targetAngle = snappedStep * (Math.PI / 2);

  await animate(340, (t) => {
    renderer.cameraAngle = startAngle + (targetAngle - startAngle) * easeInOutQuad(t);
    updateCameraResetUI();
  });

  state.cameraSteps = ((snappedStep % 4) + 4) % 4;
  renderer.cameraAngle = state.cameraSteps * (Math.PI / 2);
  state.cameraBusy = false;
  updateCameraResetUI();

  if (!renderer.isCanonicalView()) {
    setWhisper(`自由观察视角 ${state.cameraSteps * 90}°（不消耗步数），点「回正」或按空格返回错觉视角！`);
  } else {
    setWhisper(engine.config.whisper);
  }
}

async function handleCameraReset() {
  if (state.cameraBusy) return;
  state.cameraBusy = true;
  sound.playTone(523.25, { duration: 0.16, volume: 0.065, type: 'sine', harmonicVol: 0.015 });

  const normAngle = ((renderer.cameraAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const startAngle = normAngle > Math.PI ? normAngle - Math.PI * 2 : normAngle;
  const startPitch = renderer.cameraPitch || 0;
  const startZoom = renderer.cameraZoom || 1.0;

  await animate(320, (t) => {
    const e = easeInOutQuad(t);
    renderer.cameraAngle = startAngle * (1 - e);
    renderer.cameraPitch = startPitch * (1 - e);
    renderer.setZoom(startZoom + (1.0 - startZoom) * e);
    updateCameraResetUI();
  });

  state.cameraSteps = 0;
  renderer.cameraAngle = 0;
  renderer.cameraPitch = 0;
  renderer.setZoom(1.0);
  state.cameraBusy = false;
  updateCameraResetUI();
  setWhisper(engine.config.whisper);
}

function exportPostcard() {
  const srcCanvas = state.rendererMode === 'webgl' ? canvasWebGL : canvas2D;
  const overlay = state.rendererMode === 'webgl' ? canvasOverlay : null;
  // Ensure fresh frame before capture
  renderer.renderWorld(engine, state, nowMs());
  const ok = platform.downloadPostcard(srcCanvas, overlay, {
    levelRoman: engine.config.roman,
    levelTitle: engine.config.title,
    movesUsed: engine.movesUsed,
    score: engine.score,
    rendererLabel: renderer.label
  });
  spawnPopup(
    { x: platform.width * 0.5, y: platform.height * 0.35 },
    ok ? '❖ 碑廊明信片 PNG 已保存' : '保存明信片失败',
    '#ffe699',
    15
  );
}

// --- Pointer Input on Canvas (Supports Both WebGL 3D Free Orbit & 2D Snapped View!) ---

function bindCanvasPointerEvents(canvasEl) {
  let activePointerId = null;

  const toLocal = (e) => {
    const rect = canvasEl.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  canvasEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    sound.ensureContext();
    state.idleSeconds = 0;
    if (state.phase !== 'idle') return;

    activePointerId = e.pointerId;
    canvasEl.setPointerCapture(e.pointerId);
    const { x, y } = toLocal(e);

    if (!state.activeTool || state.activeTool === 'guide') {
      if (renderer.hitTestTraveler(x, y)) {
        state.pointerDown = { kind: 'traveler', startX: x, startY: y };
        return;
      }
      if (renderer.hitTestShrine(x, y)) {
        state.pointerDown = { kind: 'shrine', startX: x, startY: y };
        return;
      }
    }

    const handle = renderer.hitTestHandle(x, y);
    if (handle && !state.activeTool) {
      state.pointerDown = { kind: 'handle', handle, startX: x, startY: y, acted: false };
      return;
    }

    const cell = renderer.hitTestCell(engine, x, y);
    if (cell) {
      state.pointerDown = { kind: 'tile', cell, startX: x, startY: y, acted: false };
    } else {
      state.selectedCell = null;
      if (state.activeTool === 'guide') {
        state.activeTool = null;
        setWhisper(engine.config.whisper);
        updateHUD();
      }
      state.pointerDown = {
        kind: 'sky',
        startX: x,
        startY: y,
        lastX: x,
        lastY: y,
        acted: false
      };
    }
  });

  canvasEl.addEventListener('pointermove', (e) => {
    if (activePointerId !== e.pointerId) return;
    const down = state.pointerDown;
    if (!down || state.phase !== 'idle') return;

    const { x, y } = toLocal(e);
    const dx = x - down.startX;
    const dy = y - down.startY;
    const dist = Math.hypot(dx, dy);

    if (down.kind === 'sky') {
      if (state.rendererMode === 'webgl') {
        // True smooth 360° WebGL 3D orbit + pitch tilt!
        const stepX = x - down.lastX;
        const stepY = y - down.lastY;
        down.lastX = x;
        down.lastY = y;
        if (dist > 6) {
          down.acted = true;
          renderer.cameraAngle += stepX * 0.0085;
          renderer.cameraPitch = Math.max(-0.52, Math.min(0.52, renderer.cameraPitch + stepY * 0.0055));
          state.cameraSteps = ((Math.round(renderer.cameraAngle / (Math.PI / 2)) % 4) + 4) % 4;
          updateCameraResetUI();
        }
      } else if (!down.acted && Math.abs(dx) > 34) {
        down.acted = true;
        handleCameraRotate(dx > 0 ? 1 : -1);
      }
      return;
    }

    if (down.acted) return;

    if (down.kind === 'handle' && dist > 18) {
      down.acted = true;
      const { handle } = down;
      if (handle.type === 'slider') {
        const { alongP, alongQ } = renderer.screenVectorToGridAxis(dx, dy);
        const proj = handle.axis === 'q' ? alongQ : alongP;
        handleSlide(handle.platformId, proj >= 0 ? 1 : -1);
      } else if (handle.type === 'elevator') {
        handleSlide(handle.platformId, dy <= 0 ? 1 : -1);
      } else {
        handleRotate(handle.platformId, dy >= 0 || dx >= 0 ? 1 : -1);
      }
      return;
    }

    if (down.kind === 'tile' && !state.activeTool && dist > 20) {
      const startCell = down.cell;
      const { alongP, alongQ } = renderer.screenVectorToGridAxis(dx, dy);
      let dp = 0, dq = 0;
      if (Math.abs(alongP) > Math.abs(alongQ)) dp = alongP > 0 ? 1 : -1;
      else dq = alongQ > 0 ? 1 : -1;
      const target = engine.getCell(startCell.p + dp, startCell.q + dq);
      down.acted = true;
      if (target) handleSwap(startCell, target);
    }
  });

  const finishPointer = async (e) => {
    if (activePointerId !== e.pointerId) return;
    activePointerId = null;
    const down = state.pointerDown;
    state.pointerDown = null;
    if (!down || down.acted || state.phase !== 'idle') return;

    if (down.kind === 'traveler') {
      state.travelerGreet = 1.0;
      sound.playFootstep(2);
      platform.vibrate('light');
      const reachable = engine.getTravelerReachableMap();
      const tPos = renderer.getTravelerScreenPos(engine, state);
      state.waves.push({ x: tPos.x, y: tPos.y, radius: 6, maxRadius: 34, color: '#ffe999', life: 0.75 });
      if (reachable.size === 0) {
        state.activeTool = null;
        spawnPopup({ x: tPos.x, y: tPos.y - 26 }, '先铺亮身旁的金色圣路吧 ✦', '#fff2c2', 14);
        setWhisper('消除点亮相邻的暗色石板，即可铺出金色圣路引导小人前行！');
      } else if (state.activeTool === 'guide') {
        state.activeTool = null;
        setWhisper(engine.config.whisper);
      } else {
        state.activeTool = 'guide';
        state.selectedCell = null;
        spawnPopup({ x: tPos.x, y: tPos.y - 26 }, '点击发光金路带我走！', '#fff5cc', 14);
        setWhisper('引领寻光者：点击任意发光的金色圣路（或终点星碑）即可移动过去！');
      }
      updateHUD();
      return;
    }

    if (down.kind === 'shrine') {
      const victoryPath = engine.findVictoryPath();
      if (victoryPath) {
        state.activeTool = null;
        await runVictorySequence(victoryPath);
      } else {
        sound.playSelect();
        const sPos = renderer.projectPQ(engine.shrine.p + 0.5, engine.shrine.q + 0.5, 0.25, engine.shrine.y);
        spawnPopup({ x: sPos.x, y: sPos.y - 22 }, '金色圣路尚未直达星碑', '#ffe299', 14);
      }
      return;
    }

    if (down.kind === 'handle') {
      const { handle } = down;
      if (handle.type === 'rotator') {
        handleRotate(handle.platformId, 1);
      } else {
        const plat = engine.getPlatform(handle.platformId);
        const prefDir = plat.offset < 0 ? 1 : plat.offset > 0 ? -1 : 1;
        if (engine.canSlide(handle.platformId, prefDir)) handleSlide(handle.platformId, prefDir);
        else handleSlide(handle.platformId, -prefDir);
      }
      return;
    }

    if (down.kind === 'tile') {
      const cell = down.cell;

      if (state.activeTool === 'guide') {
        const walkPath = engine.findPathToCell(cell);
        if (walkPath && walkPath.length > 0) {
          state.activeTool = null;
          updateHUD();
          await walkTravelerAlong(walkPath, { finishAtShrine: false });
          const vPath = engine.findVictoryPath();
          if (vPath) await runVictorySequence(vPath);
          else setWhisper('寻光者已抵达此处！继续铺路或移动机关带他前进吧。');
        } else {
          sound.playInvalid();
          spawnPopup(cell, '仅可沿连通的金色圣路移动', '#ffdca8', 13);
        }
        return;
      }

      if (state.activeTool === 'hammer') {
        state.inventory.hammer = Math.max(0, state.inventory.hammer - 1);
        persistSave();
        state.activeTool = null;
        engine.applyStarHammer(cell);
        sound.playHammer();
        platform.vibrate('medium');
        spawnTileParticles(cell, 2, 18);
        const p = renderer.projectPQ(cell.p + 0.5, cell.q + 0.5, 0.2, cell.y);
        state.waves.push({ x: p.x, y: p.y, radius: 8, maxRadius: renderer.tileSize * 1.9, color: '#ffe699', life: 0.95 });
        spawnPopup(cell, '✦ 圣光星锤点亮！', '#ffe699', 16);
        setWhisper(engine.config.whisper);
        updateHUD();
        await checkEndState();
        return;
      }

      if (state.activeTool === 'hand') {
        if (!state.handFirstCell) {
          state.handFirstCell = cell;
          state.selectedCell = cell;
          sound.playSelect();
          setWhisper('神之手：再点击任意第 2 块石砖完成互换！');
        } else if (state.handFirstCell === cell) {
          state.handFirstCell = null;
          state.selectedCell = null;
        } else {
          await handleSwap(state.handFirstCell, cell, { freeHand: true });
        }
        return;
      }

      if (cell.locked || cell.crow) {
        sound.playInvalid();
        spawnPopup(cell, cell.crow ? '在乌鸦身旁消除即可惊飞' : '靠机关凑消或星锤解锁', '#ffdca8', 13);
        return;
      }
      if (!state.selectedCell) {
        state.selectedCell = cell;
        triggerKeyNoteFeedback(cell);
      } else if (state.selectedCell === cell) {
        state.selectedCell = null;
        triggerKeyNoteFeedback(cell);
      } else if (engine.areAdjacent(state.selectedCell, cell)) {
        handleSwap(state.selectedCell, cell);
      } else {
        state.selectedCell = cell;
        triggerKeyNoteFeedback(cell);
      }
    }
  };

  canvasEl.addEventListener('pointerup', finishPointer);
  canvasEl.addEventListener('pointercancel', finishPointer);

  // Subtle hover cursor feedback
  canvasEl.addEventListener('pointermove', (e) => {
    if (activePointerId !== null || state.phase !== 'idle') return;
    const { x, y } = toLocal(e);
    if (renderer.hitTestHandle(x, y) || renderer.hitTestTraveler(x, y) || renderer.hitTestShrine(x, y)) {
      canvasEl.style.cursor = 'pointer';
    } else if (renderer.hitTestCell(engine, x, y)) {
      canvasEl.style.cursor = state.activeTool ? 'crosshair' : 'pointer';
    } else {
      canvasEl.style.cursor = state.rendererMode === 'webgl' ? 'grab' : 'default';
    }
  });

  // Mouse wheel smooth zoom
  canvasEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    renderer.setZoom(renderer.cameraZoom + delta);
    updateCameraResetUI();
  }, { passive: false });
}

bindCanvasPointerEvents(canvasWebGL);
bindCanvasPointerEvents(canvas2D);

// --- DOM Event Wiring ---

function spawnModeToast(text) {
  state.popups = state.popups.filter((p) => !p.isModeToast);
  state.popups.push({
    x: platform.width * 0.5,
    y: platform.height * 0.24,
    vy: -26,
    text,
    color: '#ffe699',
    size: 15,
    life: 1.2,
    isModeToast: true
  });
}

btnModeWebGL.addEventListener('click', () => {
  sound.ensureContext();
  if (state.rendererMode === 'webgl') return;
  sound.playSelect();
  initRenderer('webgl');
  spawnModeToast('✦ 已切换至 WebGL 3D 渲染引擎');
});

btnModeHTML.addEventListener('click', () => {
  sound.ensureContext();
  if (state.rendererMode === 'html2d') return;
  sound.playSelect();
  initRenderer('html2d');
  spawnModeToast('✦ 已切换至 HTML5 Canvas 2D 引擎');
});

btnLevels.addEventListener('click', () => { sound.playSelect(); openLevelsDrawer(); });
btnCloseLevels.addEventListener('click', () => { sound.playSelect(); levelsModal.classList.add('hidden'); });
levelsModal.addEventListener('click', (e) => { if (e.target === levelsModal) levelsModal.classList.add('hidden'); });

btnHelp.addEventListener('click', () => { sound.playSelect(); helpModal.classList.remove('hidden'); });
btnCloseHelp.addEventListener('click', () => { sound.playSelect(); helpModal.classList.add('hidden'); });
helpModal.addEventListener('click', (e) => { if (e.target === helpModal) helpModal.classList.add('hidden'); });

btnPostcard.addEventListener('click', () => { sound.playSelect(); exportPostcard(); });

btnSound.addEventListener('click', () => {
  const enabled = sound.toggleMute();
  state.muted = !enabled;
  btnSound.classList.toggle('muted', state.muted);
});

btnCamCCW.addEventListener('click', () => handleCameraRotate(-1));
btnCamCW.addEventListener('click', () => handleCameraRotate(1));
btnCamReset.addEventListener('click', () => handleCameraReset());
btnZoomIn.addEventListener('click', () => { renderer.setZoom(renderer.cameraZoom + 0.12); updateCameraResetUI(); });
btnZoomOut.addEventListener('click', () => { renderer.setZoom(renderer.cameraZoom - 0.12); updateCameraResetUI(); });

toolHammer.addEventListener('click', () => handleToolClick('hammer'));
toolHand.addEventListener('click', () => handleToolClick('hand'));
toolShuffle.addEventListener('click', () => handleToolClick('shuffle'));
toolHint.addEventListener('click', () => handleToolClick('hint'));
toolRestart.addEventListener('click', () => handleToolClick('restart'));

// Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const key = e.key.toLowerCase();
  if (key === 'escape') {
    levelsModal.classList.add('hidden');
    helpModal.classList.add('hidden');
    state.activeTool = null;
    state.selectedCell = null;
    updateHUD();
    return;
  }
  if (!levelsModal.classList.contains('hidden') || !helpModal.classList.contains('hidden') || !resultModal.classList.contains('hidden')) {
    return;
  }
  if (key === 'h') handleToolClick('hint');
  else if (key === 'r') handleToolClick('restart');
  else if (key === 'q') handleCameraRotate(-1);
  else if (key === 'e') handleCameraRotate(1);
  else if (key === ' ' || key === '0') { e.preventDefault(); handleCameraReset(); }
  else if (key === 'l') openLevelsDrawer();
  else if (key === 'p') exportPostcard();
  else if (key === 'm') btnSound.click();
});

window.addEventListener('resize', () => {
  platform.refreshMetrics(appEl);
  if (renderer) renderer.computeCamera(engine);
});

// --- Main Render Loop ---

let lastTime = nowMs();
function loop() {
  const now = nowMs();
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;

  if (state.movesPulse > 0) state.movesPulse = Math.max(0, state.movesPulse - dt);
  if (state.travelerGreet > 0) state.travelerGreet = Math.max(0, state.travelerGreet - dt * 2.8);
  if (state.screenFlash > 0) state.screenFlash = Math.max(0, state.screenFlash - dt * 1.9);
  if (state.cameraShake > 0) state.cameraShake = Math.max(0, state.cameraShake - dt * 1.6);
  if (state.shrinePulse) {
    state.shrinePulse.life -= dt * 1.6;
    if (state.shrinePulse.life <= 0) state.shrinePulse = null;
  }
  for (const c of engine.allCells) {
    if (c.tile && c.tile.pressDip > 0) {
      c.tile.pressDip = Math.max(0, c.tile.pressDip - dt * 5.2);
    }
  }

  const noModalOpen = levelsModal.classList.contains('hidden') && helpModal.classList.contains('hidden') && resultModal.classList.contains('hidden');
  if (state.phase === 'idle' && noModalOpen) {
    state.idleSeconds += dt;
    if (state.idleSeconds > 7 && !state.hint) {
      state.hint = engine.findHint();
      updateMechanismButtonsState();
    }
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gravity * dt; p.rot += p.vrot * dt; p.life -= dt * 0.78;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.beams.length - 1; i >= 0; i--) {
    state.beams[i].life -= dt * 1.15;
    if (state.beams[i].life <= 0) state.beams.splice(i, 1);
  }
  for (let i = state.arcs.length - 1; i >= 0; i--) {
    state.arcs[i].life -= dt * 1.05;
    if (state.arcs[i].life <= 0) state.arcs.splice(i, 1);
  }
  for (let i = state.waves.length - 1; i >= 0; i--) {
    const w = state.waves[i];
    if (w.delay && w.delay > 0) {
      w.delay -= dt;
      continue;
    }
    w.life -= dt * 0.92;
    w.radius += (w.maxRadius - w.radius) * Math.min(1, dt * 4.2);
    if (w.life <= 0) state.waves.splice(i, 1);
  }
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i];
    pop.y += pop.vy * dt * 0.78; pop.life -= dt * 0.85;
    if (pop.life <= 0) state.popups.splice(i, 1);
  }

  if (renderer) {
    renderer.renderWorld(engine, state, now);
  }

  requestAnimationFrame(loop);
}

// Expose debug hook for automated verification & inspection
window.__ILLUSION_MATCH__ = {
  getEngine: () => engine,
  getRenderer: () => renderer,
  getState: () => state,
  loadLevel: (idx) => loadLevel(idx),
  switchRenderer: (mode) => initRenderer(mode),
  LEVELS
};

// Boot!
initRenderer(determineInitialMode());
loadLevel(currentLevelIndex);
requestAnimationFrame(loop);
