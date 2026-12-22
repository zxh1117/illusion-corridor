// Synchronized HTML5 Canvas 2D Isometric Renderer for 《错位碑廊》 (Illusion Match)
// Full 100-Stage Feature Parity with WeChat Mini Game + Desktop/Mobile Responsive Framing & Zoom

import { TILE_TYPES } from './levels.js';
import { platform } from './web_platform.js';

const COS30 = Math.sqrt(3) / 2;
const SIN30 = 0.5;

export class IsometricRenderer2D {
  constructor(canvas) {
    this.kind = 'html2d';
    this.label = 'HTML5 Canvas 2D';
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.tileSize = 52;
    this.baseTileSize = 52;
    this.originX = 0;
    this.originY = 0;
    this.cameraZoom = 1.0;
    this.cameraAngle = 0; // Whole-monument 3D yaw in radians
    this.cameraPitch = 0; // Kept at 0 in 2D canonical projection (API parity with WebGL)
    this.camCenterX = 2;
    this.camCenterY = 1;
    this.camCenterZ = 3;
    this._lastEngine = null;

    this.motes = Array.from({ length: 36 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.1 + Math.random() * 2.3,
      speed: 0.007 + Math.random() * 0.015,
      phase: Math.random() * Math.PI * 2
    }));

    this.handleHitboxes = [];
    this.cellHitPolys = [];
    this.travelerHitbox = null;
    this.shrineHitbox = null;
    this.resize();
  }

  resize() {
    const W = platform.width;
    const H = platform.height;
    const dpr = platform.dpr;
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
  }

  dispose() {
    // Nothing persistent to release for 2D context
  }

  pointInQuad(px, py, pts) {
    if (!pts || pts.length < 4) return false;
    let pos = 0, neg = 0;
    for (let i = 0; i < 4; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % 4];
      const cross = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
      if (cross >= 0) pos++;
      if (cross <= 0) neg++;
    }
    return pos === 4 || neg === 4;
  }

  isCanonicalView() {
    const a = ((this.cameraAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return a < 0.015 || a > Math.PI * 2 - 0.015;
  }

  rotateCam(wx, wz) {
    const a = this.cameraAngle;
    if (!a || this.isCanonicalView()) return [wx, wz];
    const dx = wx - this.camCenterX;
    const dz = wz - this.camCenterZ;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return [this.camCenterX + dx * c - dz * s, this.camCenterZ + dx * s + dz * c];
  }

  screenVectorToGridAxis(dx, dy) {
    const o = this.project3D(this.camCenterX, 0, this.camCenterZ);
    const px = this.project3D(this.camCenterX + 1, 0, this.camCenterZ);
    const qx = this.project3D(this.camCenterX, 0, this.camCenterZ + 1);
    const vpx = px.x - o.x, vpy = px.y - o.y;
    const vqx = qx.x - o.x, vqy = qx.y - o.y;
    return {
      alongP: dx * vpx + dy * vpy,
      alongQ: dx * vqx + dy * vqy
    };
  }

  computeCamera(engine) {
    this.resize();
    const W = platform.width;
    const H = platform.height;
    const isNarrow = W < 640;

    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    const pts = [
      { p: engine.traveler.p, q: engine.traveler.q },
      { p: engine.shrine.p, q: engine.shrine.q }
    ];
    for (const c of engine.allCells) {
      pts.push({ p: c.p, q: c.q });
      pts.push({ p: c.p + 1, q: c.q + 1 });
    }
    for (const plat of engine.platforms) {
      if (plat.type === 'slider') {
        for (const c of plat.cells) {
          if (plat.axis === 'q') {
            pts.push({ p: c.lp, q: c.lq + plat.minOffset });
            pts.push({ p: c.lp + 1, q: c.lq + plat.maxOffset + 1 });
          } else {
            pts.push({ p: c.lp + plat.minOffset, q: c.lq });
            pts.push({ p: c.lp + plat.maxOffset + 1, q: c.lq + 1 });
          }
        }
      } else if (plat.type === 'elevator') {
        for (const c of plat.cells) {
          pts.push({ p: c.lp - plat.maxOffset, q: c.lq - plat.maxOffset });
          pts.push({ p: c.lp - plat.minOffset + 1, q: c.lq - plat.minOffset + 1 });
        }
      }
    }

    for (const pt of pts) {
      const u = (pt.p - pt.q) * COS30;
      const v = (pt.p + pt.q) * SIN30;
      if (u < minU) minU = u;
      if (u > maxU) maxU = u;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }

    minV -= 1.35;
    maxV += 2.25;
    minU -= 1.0;
    maxU += 1.5;

    const topMargin = isNarrow ? 124 : 112;
    const bottomMargin = isNarrow ? 168 : 138;
    const sidePad = isNarrow ? 24 : 72;
    const availW = Math.max(240, W - sidePad);
    const availH = Math.max(240, H - topMargin - bottomMargin);

    const scaleX = availW / (maxU - minU);
    const scaleY = availH / (maxV - minV);
    this.baseTileSize = Math.max(24, Math.min(72, Math.min(scaleX, scaleY)));
    this.tileSize = this.baseTileSize * this.cameraZoom;

    const centerU = (minU + maxU) * 0.5;
    const centerV = (minV + maxV) * 0.5;
    this.centerU = centerU;
    this.centerV = centerV;
    this.topMargin = topMargin;
    this.availH = availH;
    this.updateOrigin();

    let sumX = 0, sumY = 0, sumZ = 0, cnt = 0;
    for (const c of engine.allCells) {
      sumX += c.p + c.y + 0.5;
      sumY += c.y;
      sumZ += c.q + c.y + 0.5;
      cnt++;
    }
    if (cnt > 0) {
      this.camCenterX = sumX / cnt;
      this.camCenterY = sumY / cnt;
      this.camCenterZ = sumZ / cnt;
    }
  }

  updateOrigin() {
    this.tileSize = this.baseTileSize * this.cameraZoom;
    this.originX = platform.width * 0.5 - (this.centerU || 0) * this.tileSize;
    this.originY = (this.topMargin || 110) + (this.availH || 400) * 0.5 - (this.centerV || 0) * this.tileSize;
  }

  setZoom(z) {
    this.cameraZoom = Math.max(0.7, Math.min(1.55, z));
    this.updateOrigin();
  }

  project3D(wx, wy, wz) {
    const [rx, rz] = this.rotateCam(wx, wz);
    return {
      x: this.originX + (rx - rz) * COS30 * this.tileSize,
      y: this.originY + ((rx + rz) * SIN30 - wy) * this.tileSize
    };
  }

  projectPQ(p, q, liftY = 0, worldY = null) {
    if (this.isCanonicalView()) {
      return {
        x: this.originX + (p - q) * COS30 * this.tileSize,
        y: this.originY + ((p + q) * SIN30 - liftY) * this.tileSize
      };
    }
    let y = worldY;
    if (y === null || y === undefined) {
      const cell = this._lastEngine && this._lastEngine.getCell(Math.floor(p), Math.floor(q));
      y = cell ? cell.y : this.camCenterY;
    }
    return this.project3D(p + y, y + liftY, q + y);
  }

  screenToPQ(sx, sy) {
    const u = (sx - this.originX) / (COS30 * this.tileSize);
    const v = (sy - this.originY) / (SIN30 * this.tileSize);
    return { p: (u + v) * 0.5, q: (v - u) * 0.5 };
  }

  hitTestCell(engine, sx, sy) {
    for (let i = this.cellHitPolys.length - 1; i >= 0; i--) {
      const entry = this.cellHitPolys[i];
      if (this.pointInQuad(sx, sy, entry.pts)) {
        return entry.cell;
      }
    }
    if (!this.isCanonicalView()) return null;
    for (const lift of [0.64, 0.5, 0.36, 0.24, 0.14, 0]) {
      const pq = this.screenToPQ(sx, sy + lift * this.tileSize);
      const cell = engine.getCell(Math.floor(pq.p), Math.floor(pq.q));
      if (cell) {
        const layers = 1 + (cell.underTiles ? cell.underTiles.length : 0);
        const step = layers >= 5 ? 0.11 : 0.14;
        if (lift === 0 || lift <= 0.14 + (layers - 1) * step + 0.04) return cell;
      }
    }
    return null;
  }

  hitTestHandle(sx, sy) {
    for (let i = this.handleHitboxes.length - 1; i >= 0; i--) {
      const h = this.handleHitboxes[i];
      const dx = sx - h.x;
      const dy = sy - h.y;
      if (dx * dx + dy * dy <= h.radius * h.radius) return h;
    }
    return null;
  }

  hitTestTraveler(sx, sy) {
    if (!this.travelerHitbox) return false;
    const dx = sx - this.travelerHitbox.x;
    const dy = sy - this.travelerHitbox.y;
    return dx * dx + dy * dy <= this.travelerHitbox.radius * this.travelerHitbox.radius;
  }

  hitTestShrine(sx, sy) {
    if (!this.shrineHitbox) return false;
    const dx = sx - this.shrineHitbox.x;
    const dy = sy - this.shrineHitbox.y;
    return dx * dx + dy * dy <= this.shrineHitbox.radius * this.shrineHitbox.radius;
  }

  renderWorld(engine, state, time) {
    const ctx = this.ctx;
    this._lastEngine = engine;
    this.handleHitboxes = [];
    this.cellHitPolys = [];

    ctx.save();
    ctx.scale(platform.dpr, platform.dpr);
    if (state.cameraShake > 0.01) {
      const mag = state.cameraShake * 6;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    this.drawSky(ctx, engine.config.theme, time, engine.gravityDir || 1);

    if (this.isCanonicalView()) {
      this.drawShrinePedestal(ctx, engine);
      const platformsByLayer = [...engine.platforms].sort((a, b) => {
        const ya = a.renderLayer ?? (a.type === 'elevator' ? a.baseY + a.visualOffset : a.y);
        const yb = b.renderLayer ?? (b.type === 'elevator' ? b.baseY + b.visualOffset : b.y);
        return ya - yb;
      });
      for (const plat of platformsByLayer) {
        this.drawPlatform(ctx, engine, plat, state, time);
      }
      this.drawTravelerPlinth(ctx, engine);
      this.drawGoldenRoadRibbons(ctx, engine, state, time);
      this.drawIllusionSeams(ctx, engine, time);
    } else {
      this.renderWorldRotated3D(ctx, engine, state, time);
    }

    this.drawPortalLinks(ctx, engine, state, time);
    this.drawSelectionAndHint(ctx, engine, state, time);
    this.drawTraveler(ctx, engine, state, time);
    this.drawShrineCrystal(ctx, engine, state, time);
    this.drawMechanismHandles(ctx, engine, state, time);
    this.drawEffects(ctx, state);

    ctx.restore();
  }

  renderWorldRotated3D(ctx, engine, state, time) {
    const theme = engine.config.theme;
    const prog = engine.getPathProgress();
    const urgentSet = (engine.movesLeft <= 2 && prog.unlitCells.length > 0 && prog.unlitCells.length <= 2)
      ? new Set(prog.unlitCells)
      : null;

    for (const plat of engine.platforms) {
      if (plat.type === 'slider') this.drawSliderRail(ctx, plat, theme);
      else if (plat.type === 'elevator') this.drawElevatorShaft(ctx, plat, theme);
    }

    const drawList = [];
    const s = engine.shrine;
    const [srx, srz] = this.rotateCam(s.p + s.y + 0.5, s.q + s.y + 0.5);
    drawList.push({ kind: 'shrine', depth: srx + srz + s.y * 0.5 });

    const t = engine.traveler;
    const [trx, trz] = this.rotateCam(t.p + t.y + 0.5, t.q + t.y + 0.5);
    drawList.push({ kind: 'traveler', depth: trx + trz + t.y * 0.5 });

    for (const plat of engine.platforms) {
      const angle = plat.type === 'rotator' ? plat.visualAngle : 0;
      const pivotX = plat.type === 'rotator' ? plat.centerP + plat.y + 0.5 : 0;
      const pivotZ = plat.type === 'rotator' ? plat.centerQ + plat.y + 0.5 : 0;
      const effY = plat.type === 'elevator' ? plat.baseY + plat.visualOffset : plat.y;

      for (const cell of plat.cells) {
        let wx, wy, wz;
        if (plat.type === 'elevator') {
          wx = cell.lp + plat.baseY + 0.5;
          wz = cell.lq + plat.baseY + 0.5;
          wy = effY;
        } else {
          const effP = plat.type === 'slider' && plat.axis !== 'q' ? cell.lp + plat.visualOffset : cell.p;
          const effQ = plat.type === 'slider' && plat.axis === 'q' ? cell.lq + plat.visualOffset : cell.q;
          wx = effP + plat.y + 0.5;
          wy = plat.y;
          wz = effQ + plat.y + 0.5;
        }
        let rx = wx, rz = wz;
        if (angle !== 0) {
          const dx = wx - pivotX, dz = wz - pivotZ;
          rx = pivotX + dx * Math.cos(angle) - dz * Math.sin(angle);
          rz = pivotZ + dx * Math.sin(angle) + dz * Math.cos(angle);
        }
        const [crx, crz] = this.rotateCam(rx, rz);
        drawList.push({
          kind: 'cell',
          plat, cell, wx, wy, wz, angle, pivotX, pivotZ,
          depth: crx + crz + wy * 0.5
        });
      }
    }

    drawList.sort((a, b) => a.depth - b.depth);

    for (const it of drawList) {
      if (it.kind === 'shrine') {
        this.drawShrinePedestal(ctx, engine);
      } else if (it.kind === 'traveler') {
        this.drawTravelerPlinth(ctx, engine);
      } else {
        this.drawSingleCellColumn(ctx, it.plat, it.cell, it.wx, it.wy, it.wz, it.angle, it.pivotX, it.pivotZ, theme, urgentSet, time);
        const stackLift = (it.cell.underTiles ? it.cell.underTiles.length : 0) * (it.cell.underTiles && it.cell.underTiles.length >= 4 ? 0.11 : 0.14);
        if (it.cell.tile) {
          this.drawRuneTile(ctx, it.cell, it.wx, it.wy, it.wz, it.angle, it.pivotX, it.pivotZ, time);
        }
        if (it.cell.locked) {
          this.drawLockOverlay(ctx, it.wx, it.wy + stackLift, it.wz, it.angle, it.pivotX, it.pivotZ);
        }
        if (it.cell.crow) {
          this.drawCrow(ctx, it.wx, it.wy + stackLift, it.wz, it.angle, it.pivotX, it.pivotZ, time);
        }
      }
    }
  }

  drawSky(ctx, theme, time, gravityDir = 1) {
    const W = platform.width;
    const H = platform.height;
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(0.55, theme.skyMid);
    grad.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const sunX = W * 0.72;
    const sunY = H * 0.24;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.max(W, H) * 0.45);
    sunGrad.addColorStop(0, 'rgba(255, 245, 224, 0.34)');
    sunGrad.addColorStop(0.45, 'rgba(255, 228, 194, 0.11)');
    sunGrad.addColorStop(1, 'rgba(255, 228, 194, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.fillStyle = 'rgba(255, 250, 242, 0.055)';
    for (let i = 0; i < 3; i++) {
      const bandY = H * (0.28 + i * 0.2);
      const drift = Math.sin(time * 0.00035 + i * 2.1) * 28;
      ctx.beginPath();
      ctx.moveTo(0, bandY);
      ctx.lineTo(W, bandY - 24 + drift * 0.18);
      ctx.lineTo(W, bandY + 42);
      ctx.lineTo(0, bandY + 66);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    const speedMult = gravityDir < 0 ? 2.4 : 1.0;
    for (const m of this.motes) {
      const mx = ((m.x + Math.sin(time * 0.0004 + m.phase) * 0.02 + 1) % 1) * W;
      const my = ((m.y - time * 0.000016 * m.speed * 60 * speedMult + 100) % 1) * H;
      const alpha = (gravityDir < 0 ? 0.28 : 0.18) + 0.32 * (0.5 + 0.5 * Math.sin(time * 0.002 + m.phase));
      ctx.fillStyle = gravityDir < 0
        ? `rgba(255, 228, 145, ${alpha.toFixed(3)})`
        : `rgba(255, 248, 225, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
      if (gravityDir < 0) {
        ctx.strokeStyle = `rgba(255, 228, 145, ${(alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx, my + 10);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  draw3DBox(ctx, { cx, cy, cz, w = 1, h = 1, d = 1, angle = 0, pivotX = 0, pivotZ = 0, topColor, leftColor, rightColor, strokeColor = null, archDetail = false }) {
    const hw = w * 0.5;
    const hd = d * 0.5;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    const rot = (x, z) => {
      if (angle === 0) return [x, z];
      const dx = x - pivotX;
      const dz = z - pivotZ;
      return [pivotX + dx * cosA - dz * sinA, pivotZ + dx * sinA + dz * cosA];
    };

    const localCorners = [
      [cx - hw, cz - hd],
      [cx + hw, cz - hd],
      [cx + hw, cz + hd],
      [cx - hw, cz + hd]
    ];

    const topPts = [];
    const botPts = [];
    for (const [lx, lz] of localCorners) {
      const [rx, rz] = rot(lx, lz);
      topPts.push(this.project3D(rx, cy, rz));
      botPts.push(this.project3D(rx, cy - h, rz));
    }

    const faceDefs = [
      { i0: 0, i1: 1, nx: 0, nz: -1 },
      { i0: 1, i1: 2, nx: 1, nz: 0 },
      { i0: 2, i1: 3, nx: 0, nz: 1 },
      { i0: 3, i1: 0, nx: -1, nz: 0 }
    ];

    const totalN = angle + this.cameraAngle;
    const cosN = Math.cos(totalN);
    const sinN = Math.sin(totalN);

    for (const f of faceDefs) {
      const rnx = f.nx * cosN - f.nz * sinN;
      const rnz = f.nx * sinN + f.nz * cosN;
      if (rnx + rnz > 0.01) {
        const faceColor = rnz >= rnx ? leftColor : rightColor;
        ctx.beginPath();
        ctx.moveTo(topPts[f.i0].x, topPts[f.i0].y);
        ctx.lineTo(topPts[f.i1].x, topPts[f.i1].y);
        ctx.lineTo(botPts[f.i1].x, botPts[f.i1].y);
        ctx.lineTo(botPts[f.i0].x, botPts[f.i0].y);
        ctx.closePath();
        ctx.fillStyle = faceColor;
        ctx.fill();
        if (strokeColor) {
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = 0.65;
          ctx.stroke();
        }
        if (archDetail && h > 1.8) {
          const ax = (topPts[f.i0].x + topPts[f.i1].x) * 0.5;
          const ay = (topPts[f.i0].y + topPts[f.i1].y) * 0.5 + this.tileSize * 0.72;
          ctx.save();
          ctx.fillStyle = 'rgba(28, 34, 52, 0.2)';
          ctx.beginPath();
          ctx.ellipse(ax, ay, this.tileSize * 0.13, this.tileSize * 0.22, 0, Math.PI, 0);
          ctx.lineTo(ax + this.tileSize * 0.13, ay + this.tileSize * 0.32);
          ctx.lineTo(ax - this.tileSize * 0.13, ay + this.tileSize * 0.32);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    }

    ctx.beginPath();
    ctx.moveTo(topPts[0].x, topPts[0].y);
    ctx.lineTo(topPts[1].x, topPts[1].y);
    ctx.lineTo(topPts[2].x, topPts[2].y);
    ctx.lineTo(topPts[3].x, topPts[3].y);
    ctx.closePath();
    ctx.fillStyle = topColor;
    ctx.fill();
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    return topPts;
  }

  drawPlatform(ctx, engine, plat, state, time) {
    const theme = engine.config.theme;
    if (plat.type === 'slider') {
      this.drawSliderRail(ctx, plat, theme);
    } else if (plat.type === 'elevator') {
      this.drawElevatorShaft(ctx, plat, theme);
    }

    const angle = plat.type === 'rotator' ? plat.visualAngle : 0;
    const pivotX = plat.type === 'rotator' ? plat.centerP + plat.y + 0.5 : 0;
    const pivotZ = plat.type === 'rotator' ? plat.centerQ + plat.y + 0.5 : 0;

    const prog = engine.getPathProgress();
    const urgentSet = (engine.movesLeft <= 2 && prog.unlitCells.length > 0 && prog.unlitCells.length <= 2)
      ? new Set(prog.unlitCells)
      : null;

    const effY = plat.type === 'elevator' ? plat.baseY + plat.visualOffset : plat.y;

    const items = plat.cells.map((cell) => {
      let wx, wy, wz;
      if (plat.type === 'elevator') {
        wx = cell.lp + plat.baseY + 0.5;
        wz = cell.lq + plat.baseY + 0.5;
        wy = effY;
      } else {
        const effP = plat.type === 'slider' && plat.axis !== 'q' ? cell.lp + plat.visualOffset : cell.p;
        const effQ = plat.type === 'slider' && plat.axis === 'q' ? cell.lq + plat.visualOffset : cell.q;
        wx = effP + plat.y + 0.5;
        wy = plat.y;
        wz = effQ + plat.y + 0.5;
      }
      let rx = wx, rz = wz;
      if (angle !== 0) {
        const dx = wx - pivotX;
        const dz = wz - pivotZ;
        rx = pivotX + dx * Math.cos(angle) - dz * Math.sin(angle);
        rz = pivotZ + dx * Math.sin(angle) + dz * Math.cos(angle);
      }
      return { cell, wx, wy, wz, depth: rx + wy + rz };
    });

    items.sort((a, b) => a.depth - b.depth);

    for (const it of items) {
      this.drawSingleCellColumn(ctx, plat, it.cell, it.wx, it.wy, it.wz, angle, pivotX, pivotZ, theme, urgentSet, time);
    }

    if (plat.type === 'slider' || plat.type === 'rotator' || plat.type === 'elevator') {
      this.drawMovablePlatformAccent(ctx, plat, angle, pivotX, pivotZ, theme);
    }

    for (const it of items) {
      const { cell, wx, wy, wz } = it;
      const stackLift = (cell.underTiles ? cell.underTiles.length : 0) * (cell.underTiles && cell.underTiles.length >= 4 ? 0.11 : 0.14);
      if (cell.tile) {
        this.drawRuneTile(ctx, cell, wx, wy, wz, angle, pivotX, pivotZ, time);
      }
      if (cell.locked) {
        this.drawLockOverlay(ctx, wx, wy + stackLift, wz, angle, pivotX, pivotZ);
      }
      if (cell.crow) {
        this.drawCrow(ctx, wx, wy + stackLift, wz, angle, pivotX, pivotZ, time);
      }
    }
  }

  drawSingleCellColumn(ctx, plat, cell, wx, wy, wz, angle, pivotX, pivotZ, theme, urgentSet, time) {
    const isLit = cell.lit;
    const isDoubleSealed = cell.sealLayers >= 2;
    const isEdgeArch = cell.lp === 1;

    this.draw3DBox(ctx, {
      cx: wx, cy: wy - 0.24, cz: wz,
      w: 0.96, h: plat.pillarDepth || 3.5, d: 0.96,
      angle, pivotX, pivotZ,
      topColor: theme.pillarLeft, leftColor: theme.pillarLeft, rightColor: theme.pillarRight,
      archDetail: isEdgeArch
    });

    const topPts = this.draw3DBox(ctx, {
      cx: wx, cy: wy, cz: wz,
      w: 1.0, h: 0.25, d: 1.0,
      angle, pivotX, pivotZ,
      topColor: isLit ? '#ffd65c' : isDoubleSealed ? '#222638' : '#4a5268',
      leftColor: isLit ? '#e6a324' : isDoubleSealed ? '#191d2b' : '#373e52',
      rightColor: isLit ? '#b57410' : isDoubleSealed ? '#121520' : '#282d3d',
      strokeColor: isLit ? 'rgba(255, 248, 200, 0.92)' : isDoubleSealed ? 'rgba(235, 195, 110, 0.6)' : 'rgba(18, 22, 36, 0.55)'
    });

    this.cellHitPolys.push({ cell, pts: topPts });

    const cx2 = (topPts[0].x + topPts[2].x) * 0.5;
    const cy2 = (topPts[0].y + topPts[2].y) * 0.5;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const px = cx2 + (topPts[i].x - cx2) * 0.84;
      const py = cy2 + (topPts[i].y - cy2) * 0.84;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    if (isLit) {
      const shimmer = 0.25 + 0.2 * Math.sin(time * 0.005 + cell.p + cell.q);
      ctx.fillStyle = `rgba(255, 250, 212, ${shimmer.toFixed(2)})`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 252, 220, 0.95)';
      ctx.lineWidth = 2.0;
      ctx.stroke();
    } else if (isDoubleSealed) {
      ctx.fillStyle = 'rgba(12, 15, 24, 0.35)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 200, 105, 0.78)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (urgentSet && urgentSet.has(cell)) {
      const pulse = 0.4 + 0.6 * Math.sin(time * 0.009);
      ctx.strokeStyle = `rgba(255, 215, 100, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(20, 24, 38, 0.24)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 145, 180, 0.22)';
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawElevatorShaft(ctx, plat, theme) {
    const ref = plat.cells[0];
    if (!ref) return;
    const wx = ref.lp + plat.baseY + 0.5;
    const wz = ref.lq + plat.baseY + 0.5;
    const topPos = this.project3D(wx, plat.baseY + plat.maxOffset + 0.1, wz);
    const botPos = this.project3D(wx, plat.baseY + plat.minOffset - 2.4, wz);

    ctx.save();
    ctx.strokeStyle = 'rgba(26, 33, 52, 0.34)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(topPos.x, topPos.y);
    ctx.lineTo(botPos.x, botPos.y);
    ctx.stroke();

    ctx.strokeStyle = plat.linkedId ? '#ffdf85' : theme.railColor;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(topPos.x, topPos.y);
    ctx.lineTo(botPos.x, botPos.y);
    ctx.stroke();
    ctx.restore();
  }

  drawSliderRail(ctx, plat, theme) {
    const y = plat.y - 0.34;
    let pA, pB;
    if (plat.axis === 'q') {
      const minP = Math.min(...plat.cells.map((c) => c.lp));
      const maxP = Math.max(...plat.cells.map((c) => c.lp));
      const midP = (minP + maxP + 1) * 0.5;
      const minQ = Math.min(...plat.cells.map((c) => c.lq)) + plat.minOffset - 0.15;
      const maxQ = Math.max(...plat.cells.map((c) => c.lq)) + plat.maxOffset + 1.15;
      pA = this.project3D(midP + plat.y, y, minQ + plat.y);
      pB = this.project3D(midP + plat.y, y, maxQ + plat.y);
    } else {
      const minP = Math.min(...plat.cells.map((c) => c.lp)) + plat.minOffset - 0.18;
      const maxP = Math.max(...plat.cells.map((c) => c.lp)) + plat.maxOffset + 1.18;
      const q = plat.baseQ + 0.5;
      pA = this.project3D(minP + plat.y, y, q + plat.y);
      pB = this.project3D(maxP + plat.y, y, q + plat.y);
    }

    ctx.save();
    ctx.strokeStyle = 'rgba(30, 36, 56, 0.35)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y);
    ctx.lineTo(pB.x, pB.y);
    ctx.stroke();

    ctx.strokeStyle = plat.linkedId ? '#f3c65f' : theme.railColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y);
    ctx.lineTo(pB.x, pB.y);
    ctx.stroke();
    ctx.restore();
  }

  drawMovablePlatformAccent(ctx, plat, angle, pivotX, pivotZ, theme) {
    ctx.save();
    ctx.fillStyle = plat.linkedId ? '#ffdf85' : theme.railColor;
    const effY = plat.type === 'elevator' ? plat.baseY + plat.visualOffset : plat.y;
    for (const cell of plat.cells) {
      let wx, wz;
      if (plat.type === 'elevator') {
        wx = cell.lp + plat.baseY + 0.5;
        wz = cell.lq + plat.baseY + 0.5;
      } else {
        const effP = plat.type === 'slider' && plat.axis !== 'q' ? cell.lp + plat.visualOffset : cell.p;
        const effQ = plat.type === 'slider' && plat.axis === 'q' ? cell.lq + plat.visualOffset : cell.q;
        wx = effP + plat.y + 0.5;
        wz = effQ + plat.y + 0.5;
      }
      let rx = wx, rz = wz;
      if (angle !== 0) {
        const dx = wx - pivotX;
        const dz = wz - pivotZ;
        rx = pivotX + dx * Math.cos(angle) - dz * Math.sin(angle);
        rz = pivotZ + dx * Math.sin(angle) + dz * Math.cos(angle);
      }
      const pt = this.project3D(rx, effY - 0.13, rz + 0.5);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawRuneTile(ctx, cell, wx, wy, wz, angle, pivotX, pivotZ, time) {
    const tile = cell.tile;
    const tDef = TILE_TYPES[tile.color] || TILE_TYPES[0];
    const animWx = wx + (tile.offsetP || 0);
    const animWz = wz + (tile.offsetQ || 0);
    const under = cell.underTiles || [];
    const layerStep = under.length >= 4 ? 0.11 : 0.14;
    const s = (tile.scale ?? 1) * 0.64;
    if (s <= 0.02) return;

    ctx.save();

    for (let li = 0; li < under.length; li++) {
      const uDef = TILE_TYPES[under[li].color] || TILE_TYPES[0];
      const uWy = wy + 0.14 + li * layerStep;
      this.draw3DBox(ctx, {
        cx: wx, cy: uWy, cz: wz,
        w: 0.68 - li * 0.02, h: 0.13, d: 0.68 - li * 0.02,
        angle, pivotX, pivotZ,
        topColor: uDef.sideDark,
        leftColor: uDef.fill,
        rightColor: uDef.sideDark,
        strokeColor: 'rgba(255, 245, 220, 0.35)'
      });
    }

    ctx.globalAlpha = tile.alpha ?? 1;
    const stackLift = under.length * layerStep;
    const pressDip = (tile.pressDip || 0) * 0.055;
    const animWy = wy + 0.16 + stackLift - pressDip + (tile.dropOffset || 0);

    const topPts = this.draw3DBox(ctx, {
      cx: animWx, cy: animWy, cz: animWz,
      w: s, h: 0.16 * (tile.scale ?? 1), d: s,
      angle, pivotX, pivotZ,
      topColor: tile.special === 'totem' ? '#f7d57e' : tDef.fill,
      leftColor: tile.special === 'totem' ? '#d4a13c' : tDef.topLight,
      rightColor: tile.special === 'totem' ? '#9e701d' : tDef.sideDark,
      strokeColor: tile.pressDip > 0.05 ? 'rgba(255, 252, 230, 0.9)' : 'rgba(255, 255, 255, 0.42)'
    });
    this.cellHitPolys.push({ cell, pts: topPts });

    const centerX = (topPts[0].x + topPts[2].x) * 0.5;
    const centerY = (topPts[0].y + topPts[2].y) * 0.5;

    const sheenGrad = ctx.createLinearGradient(topPts[0].x, topPts[0].y, topPts[2].x, topPts[2].y);
    sheenGrad.addColorStop(0, tile.pressDip > 0.05 ? 'rgba(255, 255, 245, 0.52)' : 'rgba(255, 255, 255, 0.32)');
    sheenGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.08)');
    sheenGrad.addColorStop(1, 'rgba(0, 0, 0, 0.06)');

    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const px = centerX + (topPts[i].x - centerX) * 0.84;
      const py = centerY + (topPts[i].y - centerY) * 0.84;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = sheenGrad;
    ctx.fill();

    if (tile.special && (tile.scale ?? 1) > 0.2) {
      this.drawFloating3DSkill(ctx, tile.special, centerX, centerY, this.tileSize * (tile.scale ?? 1), tDef, time);
    }

    if (under.length > 0 && (tile.scale ?? 1) > 0.7) {
      const bx = topPts[1].x - 2;
      const by = topPts[1].y - 1;
      ctx.fillStyle = '#232a40';
      ctx.strokeStyle = '#ffd985';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(bx, by, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5d6';
      ctx.font = '700 9px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${under.length + 1}`, bx, by + 0.5);
    }

    ctx.restore();
  }

  drawFloating3DSkill(ctx, special, x, y, ts, tDef, time) {
    const sc = ts / 48;
    const bob = Math.sin(time * 0.0048 + x * 0.02) * 4.5 * sc;
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.0075);

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = 'rgba(18, 22, 38, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 13 * sc, 7.5 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    const baseGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22 * sc);
    baseGlow.addColorStop(0, 'rgba(255, 245, 180, 0.72)');
    baseGlow.addColorStop(0.55, 'rgba(255, 210, 95, 0.25)');
    baseGlow.addColorStop(1, 'rgba(255, 210, 95, 0)');
    ctx.fillStyle = baseGlow;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 * sc, 13 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    const liftY = (special === 'totem' ? 24 : special === 'bell' ? 20 : 18) * sc - bob;
    const beamGrad = ctx.createLinearGradient(0, 0, 0, -liftY);
    beamGrad.addColorStop(0, 'rgba(255, 244, 188, 0.42)');
    beamGrad.addColorStop(1, 'rgba(255, 244, 188, 0.02)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(-8 * sc, 0);
    ctx.lineTo(8 * sc, 0);
    ctx.lineTo(4 * sc, -liftY);
    ctx.lineTo(-4 * sc, -liftY);
    ctx.closePath();
    ctx.fill();

    ctx.translate(0, -liftY);

    if (special === 'prism_p' || special === 'prism_q') {
      const axisAngle = special === 'prism_p' ? Math.atan2(SIN30, COS30) : Math.atan2(SIN30, -COS30);
      ctx.save();
      ctx.rotate(axisAngle);

      const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 24 * sc);
      aura.addColorStop(0, 'rgba(255, 250, 210, 0.85)');
      aura.addColorStop(0.6, 'rgba(255, 206, 84, 0.25)');
      aura.addColorStop(1, 'rgba(255, 206, 84, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0, 0, 24 * sc, 0, Math.PI * 2); ctx.fill();

      const len = 17 * sc;
      const wid = 7.5 * sc;
      ctx.fillStyle = '#fffdf0';
      ctx.beginPath();
      ctx.moveTo(-len, 0); ctx.lineTo(0, -wid); ctx.lineTo(len, 0); ctx.lineTo(0, 0);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = tDef.topLight || '#ffd666';
      ctx.beginPath();
      ctx.moveTo(-len, 0); ctx.lineTo(0, wid); ctx.lineTo(len, 0); ctx.lineTo(0, 0);
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#fff9d6';
      ctx.lineWidth = 1.5 * sc;
      ctx.beginPath();
      ctx.moveTo(-len, 0); ctx.lineTo(0, -wid); ctx.lineTo(len, 0); ctx.lineTo(0, wid);
      ctx.closePath(); ctx.stroke();

      const tipOff = (21 + pulse * 4) * sc;
      ctx.strokeStyle = `rgba(255, 252, 224, ${(0.75 + pulse * 0.25).toFixed(2)})`;
      ctx.lineWidth = 2.2 * sc;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * (tipOff - 4 * sc), -4.5 * sc);
        ctx.lineTo(dir * tipOff, 0);
        ctx.lineTo(dir * (tipOff - 4 * sc), 4.5 * sc);
        ctx.stroke();
      }
      ctx.restore();
    } else if (special === 'bell') {
      const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 25 * sc);
      aura.addColorStop(0, 'rgba(255, 242, 175, 0.9)');
      aura.addColorStop(0.55, 'rgba(255, 196, 70, 0.3)');
      aura.addColorStop(1, 'rgba(255, 196, 70, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0, 0, 25 * sc, 0, Math.PI * 2); ctx.fill();

      const spin = time * 0.0032;
      ctx.save();
      ctx.rotate(spin);
      ctx.strokeStyle = 'rgba(255, 245, 190, 0.9)';
      ctx.lineWidth = 1.9 * sc;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15.5 * sc, 6.2 * sc, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(-spin * 0.85);
      ctx.strokeStyle = 'rgba(130, 242, 230, 0.85)';
      ctx.lineWidth = 1.6 * sc;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14.5 * sc, 5.8 * sc, -0.45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#ffe58c';
      ctx.beginPath();
      ctx.arc(0, -2 * sc, 8.2 * sc, Math.PI, 0);
      ctx.lineTo(10.5 * sc, 6.5 * sc);
      ctx.lineTo(-10.5 * sc, 6.5 * sc);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fffbe0';
      ctx.beginPath();
      ctx.arc(-1.5 * sc, -2 * sc, 6.8 * sc, Math.PI, Math.PI * 1.55);
      ctx.lineTo(-1.5 * sc, 6 * sc);
      ctx.lineTo(-8.5 * sc, 6 * sc);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2 * sc;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 8 * sc, 2.8 * sc, 0, Math.PI * 2);
      ctx.fill();
    } else if (special === 'totem') {
      const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 30 * sc);
      aura.addColorStop(0, 'rgba(255, 250, 210, 0.95)');
      aura.addColorStop(0.5, 'rgba(255, 200, 75, 0.35)');
      aura.addColorStop(1, 'rgba(255, 200, 75, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0, 0, 30 * sc, 0, Math.PI * 2); ctx.fill();

      const spin = time * 0.0026;
      ctx.strokeStyle = 'rgba(255, 245, 190, 0.85)';
      ctx.lineWidth = 1.6 * sc;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18 * sc, 7.5 * sc, Math.sin(spin) * 0.35, 0, Math.PI * 2);
      ctx.stroke();

      const wScale = 0.72 + 0.28 * Math.abs(Math.cos(spin));
      const hTop = 16.5 * sc;
      const hBot = 14.5 * sc;
      const rad = 11.5 * sc;

      ctx.fillStyle = '#fffdf0';
      ctx.beginPath(); ctx.moveTo(0, -hTop); ctx.lineTo(-rad, 0); ctx.lineTo(0, 2 * sc); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f5cf6e';
      ctx.beginPath(); ctx.moveTo(0, hBot); ctx.lineTo(-rad, 0); ctx.lineTo(0, 2 * sc); ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#ffd86b';
      ctx.beginPath(); ctx.moveTo(0, -hTop); ctx.lineTo(rad * wScale, 0); ctx.lineTo(0, 2 * sc); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#cf8d1c';
      ctx.beginPath(); ctx.moveTo(0, hBot); ctx.lineTo(rad * wScale, 0); ctx.lineTo(0, 2 * sc); ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -6.5 * sc); ctx.lineTo(4.2 * sc, 0); ctx.lineTo(0, 6.5 * sc); ctx.lineTo(-4.2 * sc, 0);
      ctx.closePath(); ctx.fill();

      for (let i = 0; i < 4; i++) {
        const a = spin * 1.4 + (i * Math.PI) / 2;
        const ox = Math.cos(a) * 18 * sc;
        const oy = Math.sin(a) * 7.5 * sc;
        ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#7ff5e3';
        ctx.beginPath(); ctx.arc(ox, oy, 2.3 * sc, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.restore();
  }

  drawLockOverlay(ctx, wx, wy, wz, angle, pivotX, pivotZ) {
    let rx = wx, rz = wz;
    if (angle !== 0) {
      const dx = wx - pivotX;
      const dz = wz - pivotZ;
      rx = pivotX + dx * Math.cos(angle) - dz * Math.sin(angle);
      rz = pivotZ + dx * Math.sin(angle) + dz * Math.cos(angle);
    }
    const c = this.project3D(rx, wy + 0.22, rz);
    const r = this.tileSize * 0.35;

    ctx.save();
    ctx.strokeStyle = '#f5d996';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(c.x - r * COS30, c.y - r * 0.5);
    ctx.lineTo(c.x + r * COS30, c.y + r * 0.5);
    ctx.moveTo(c.x + r * COS30, c.y - r * 0.5);
    ctx.lineTo(c.x - r * COS30, c.y + r * 0.5);
    ctx.stroke();

    ctx.fillStyle = '#2d3654';
    ctx.strokeStyle = '#ffd985';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y - 6); ctx.lineTo(c.x + 6, c.y); ctx.lineTo(c.x, c.y + 6); ctx.lineTo(c.x - 6, c.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawCrow(ctx, wx, wy, wz, angle, pivotX, pivotZ, time) {
    let rx = wx, rz = wz;
    if (angle !== 0) {
      const dx = wx - pivotX;
      const dz = wz - pivotZ;
      rx = pivotX + dx * Math.cos(angle) - dz * Math.sin(angle);
      rz = pivotZ + dx * Math.sin(angle) + dz * Math.cos(angle);
    }
    const pos = this.project3D(rx, wy + 0.18, rz);
    const bob = Math.sin(time * 0.005) * 2;
    const sc = this.tileSize / 52;

    ctx.save();
    ctx.translate(pos.x, pos.y + bob);
    ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(15, 18, 30, 0.35)';
    ctx.beginPath(); ctx.ellipse(0, 2 - bob, 13, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e2236';
    ctx.beginPath(); ctx.moveTo(-10, 2); ctx.lineTo(-7, -21); ctx.quadraticCurveTo(0, -30, 8, -21); ctx.lineTo(11, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2b857';
    ctx.beginPath(); ctx.moveTo(-7, -20); ctx.lineTo(-16, -16); ctx.lineTo(-6, -13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff9eb';
    ctx.beginPath(); ctx.arc(-3.5, -19.5, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  drawShrinePedestal(ctx, engine) {
    const s = engine.shrine;
    const theme = engine.config.theme;
    const wx = s.p + s.y + 0.5;
    const wz = s.q + s.y + 0.5;

    this.draw3DBox(ctx, {
      cx: wx, cy: s.y - 0.24, cz: wz, w: 0.96, h: 7.5, d: 0.96,
      topColor: theme.pillarLeft, leftColor: theme.pillarLeft, rightColor: theme.pillarRight, archDetail: true
    });
    this.draw3DBox(ctx, {
      cx: wx, cy: s.y, cz: wz, w: 1.0, h: 0.25, d: 1.0,
      topColor: '#ffd966', leftColor: '#e6a324', rightColor: '#b57410', strokeColor: 'rgba(255, 250, 210, 0.9)'
    });
    this.draw3DBox(ctx, {
      cx: wx, cy: s.y + 0.14, cz: wz, w: 0.66, h: 0.14, d: 0.66,
      topColor: '#fff8d4', leftColor: '#f5c75d', rightColor: '#cf9224'
    });
  }

  drawShrineCrystal(ctx, engine, state, time) {
    const s = engine.shrine;
    const pos = this.projectPQ(s.p + 0.5, s.q + 0.5, 0.18, s.y);
    const bob = Math.sin(time * 0.0028) * 4.5;
    const sc = this.tileSize / 52;
    const noteBounce = state.shrinePulse && state.shrinePulse.life > 0 ? 1 + state.shrinePulse.life * 0.22 : 1.0;
    const bloom = (state.phase === 'victory' ? 1.45 : 1.0) * noteBounce;

    this.shrineHitbox = { x: pos.x, y: pos.y - 18 * sc, radius: 30 * sc };

    ctx.save();
    ctx.translate(pos.x, pos.y - 24 * sc + bob);
    ctx.scale(sc * bloom, sc * bloom);

    if (state.shrinePulse && state.shrinePulse.life > 0.02) {
      const spA = state.shrinePulse.life;
      ctx.save();
      ctx.globalAlpha = spA * 0.75;
      ctx.strokeStyle = state.shrinePulse.color || '#ffe89c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 18 + (1 - spA) * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 36);
    halo.addColorStop(0, 'rgba(255, 240, 185, 0.85)');
    halo.addColorStop(0.5, 'rgba(245, 195, 90, 0.26)');
    halo.addColorStop(1, 'rgba(245, 195, 90, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();

    const ringT = (time * 0.0007) % 1;
    ctx.strokeStyle = `rgba(255, 236, 178, ${(1 - ringT) * 0.55})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, 13 + ringT * 26, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = '#fff9e6';
    ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(12, 0); ctx.lineTo(0, 17); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f0bc54';
    ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(12, 0); ctx.lineTo(0, 17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(4.5, 0); ctx.lineTo(0, 6); ctx.lineTo(-4.5, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  drawTravelerPlinth(ctx, engine) {
    const t = engine.traveler;
    const theme = engine.config.theme;
    const wx = t.p + t.y + 0.5;
    const wz = t.q + t.y + 0.5;

    this.draw3DBox(ctx, {
      cx: wx, cy: t.y - 0.24, cz: wz, w: 0.96, h: 4.5, d: 0.96,
      topColor: theme.pillarLeft, leftColor: theme.pillarLeft, rightColor: theme.pillarRight
    });
    this.draw3DBox(ctx, {
      cx: wx, cy: t.y, cz: wz, w: 1.0, h: 0.25, d: 1.0,
      topColor: '#ffd966', leftColor: '#e6a324', rightColor: '#b57410', strokeColor: 'rgba(255, 250, 210, 0.9)'
    });
  }

  drawGoldenRoadRibbons(ctx, engine, state, time) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 0.0055);
    const guideSet = state.activeTool === 'guide' ? engine.getTravelerReachableMap() : null;

    ctx.save();
    for (const cell of engine.grid.values()) {
      if (!cell.lit || cell.underTiles.length > 0) continue;

      const nq = engine.getCell(cell.p, cell.q + 1);
      if (nq && nq.lit && nq.underTiles.length === 0) {
        const a = this.projectPQ(cell.p + 0.16, cell.q + 1, 0.02);
        const b = this.projectPQ(cell.p + 0.84, cell.q + 1, 0.02);
        ctx.strokeStyle = `rgba(255, 244, 170, ${(0.7 + pulse * 0.3).toFixed(2)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      const np = engine.getCell(cell.p + 1, cell.q);
      if (np && np.lit && np.underTiles.length === 0) {
        const a = this.projectPQ(cell.p + 1, cell.q + 0.16, 0.02);
        const b = this.projectPQ(cell.p + 1, cell.q + 0.84, 0.02);
        ctx.strokeStyle = `rgba(255, 244, 170, ${(0.7 + pulse * 0.3).toFixed(2)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }

      if (guideSet && guideSet.has(cell)) {
        const p0 = this.projectPQ(cell.p + 0.04, cell.q + 0.04, 0.04);
        const p1 = this.projectPQ(cell.p + 0.96, cell.q + 0.04, 0.04);
        const p2 = this.projectPQ(cell.p + 0.96, cell.q + 0.96, 0.04);
        const p3 = this.projectPQ(cell.p + 0.04, cell.q + 0.96, 0.04);
        ctx.strokeStyle = `rgba(255, 252, 224, ${(0.65 + pulse * 0.35).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y);
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  getTravelerScreenPos(engine, state) {
    if (state.travelerWalk && state.travelerWalk.active) {
      return this.projectPQ(
        state.travelerWalk.curP + 0.5,
        state.travelerWalk.curQ + 0.5,
        0.18 + state.travelerWalk.hopLift
      );
    }

    const cell = engine.travelerCell;
    if (cell) {
      const plat = engine.getPlatform(cell.platformId);
      if (plat) {
        let wx, wy, wz;
        if (plat.type === 'elevator') {
          wx = cell.lp + plat.baseY + 0.5;
          wz = cell.lq + plat.baseY + 0.5;
          wy = plat.baseY + plat.visualOffset;
        } else {
          const effP = plat.type === 'slider' && plat.axis !== 'q' ? cell.lp + plat.visualOffset : cell.p;
          const effQ = plat.type === 'slider' && plat.axis === 'q' ? cell.lq + plat.visualOffset : cell.q;
          wx = effP + plat.y + 0.5;
          wy = plat.y;
          wz = effQ + plat.y + 0.5;
        }
        if (plat.type === 'rotator' && plat.visualAngle !== 0) {
          const pivotX = plat.centerP + plat.y + 0.5;
          const pivotZ = plat.centerQ + plat.y + 0.5;
          const dx = wx - pivotX;
          const dz = wz - pivotZ;
          const cosA = Math.cos(plat.visualAngle);
          const sinA = Math.sin(plat.visualAngle);
          wx = pivotX + dx * cosA - dz * sinA;
          wz = pivotZ + dx * sinA + dz * cosA;
        }
        return this.project3D(wx, wy + 0.18, wz);
      }
      return this.projectPQ(cell.p + 0.5, cell.q + 0.5, 0.18, cell.y);
    }

    return this.projectPQ(engine.traveler.p + 0.5, engine.traveler.q + 0.5, 0.04, engine.traveler.y);
  }

  drawTraveler(ctx, engine, state, time) {
    const pos = this.getTravelerScreenPos(engine, state);
    const sc = this.tileSize / 52;
    const hopLift = state.travelerWalk?.active ? state.travelerWalk.hopLift : 0;
    const greetHop = state.travelerGreet > 0 ? Math.sin(state.travelerGreet * Math.PI) * 14 * sc : 0;
    const idleBob = state.travelerWalk?.active ? 0 : Math.sin(time * 0.004) * 1.8;

    this.travelerHitbox = { x: pos.x, y: pos.y - 24 * sc, radius: 22 * sc };

    ctx.save();
    ctx.translate(pos.x, pos.y + idleBob - greetHop);
    ctx.scale(sc, sc);

    if (state.activeTool === 'guide') {
      const p = 0.5 + 0.5 * Math.sin(time * 0.008);
      ctx.strokeStyle = `rgba(255, 240, 165, ${(0.55 + p * 0.45).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 1, 18 + p * 4, 10 + p * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(25, 32, 52, 0.34)';
    ctx.beginPath(); ctx.ellipse(0, 2 - idleBob + greetHop / sc + hopLift * 26, 10.5, 5.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#252c41'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-2.5, -2); ctx.lineTo(-2.5, 2); ctx.moveTo(2.5, -2); ctx.lineTo(2.5, 2); ctx.stroke();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(0, -24); ctx.lineTo(10, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e7dfd4';
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(10, -2); ctx.lineTo(1, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#28304a';
    ctx.beginPath(); ctx.arc(0, -25.5, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-5, -27.5); ctx.lineTo(0, -44); ctx.lineTo(5, -27.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#eae2d8';
    ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(5, -27.5); ctx.lineTo(0.5, -27.5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  drawIllusionSeams(ctx, engine, time) {
    const pulse = 0.35 + 0.32 * Math.sin(time * 0.0035);
    ctx.save();
    ctx.strokeStyle = `rgba(255, 232, 165, ${pulse.toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    for (const cell of engine.grid.values()) {
      const nq = engine.getCell(cell.p, cell.q + 1);
      if (nq && nq.y !== cell.y) {
        const a = this.projectPQ(cell.p, cell.q + 1);
        const b = this.projectPQ(cell.p + 1, cell.q + 1);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      const np = engine.getCell(cell.p + 1, cell.q);
      if (np && np.y !== cell.y) {
        const a = this.projectPQ(cell.p + 1, cell.q);
        const b = this.projectPQ(cell.p + 1, cell.q + 1);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawPortalLinks(ctx, engine, state, time) {
    const groups = new Map();
    for (const cell of engine.grid.values()) {
      if (cell.portal) {
        if (!groups.has(cell.portal)) groups.set(cell.portal, []);
        groups.get(cell.portal).push(cell);
      }
    }
    if (groups.size === 0) return;

    const palette = {
      A: { ring: '#7ff5e3', glow: 'rgba(110, 240, 220, 0.45)' },
      B: { ring: '#f7b2e6', glow: 'rgba(247, 178, 230, 0.45)' },
      C: { ring: '#ffe078', glow: 'rgba(255, 224, 120, 0.48)' }
    };
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.005);

    for (const [key, pair] of groups.entries()) {
      const col = palette[key] || palette.A;
      for (const c of pair) {
        const lift = 0.06 + (c.underTiles ? c.underTiles.length : 0) * 0.14;
        const pos = this.projectPQ(c.p + 0.5, c.q + 0.5, lift, c.y);
        ctx.save();
        ctx.strokeStyle = col.ring;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y, this.tileSize * (0.42 + pulse * 0.05), this.tileSize * (0.25 + pulse * 0.03), 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = col.ring;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y + this.tileSize * 0.25, 3.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (pair.length >= 2) {
        const a = this.projectPQ(pair[0].p + 0.5, pair[0].q + 0.5, 0.18, pair[0].y);
        const b = this.projectPQ(pair[1].p + 0.5, pair[1].q + 0.5, 0.18, pair[1].y);
        const isSel = state.selectedCell && (state.selectedCell === pair[0] || state.selectedCell === pair[1]);
        const midX = (a.x + b.x) * 0.5;
        const midY = Math.min(a.y, b.y) - 34;

        ctx.save();
        ctx.strokeStyle = isSel ? col.ring : col.glow;
        ctx.lineWidth = isSel ? 2.4 : 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(midX, midY, b.x, b.y);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  drawSelectionAndHint(ctx, engine, state, time) {
    const drawDiamondOutline = (cell, color, width, dash = []) => {
      const lift = 0.17 + (cell.underTiles ? cell.underTiles.length : 0) * (cell.underTiles && cell.underTiles.length >= 4 ? 0.11 : 0.14);
      const p0 = this.projectPQ(cell.p, cell.q, lift, cell.y);
      const p1 = this.projectPQ(cell.p + 1, cell.q, lift, cell.y);
      const p2 = this.projectPQ(cell.p + 1, cell.q + 1, lift, cell.y);
      const p3 = this.projectPQ(cell.p, cell.q + 1, lift, cell.y);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    };

    if (state.activeTool === 'hammer') {
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.008);
      for (const c of engine.grid.values()) {
        if (!c.lit || c.crow || c.locked) {
          drawDiamondOutline(c, `rgba(255, 224, 110, ${(0.35 + pulse * 0.4).toFixed(2)})`, 2, [3, 3]);
        }
      }
    }

    if (state.selectedCell) {
      drawDiamondOutline(state.selectedCell, '#ffffff', 2.8);
      if (!state.activeTool) {
        for (const n of engine.getNeighbors(state.selectedCell)) {
          if (engine.canSwap(state.selectedCell, n)) {
            const isIllusion = n.y !== state.selectedCell.y;
            drawDiamondOutline(
              n,
              isIllusion ? 'rgba(255, 224, 120, 0.95)' : 'rgba(255, 255, 255, 0.55)',
              isIllusion ? 2.3 : 1.5,
              [4, 4]
            );
          }
        }
      }
    }

    if (state.hint && state.hint.type === 'swap') {
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.008);
      const col = `rgba(255, 238, 150, ${(0.55 + pulse * 0.45).toFixed(2)})`;
      drawDiamondOutline(state.hint.a, col, 3);
      drawDiamondOutline(state.hint.b, col, 3);
    }
  }

  drawMechanismHandles(ctx, engine, state, time) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.007);

    for (const plat of engine.platforms) {
      if (plat.type === 'slider') {
        const maxP = Math.max(...plat.cells.map((c) => c.lp));
        const maxQ = Math.max(...plat.cells.map((c) => c.lq));
        const p = plat.axis === 'q' ? maxP + 1.36 : maxP + 1 + plat.visualOffset + 0.36;
        const q = plat.axis === 'q' ? maxQ + plat.visualOffset + 0.5 : plat.baseQ + 0.5;
        const pos = this.projectPQ(p, q, 0.04, plat.y);
        const isHinted = state.hint && state.hint.type === 'slide' &&
          (state.hint.platformId === plat.id || state.hint.platformId === plat.linkedId);

        this.drawHandleCircle(ctx, pos.x, pos.y, 17, isHinted ? pulse : 0, plat.axis === 'q' ? 'slider_q' : 'slider', 0, !!plat.linkedId);
        this.handleHitboxes.push({ type: 'slider', axis: plat.axis || 'p', platformId: plat.id, x: pos.x, y: pos.y, radius: 26 });

        if (engine.config.id === 1 && engine.movesUsed === 0 && engine.score === 0 && state.phase === 'idle') {
          const slideAnim = (time * 0.0014) % 1;
          const ax = pos.x + 16 + slideAnim * 22 * COS30;
          const ay = pos.y + 8 + slideAnim * 22 * 0.5;
          ctx.save();
          ctx.globalAlpha = 1 - slideAnim * 0.65;
          ctx.fillStyle = '#fff5d1';
          ctx.strokeStyle = '#252c41';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ax, ay, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (plat.type === 'elevator') {
        const frontCell = plat.cells[plat.cells.length - 1];
        const wx = frontCell.lp + plat.baseY + 0.5;
        const wz = frontCell.lq + plat.baseY + 0.5;
        const effY = plat.baseY + plat.visualOffset;
        const pos = this.project3D(wx + 0.45, effY - 0.55, wz + 0.45);
        const isHinted = state.hint && state.hint.type === 'elevate' &&
          (state.hint.platformId === plat.id || state.hint.platformId === plat.linkedId);

        this.drawHandleCircle(ctx, pos.x, pos.y, 17, isHinted ? pulse : 0, 'elevator', 0, !!plat.linkedId);
        this.handleHitboxes.push({ type: 'elevator', platformId: plat.id, x: pos.x, y: pos.y, radius: 26 });
      } else if (plat.type === 'rotator') {
        const p = plat.centerP + 2.28;
        const q = plat.centerQ + 0.5;
        const pos = this.projectPQ(p, q, 0.04, plat.y);
        const isHinted = state.hint && state.hint.type === 'rotate' &&
          (state.hint.platformId === plat.id || state.hint.platformId === plat.linkedId);

        this.drawHandleCircle(
          ctx, pos.x, pos.y, 19, isHinted ? pulse : 0, 'rotator',
          plat.rotationSteps * (Math.PI / 2) + plat.visualAngle, !!plat.linkedId
        );
        this.handleHitboxes.push({ type: 'rotator', platformId: plat.id, x: pos.x, y: pos.y, radius: 28 });
      }
    }
  }

  drawHandleCircle(ctx, x, y, r, hintPulse, kind, spinAngle = 0, isLinked = false) {
    ctx.save();
    ctx.translate(x, y);

    if (hintPulse > 0) {
      ctx.strokeStyle = `rgba(255, 224, 120, ${(0.35 + hintPulse * 0.65).toFixed(2)})`;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, r + 4 + hintPulse * 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(20, 26, 44, 0.32)';
    ctx.beginPath(); ctx.arc(0, 3, r, 0, Math.PI * 2); ctx.fill();

    const grad = ctx.createLinearGradient(-r, -r, r, r);
    grad.addColorStop(0, isLinked ? '#ffe18c' : '#f7cf75');
    grad.addColorStop(1, isLinked ? '#cf881e' : '#c78524');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(255, 250, 232, 0.88)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#fffdf7';
    if (kind === 'slider') {
      for (const offset of [-5.8, 0, 5.8]) {
        ctx.beginPath(); ctx.arc(offset * COS30, offset * 0.5, 2.1, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === 'slider_q') {
      for (const offset of [-5.8, 0, 5.8]) {
        ctx.beginPath(); ctx.arc(-offset * COS30, offset * 0.5, 2.1, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === 'elevator') {
      for (const offset of [-6.2, 0, 6.2]) {
        ctx.beginPath(); ctx.arc(0, offset, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.rotate(spinAngle);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 7.5, Math.sin(a) * 7.5, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  drawEffects(ctx, state) {
    for (const b of state.beams) {
      const a = Math.max(0, Math.min(1, b.life));
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalAlpha = a * 0.45;
      ctx.strokeStyle = b.color || '#ffd978';
      ctx.lineWidth = 26 * (0.4 + 0.6 * a);
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();

      ctx.globalAlpha = a * 0.9;
      ctx.strokeStyle = '#ffe999';
      ctx.lineWidth = 12 * a;
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();

      ctx.globalAlpha = a;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4.5 * a;
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();

      const t = 1 - a;
      if (b.ox !== undefined) {
        for (const [tx, ty] of [[b.x1, b.y1], [b.x2, b.y2]]) {
          const px = b.ox + (tx - b.ox) * Math.min(1, t * 1.5);
          const py = b.oy + (ty - b.oy) * Math.min(1, t * 1.5);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(px, py, 7.5 * a, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }

    if (state.arcs) {
      for (const arc of state.arcs) {
        const a = Math.max(0, Math.min(1, arc.life));
        const midX = (arc.x1 + arc.x2) * 0.5;
        const midY = Math.min(arc.y1, arc.y2) - 38;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.globalAlpha = a * 0.5;
        ctx.strokeStyle = arc.color || '#ffd978';
        ctx.lineWidth = 9 * a;
        ctx.beginPath(); ctx.moveTo(arc.x1, arc.y1); ctx.quadraticCurveTo(midX, midY, arc.x2, arc.y2); ctx.stroke();

        ctx.globalAlpha = a;
        ctx.strokeStyle = '#fffdf0';
        ctx.lineWidth = 3 * a;
        ctx.beginPath(); ctx.moveTo(arc.x1, arc.y1); ctx.quadraticCurveTo(midX, midY, arc.x2, arc.y2); ctx.stroke();

        ctx.fillStyle = '#fff8d4';
        ctx.beginPath(); ctx.arc(arc.x2, arc.y2, 8 * a, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    for (const w of state.waves) {
      if (w.delay && w.delay > 0) continue;
      const a = Math.max(0, Math.min(1, w.life));
      ctx.save();
      ctx.globalAlpha = a * 0.45;
      ctx.strokeStyle = w.color || '#ffe596';
      ctx.lineWidth = (w.thick || 4.5) * 2.2 * a;
      ctx.beginPath();
      ctx.ellipse(w.x, w.y, w.radius, w.radius * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = a;
      ctx.strokeStyle = '#fffbe0';
      ctx.lineWidth = (w.thick || 3.4) * a;
      ctx.beginPath();
      ctx.ellipse(w.x, w.y, w.radius, w.radius * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (state.screenFlash > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 246, 204, ${(state.screenFlash * 0.28).toFixed(3)})`;
      ctx.fillRect(0, 0, platform.width, platform.height);
      ctx.restore();
    }

    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * 1.25));
      ctx.translate(pt.x, pt.y);

      if (pt.shape === 'note') {
        const s = pt.size * 0.14;
        ctx.rotate(Math.sin(pt.rot) * 0.22);
        ctx.scale(s, s);
        ctx.fillStyle = pt.color || '#fffdf0';
        ctx.strokeStyle = pt.color || '#fffdf0';
        ctx.shadowColor = pt.glow || 'rgba(255, 240, 175, 0.85)';
        ctx.shadowBlur = 10;

        if (pt.doubleNote) {
          ctx.beginPath(); ctx.ellipse(-7, 7, 5, 3.6, -0.35, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(7, 4, 5, 3.6, -0.35, 0, Math.PI * 2); ctx.fill();
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-3, 6); ctx.lineTo(-3, -11);
          ctx.moveTo(11, 3); ctx.lineTo(11, -14);
          ctx.stroke();
          ctx.lineWidth = 3.6;
          ctx.beginPath(); ctx.moveTo(-3.5, -10.5); ctx.lineTo(11.5, -13.5); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.ellipse(-2, 6, 5.2, 3.7, -0.35, 0, Math.PI * 2); ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(2.2, 5); ctx.lineTo(2.2, -13); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(2.2, -13); ctx.quadraticCurveTo(11, -9, 8.5, -1); ctx.stroke();
        }
      } else {
        ctx.fillStyle = pt.color;
        ctx.rotate(pt.rot);
        if (pt.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -pt.size); ctx.lineTo(pt.size * 0.72, 0); ctx.lineTo(0, pt.size); ctx.lineTo(-pt.size * 0.72, 0);
          ctx.closePath(); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(0, 0, pt.size * 0.58, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }

    for (const pop of state.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pop.life * 1.6);
      ctx.font = `700 ${pop.size || 16}px "PingFang SC", "Noto Sans SC", "Hiragino Kaku Gothic ProN", "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(20, 26, 44, 0.45)';
      ctx.fillText(pop.text, pop.x, pop.y + 1.5);
      ctx.fillStyle = pop.color || '#fff6d6';
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }
}
