// Core 3D-to-2D Isometric Projection Graph & Multi-Layer Match-3 Engine
// Supports: Multi-Layer Stacked Tiles (1-3 layers), Vertical Elevator Pillars (Monument Valley Y-illusion),
// Linked Dual Sliders & Linked Opposite Elevators, Rotating 3x3 Spires, Mercy RNG, 3 IAA Power-ups

let nextTileUid = 1;

export function createTile(color, special = null) {
  return {
    uid: nextTileUid++,
    color,
    special, // null | 'prism_p' | 'prism_q' | 'bell' | 'totem'
    scale: 1,
    alpha: 1,
    offsetP: 0,
    offsetQ: 0,
    dropOffset: 0
  };
}

export class GameEngine {
  constructor(levelConfig, options = {}) {
    this.loadLevel(levelConfig, options);
  }

  loadLevel(levelConfig, { failStreak = 0, openingBlessing = false } = {}) {
    this.config = levelConfig;
    this.failStreak = failStreak;
    this.movesLeft = levelConfig.moves + (openingBlessing ? 2 : 0);
    this.initialMoves = this.movesLeft;
    this.movesUsed = 0;
    this.reviveCount = 0;
    this.score = 0;
    this.illusionMatches = 0;
    this.colorCount = levelConfig.colorCount;
    this.gravityDir = levelConfig.gravityDir || 1; // +1 normal (down-left +q), -1 reverse gravity (floats up-right -q!)
    this.traveler = { ...levelConfig.traveler };
    this.travelerCell = null; // null = standing on starting plinth; otherwise the lit cell the Traveler currently stands on!
    this.shrine = { ...levelConfig.shrine };

    this.platforms = levelConfig.platforms.map((pDef) => ({
      ...pDef,
      baseY: pDef.y,
      offset: pDef.initialOffset || 0,
      visualOffset: pDef.initialOffset || 0,
      rotationSteps: 0,
      visualAngle: 0,
      cells: pDef.cells.map((cDef, idx) => {
        const underTiles = Array.isArray(cDef.underColors)
          ? cDef.underColors.map((col) => createTile(col, null))
          : [];
        const sealLayers = cDef.lit ? 0 : Math.max(1, (cDef.sealLayers || 1));
        return {
          id: `${pDef.id}_${idx}`,
          platformId: pDef.id,
          lp: cDef.lp,
          lq: cDef.lq,
          p: cDef.lp,
          q: cDef.lq,
          y: pDef.y,
          portal: cDef.portal || null, // null | 'A' | 'B' — Monument Valley warp portal!
          underTiles,
          sealLayers,
          maxSealLayers: sealLayers,
          lit: sealLayers <= 0 && underTiles.length === 0,
          locked: !!cDef.locked,
          crow: !!cDef.crow,
          tile: createTile(cDef.color, cDef.special || null)
        };
      })
    }));

    this.rebuildProjectionGrid();

    if (openingBlessing) {
      this.grantBonusSpecial('prism_q');
    }
  }

  // Total remaining clears needed to turn this stone golden
  getCellRemainingLayers(cell) {
    return (cell.underTiles ? cell.underTiles.length : 0) + (cell.lit ? 0 : Math.max(1, cell.sealLayers));
  }

  grantBonusSpecial(specialType = 'prism_q') {
    const candidates = this.allCells.filter(
      (c) => c.tile && !c.tile.special && !c.locked && !c.crow && !c.lit
    );
    const pool = candidates.length > 0
      ? candidates
      : this.allCells.filter((c) => c.tile && !c.tile.special && !c.locked && !c.crow);
    if (pool.length === 0) return null;

    const chosen = pool[Math.floor(pool.length / 2)];
    chosen.tile.special = specialType;
    return chosen;
  }

  // Exact orthographic Monument Valley projection:
  // - slider along 'p': p = lp + offset, q = lq, y = baseY
  // - elevator along 'y': 3D (x, z) stays fixed while y = baseY + offset => (p, q) = (lp - offset, lq - offset)!
  rebuildProjectionGrid() {
    this.grid = new Map();
    this.allCells = [];

    for (const plat of this.platforms) {
      const curY = plat.type === 'elevator' ? plat.baseY + plat.offset : plat.baseY;
      plat.y = curY;

      for (const cell of plat.cells) {
        if (plat.type === 'slider') {
          cell.p = cell.lp + (plat.axis === 'p' ? plat.offset : 0);
          cell.q = cell.lq + (plat.axis === 'q' ? plat.offset : 0);
        } else if (plat.type === 'elevator') {
          cell.p = cell.lp - plat.offset;
          cell.q = cell.lq - plat.offset;
        } else {
          cell.p = cell.lp;
          cell.q = cell.lq;
        }
        cell.y = curY;
        this.allCells.push(cell);

        const key = `${cell.p},${cell.q}`;
        const existing = this.grid.get(key);
        if (!existing || cell.y > existing.y) {
          this.grid.set(key, cell);
        }
      }
    }
  }

  getPlatform(id) {
    return this.platforms.find((p) => p.id === id) || null;
  }

  getCell(p, q) {
    return this.grid.get(`${p},${q}`) || null;
  }

  getPortalPartner(cell) {
    if (!cell || !cell.portal) return null;
    for (const c of this.grid.values()) {
      if (c !== cell && c.portal === cell.portal) return c;
    }
    return null;
  }

  getNeighbors(cell) {
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const res = [];
    for (const [dp, dq] of dirs) {
      const n = this.getCell(cell.p + dp, cell.q + dq);
      if (n) res.push(n);
    }
    // Monument Valley Portal Link: linked portal cells act as direct neighbors for swapping & walking!
    const partner = this.getPortalPartner(cell);
    if (partner && !res.includes(partner)) {
      res.push(partner);
    }
    return res;
  }

  areAdjacent(a, b) {
    if (!a || !b || a === b) return false;
    if (a.portal && b.portal && a.portal === b.portal) return true;
    return Math.abs(a.p - b.p) + Math.abs(a.q - b.q) === 1;
  }

  canSwap(a, b) {
    if (!this.areAdjacent(a, b)) return false;
    if (!a.tile || !b.tile) return false;
    if (a.locked || b.locked || a.crow || b.crow) return false;
    return true;
  }

  // Unified plan for both Sliders and Vertical Elevators (including linked opposite pairs!)
  getLinkedMovePlan(platformId, delta) {
    const plat = this.getPlatform(platformId);
    if (!plat || (plat.type !== 'slider' && plat.type !== 'elevator')) return null;

    const plan = [{ plat, delta }];
    if (plat.linkedId) {
      const partner = this.getPlatform(plat.linkedId);
      if (partner && (partner.type === 'slider' || partner.type === 'elevator')) {
        plan.push({ plat: partner, delta: delta * (plat.linkedScale || -1) });
      }
    }

    for (const item of plan) {
      const next = item.plat.offset + item.delta;
      if (next < item.plat.minOffset || next > item.plat.maxOffset) return null;
    }
    return plan;
  }

  canSlide(platformId, delta) {
    return !!this.getLinkedMovePlan(platformId, delta);
  }

  commitSlide(platformId, delta) {
    const plan = this.getLinkedMovePlan(platformId, delta);
    if (!plan) return false;
    for (const { plat, delta: d } of plan) {
      plat.offset += d;
      plat.visualOffset = plat.offset;
    }
    this.rebuildProjectionGrid();
    return true;
  }

  getLinkedRotatePlan(platformId, dir) {
    const plat = this.getPlatform(platformId);
    if (!plat || plat.type !== 'rotator') return null;
    const plan = [{ plat, dir }];
    if (plat.linkedId) {
      const partner = this.getPlatform(plat.linkedId);
      if (partner && partner.type === 'rotator') {
        plan.push({ plat: partner, dir: dir * (plat.linkedScale || -1) });
      }
    }
    return plan;
  }

  commitRotate(platformId, dir) {
    const plan = this.getLinkedRotatePlan(platformId, dir);
    if (!plan) return false;
    for (const { plat, dir: d } of plan) {
      const cx = plat.centerP;
      const cz = plat.centerQ;
      for (const cell of plat.cells) {
        const dp = cell.lp - cx;
        const dq = cell.lq - cz;
        const ndp = d > 0 ? -dq : dq;
        const ndq = d > 0 ? dp : -dp;
        cell.lp = cx + ndp;
        cell.lq = cz + ndq;
        if (cell.tile && cell.tile.special === 'prism_p') cell.tile.special = 'prism_q';
        else if (cell.tile && cell.tile.special === 'prism_q') cell.tile.special = 'prism_p';
      }
      plat.rotationSteps = (plat.rotationSteps + d + 4) % 4;
      plat.visualAngle = 0;
    }
    this.rebuildProjectionGrid();
    return true;
  }

  swapTiles(a, b) {
    const tmp = a.tile;
    a.tile = b.tile;
    b.tile = tmp;
  }

  // Star Hammer smashes ALL stacked layers, locks, crows, and lights the bedrock gold!
  applyStarHammer(cell) {
    if (!cell) return false;
    cell.locked = false;
    cell.crow = false;
    cell.underTiles = [];
    cell.sealLayers = 0;
    cell.lit = true;
    return true;
  }

  findMatches(preferredPivotCells = []) {
    const pRuns = [];
    const qRuns = [];

    let minP = Infinity, maxP = -Infinity, minQ = Infinity, maxQ = -Infinity;
    for (const cell of this.grid.values()) {
      if (cell.p < minP) minP = cell.p;
      if (cell.p > maxP) maxP = cell.p;
      if (cell.q < minQ) minQ = cell.q;
      if (cell.q > maxQ) maxQ = cell.q;
    }

    for (let q = minQ; q <= maxQ; q++) {
      let run = [];
      for (let p = minP; p <= maxP + 1; p++) {
        const cell = this.getCell(p, q);
        const valid = cell && cell.tile && cell.tile.special !== 'totem';
        if (valid && (run.length === 0 || run[0].tile.color === cell.tile.color)) {
          run.push(cell);
        } else {
          if (run.length >= 3) pRuns.push([...run]);
          run = valid ? [cell] : [];
        }
      }
    }

    for (let p = minP; p <= maxP; p++) {
      let run = [];
      for (let q = minQ; q <= maxQ + 1; q++) {
        const cell = this.getCell(p, q);
        const valid = cell && cell.tile && cell.tile.special !== 'totem';
        if (valid && (run.length === 0 || run[0].tile.color === cell.tile.color)) {
          run.push(cell);
        } else {
          if (run.length >= 3) qRuns.push([...run]);
          run = valid ? [cell] : [];
        }
      }
    }

    if (pRuns.length === 0 && qRuns.length === 0) {
      return { cells: new Set(), groups: [], spawns: [], hasIllusionSeam: false };
    }

    const allRuns = [
      ...pRuns.map((cells) => ({ axis: 'p', cells, color: cells[0].tile.color })),
      ...qRuns.map((cells) => ({ axis: 'q', cells, color: cells[0].tile.color }))
    ];

    const visited = new Array(allRuns.length).fill(false);
    const groups = [];

    for (let i = 0; i < allRuns.length; i++) {
      if (visited[i]) continue;
      const queue = [i];
      visited[i] = true;
      const clusterRuns = [];
      const cellSet = new Set();

      while (queue.length > 0) {
        const cur = queue.shift();
        const r = allRuns[cur];
        clusterRuns.push(r);
        r.cells.forEach((c) => cellSet.add(c));

        for (let j = 0; j < allRuns.length; j++) {
          if (visited[j] || allRuns[j].color !== r.color) continue;
          if (allRuns[j].cells.some((c) => cellSet.has(c))) {
            visited[j] = true;
            queue.push(j);
          }
        }
      }

      const cellsArr = Array.from(cellSet);
      const yLevels = new Set(cellsArr.map((c) => c.y));
      const hasIllusion = yLevels.size > 1;
      const hasP = clusterRuns.some((r) => r.axis === 'p');
      const hasQ = clusterRuns.some((r) => r.axis === 'q');
      const maxLen = Math.max(...clusterRuns.map((r) => r.cells.length));

      let spawnSpecial = null;
      if (maxLen >= 5) {
        spawnSpecial = 'totem';
      } else if (hasP && hasQ && cellsArr.length >= 5) {
        spawnSpecial = 'bell';
      } else if (maxLen === 4) {
        const longRun = clusterRuns.find((r) => r.cells.length === 4);
        spawnSpecial = longRun.axis === 'q' ? 'prism_q' : 'prism_p';
      }

      let pivot = null;
      if (spawnSpecial) {
        pivot = preferredPivotCells.find((c) => cellSet.has(c)) || cellsArr[Math.floor(cellsArr.length / 2)];
      }

      groups.push({ color: clusterRuns[0].color, cells: cellsArr, hasIllusion, spawnSpecial, pivot });
    }

    const totalCells = new Set();
    const spawns = [];
    let hasIllusionSeam = false;
    for (const g of groups) {
      g.cells.forEach((c) => totalCells.add(c));
      if (g.hasIllusion) hasIllusionSeam = true;
      if (g.spawnSpecial && g.pivot) {
        spawns.push({ cell: g.pivot, color: g.color, special: g.spawnSpecial });
      }
    }

    return { cells: totalCells, groups, spawns, hasIllusionSeam };
  }

  expandSpecialClears(initialCells, extraTrigger = null) {
    const toClear = new Set(initialCells);
    const triggeredSpecials = [];
    const processedSpecials = new Set();
    const queue = Array.from(initialCells);

    if (extraTrigger) {
      const { a, b } = extraTrigger;
      const sa = a.tile?.special;
      const sb = b.tile?.special;

      if (sa === 'totem' && sb === 'totem') {
        triggeredSpecials.push({ type: 'totem_burst', cell: a, color: 2 });
        for (const c of this.grid.values()) toClear.add(c);
      } else if (sa === 'totem' || sb === 'totem') {
        const totemCell = sa === 'totem' ? a : b;
        const otherCell = sa === 'totem' ? b : a;
        const targetColor = otherCell.tile.color;
        toClear.add(totemCell);
        toClear.add(otherCell);
        processedSpecials.add(totemCell);
        triggeredSpecials.push({ type: 'totem', cell: totemCell, color: targetColor });
        for (const c of this.grid.values()) {
          if (c.tile && c.tile.color === targetColor) {
            toClear.add(c);
            queue.push(c);
          }
        }
      } else if (sa && sb) {
        toClear.add(a);
        toClear.add(b);
        processedSpecials.add(a);
        processedSpecials.add(b);
        triggeredSpecials.push({ type: 'cross_beam', cell: a, color: a.tile.color });
        for (const c of this.grid.values()) {
          if (Math.abs(c.p - a.p) <= 1 || Math.abs(c.q - a.q) <= 1) {
            toClear.add(c);
            queue.push(c);
          }
        }
      }
    }

    while (queue.length > 0) {
      const cell = queue.shift();
      if (!cell || !cell.tile || !cell.tile.special || processedSpecials.has(cell)) continue;
      processedSpecials.add(cell);
      const sp = cell.tile.special;
      triggeredSpecials.push({ type: sp, cell, color: cell.tile.color });

      if (sp === 'prism_p') {
        for (const c of this.grid.values()) {
          if (c.q === cell.q && !toClear.has(c)) { toClear.add(c); queue.push(c); }
        }
      } else if (sp === 'prism_q') {
        for (const c of this.grid.values()) {
          if (c.p === cell.p && !toClear.has(c)) { toClear.add(c); queue.push(c); }
        }
      } else if (sp === 'bell') {
        for (const c of this.grid.values()) {
          if (Math.abs(c.p - cell.p) <= 1 && Math.abs(c.q - cell.q) <= 1 && !toClear.has(c)) {
            toClear.add(c); queue.push(c);
          }
        }
      } else if (sp === 'totem') {
        const counts = new Map();
        for (const c of this.grid.values()) {
          if (c.tile && c.tile.special !== 'totem') {
            counts.set(c.tile.color, (counts.get(c.tile.color) || 0) + 1);
          }
        }
        let bestColor = 0, bestCount = -1;
        for (const [col, cnt] of counts.entries()) {
          if (cnt > bestCount) { bestColor = col; bestCount = cnt; }
        }
        for (const c of this.grid.values()) {
          if (c.tile && c.tile.color === bestColor && !toClear.has(c)) {
            toClear.add(c); queue.push(c);
          }
        }
      }
    }

    return { toClear, triggeredSpecials };
  }

  // Peel 1 tile layer if stacked (revealing hidden tile underneath!), otherwise light bedrock gold
  applyClear(toClear, spawns = []) {
    const clearedInfo = [];
    const shooedCrows = [];
    const peeledStacks = [];
    const crackedDoubleSeals = [];
    const spawnMap = new Map(spawns.map((s) => [s.cell, s]));

    const crowCandidates = new Set();
    for (const cell of toClear) {
      if (cell.crow) crowCandidates.add(cell);
      for (const n of this.getNeighbors(cell)) {
        if (n.crow) crowCandidates.add(n);
      }
    }
    for (const c of crowCandidates) {
      c.crow = false;
      shooedCrows.push(c);
    }

    for (const cell of toClear) {
      const wasLit = cell.lit;
      cell.locked = false;

      clearedInfo.push({
        cell,
        color: cell.tile ? cell.tile.color : 0,
        wasLit,
        special: cell.tile ? cell.tile.special : null
      });

      if (spawnMap.has(cell)) {
        const sp = spawnMap.get(cell);
        // Also peel a stack layer or seal when spawning a special on top!
        if (cell.underTiles.length > 0) {
          cell.underTiles.pop();
          peeledStacks.push(cell);
        } else if (cell.sealLayers > 0) {
          cell.sealLayers -= 1;
          if (cell.sealLayers === 0) cell.lit = true;
          else crackedDoubleSeals.push(cell);
        }
        cell.tile = createTile(sp.color, sp.special);
        cell.tile.scale = 0.25;
      } else if (cell.underTiles.length > 0) {
        // Multi-layer Match-3: reveal next hidden tile from the stack!
        const nextTile = cell.underTiles.pop();
        nextTile.scale = 0.35;
        cell.tile = nextTile;
        peeledStacks.push(cell);
      } else {
        if (cell.sealLayers > 0) {
          cell.sealLayers -= 1;
          if (cell.sealLayers === 0) cell.lit = true;
          else crackedDoubleSeals.push(cell);
        }
        cell.tile = null;
      }
    }

    return { clearedInfo, shooedCrows, peeledStacks, crackedDoubleSeals };
  }

  // Gravity along +q across optical illusion seams + Mercy RNG
  applyGravityAndRefill() {
    const moved = [];
    const cols = new Map();
    for (const cell of this.grid.values()) {
      if (!cols.has(cell.p)) cols.set(cell.p, []);
      cols.get(cell.p).push(cell);
    }

    const useMercy = this.failStreak >= 2;

    for (const [, colCells] of cols.entries()) {
      colCells.sort((a, b) => a.q - b.q);

      const segments = [];
      let seg = [];
      for (const c of colCells) {
        if (seg.length === 0 || c.q === seg[seg.length - 1].q + 1) {
          seg.push(c);
        } else {
          segments.push(seg);
          seg = [c];
        }
      }
      if (seg.length > 0) segments.push(seg);

      for (const segment of segments) {
        // Pinned: locked, crow, OR cells that still have stacked underTiles underneath
        const movable = segment.filter((c) => !c.locked && !c.crow && c.underTiles.length === 0);

        if (this.gravityDir < 0) {
          // Chapter IV Reverse Gravity: tiles float UP-RIGHT (-q) to fill gaps from below!
          let writeIdx = 0;
          for (let readIdx = 0; readIdx < movable.length; readIdx++) {
            if (movable[readIdx].tile) {
              if (writeIdx !== readIdx) {
                const dist = movable[readIdx].q - movable[writeIdx].q;
                const tile = movable[readIdx].tile;
                movable[writeIdx].tile = tile;
                movable[readIdx].tile = null;
                tile.offsetQ = dist; // animates smoothly upward from +dist to 0
                moved.push({ cell: movable[writeIdx], tile, isNew: false });
              }
              writeIdx++;
            }
          }
          let riseRank = 1;
          for (let i = writeIdx; i < movable.length; i++) {
            let color = Math.floor(Math.random() * this.colorCount);
            if (useMercy && Math.random() < 0.14) {
              const nbrs = this.getNeighbors(movable[i]).filter((n) => n.tile && !n.tile.special);
              if (nbrs.length > 0) color = nbrs[Math.floor(Math.random() * nbrs.length)].tile.color;
            }
            const tile = createTile(color, null);
            tile.dropOffset = -(1.1 + riseRank * 0.45); // rises gently up from below!
            movable[i].tile = tile;
            moved.push({ cell: movable[i], tile, isNew: true });
            riseRank++;
          }
        } else {
          // Normal Gravity: tiles flow DOWN-LEFT (+q) from the Shrine spire!
          let writeIdx = movable.length - 1;
          for (let readIdx = movable.length - 1; readIdx >= 0; readIdx--) {
            if (movable[readIdx].tile) {
              if (writeIdx !== readIdx) {
                const dist = movable[writeIdx].q - movable[readIdx].q;
                const tile = movable[readIdx].tile;
                movable[writeIdx].tile = tile;
                movable[readIdx].tile = null;
                tile.offsetQ = -dist;
                moved.push({ cell: movable[writeIdx], tile, isNew: false });
              }
              writeIdx--;
            }
          }

          let dropRank = 1;
          for (let i = writeIdx; i >= 0; i--) {
            let color = Math.floor(Math.random() * this.colorCount);
            if (useMercy && Math.random() < 0.14) {
              const nbrs = this.getNeighbors(movable[i]).filter((n) => n.tile && !n.tile.special);
              if (nbrs.length > 0) {
                color = nbrs[Math.floor(Math.random() * nbrs.length)].tile.color;
              }
            }
            const tile = createTile(color, null);
            tile.dropOffset = 1.4 + dropRank * 0.52;
            movable[i].tile = tile;
            moved.push({ cell: movable[i], tile, isNew: true });
            dropRank++;
          }
        }
      }
    }

    return moved;
  }

  // Generalized neighbor finder for Traveler plinth & Shrine altar (works for L-turns and arbitrary directions!)
  getAdjacentCellsToPoint(p, q) {
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const out = [];
    for (const [dp, dq] of dirs) {
      const c = this.getCell(p + dp, q + dq);
      if (c) out.push(c);
    }
    return out;
  }

  // All lit, crow-free, single-layer cells currently reachable by the Traveler along the Golden Sacred Road!
  getTravelerReachableMap() {
    const startCells = [];
    if (this.travelerCell && this.grid.get(`${this.travelerCell.p},${this.travelerCell.q}`) === this.travelerCell &&
        this.travelerCell.lit && !this.travelerCell.crow && this.travelerCell.underTiles.length === 0) {
      startCells.push(this.travelerCell);
    } else {
      for (const c of this.getAdjacentCellsToPoint(this.traveler.p, this.traveler.q)) {
        if (c.lit && !c.crow && c.underTiles.length === 0) startCells.push(c);
      }
    }

    const parent = new Map();
    const queue = [];
    for (const s of startCells) {
      parent.set(s, null);
      queue.push(s);
    }

    while (queue.length > 0) {
      const cur = queue.shift();
      for (const n of this.getNeighbors(cur)) {
        if (!parent.has(n) && n.lit && !n.crow && n.underTiles.length === 0) {
          parent.set(n, cur);
          queue.push(n);
        }
      }
    }
    return parent;
  }

  reconstructPath(parentMap, targetCell) {
    if (!parentMap.has(targetCell)) return null;
    const path = [];
    let node = targetCell;
    while (node) {
      path.push(node);
      node = parentMap.get(node);
    }
    path.reverse();
    return path;
  }

  // Path from Traveler's current position to a specific reachable golden tile
  findPathToCell(targetCell) {
    if (!targetCell) return null;
    const parent = this.getTravelerReachableMap();
    return this.reconstructPath(parent, targetCell);
  }

  // Find the furthest golden cell closer to the Shrine that the Traveler can automatically advance to
  findBestAdvancePath() {
    const parent = this.getTravelerReachableMap();
    if (parent.size === 0) return null;

    // 1. If Shrine is directly reachable, return full victory path!
    const shrineAdjs = this.getAdjacentCellsToPoint(this.shrine.p, this.shrine.q);
    for (const end of shrineAdjs) {
      if (parent.has(end)) {
        return { path: this.reconstructPath(parent, end), reachesShrine: true };
      }
    }

    // 2. Otherwise pick the reachable golden cell closest to the Shrine (strictly closer than current position!)
    const curP = this.travelerCell ? this.travelerCell.p : this.traveler.p;
    const curQ = this.travelerCell ? this.travelerCell.q : this.traveler.q;
    const curDist = Math.abs(curP - this.shrine.p) + Math.abs(curQ - this.shrine.q);

    let bestCell = null;
    let bestDist = curDist;
    for (const cell of parent.keys()) {
      if (cell === this.travelerCell) continue;
      const d = Math.abs(cell.p - this.shrine.p) + Math.abs(cell.q - this.shrine.q);
      if (d < bestDist) {
        bestDist = d;
        bestCell = cell;
      }
    }
    if (!bestCell) return null;
    return { path: this.reconstructPath(parent, bestCell), reachesShrine: false };
  }

  findVictoryPath() {
    const parent = this.getTravelerReachableMap();
    if (parent.size === 0) return null;
    const endCells = this.getAdjacentCellsToPoint(this.shrine.p, this.shrine.q);
    for (const end of endCells) {
      if (parent.has(end)) {
        return this.reconstructPath(parent, end);
      }
    }
    return null;
  }

  getPathProgress() {
    const starts = this.getAdjacentCellsToPoint(this.traveler.p, this.traveler.q);
    const ends = this.getAdjacentCellsToPoint(this.shrine.p, this.shrine.q);
    const fallbackLen = Math.max(4, Math.abs(this.traveler.p - this.shrine.p) + Math.abs(this.traveler.q - this.shrine.q) - 1);

    if (starts.length === 0 || ends.length === 0) {
      const litCount = this.allCells.filter((c) => c.lit && c.underTiles.length === 0).length;
      return { lit: Math.min(litCount, fallbackLen), total: fallbackLen, unlitCells: [], connected: false, allSpineLit: false };
    }

    const endSet = new Set(ends);
    const dist = new Map();
    const prev = new Map();
    const unvisited = new Set(this.grid.values());
    for (const c of unvisited) dist.set(c, Infinity);
    for (const s of starts) {
      dist.set(s, this.getCellRemainingLayers(s) + (s.crow ? 1 : 0));
    }

    let reachedEnd = null;
    while (unvisited.size > 0) {
      let best = null;
      let bestD = Infinity;
      for (const c of unvisited) {
        const d = dist.get(c);
        if (d < bestD) { bestD = d; best = c; }
      }
      if (!best || bestD === Infinity) break;
      unvisited.delete(best);
      if (endSet.has(best)) {
        reachedEnd = best;
        break;
      }

      for (const n of this.getNeighbors(best)) {
        if (!unvisited.has(n)) continue;
        const stepCost = this.getCellRemainingLayers(n) + (n.crow ? 1 : 0) + 0.001;
        const alt = bestD + stepCost;
        if (alt < dist.get(n)) {
          dist.set(n, alt);
          prev.set(n, best);
        }
      }
    }

    if (!reachedEnd) {
      const litTotal = this.allCells.filter((c) => c.lit && c.underTiles.length === 0).length;
      return { lit: Math.min(litTotal, fallbackLen), total: fallbackLen, unlitCells: [], connected: false, allSpineLit: false };
    }

    const bestPath = [];
    let cur = reachedEnd;
    while (cur) {
      bestPath.push(cur);
      cur = prev.get(cur);
    }
    const unlitCells = bestPath.filter((c) => !c.lit || c.crow || c.underTiles.length > 0);
    const litOnPath = bestPath.length - unlitCells.length;
    return {
      lit: litOnPath,
      total: bestPath.length,
      unlitCells,
      connected: true,
      allSpineLit: unlitCells.length === 0
    };
  }

  findHint() {
    // 1. Check mechanism moves (sliders, vertical elevators, rotators)
    for (const plat of this.platforms) {
      if ((plat.type === 'slider' || plat.type === 'elevator') && plat.primaryControl !== false) {
        for (const delta of [1, -1]) {
          if (!this.canSlide(plat.id, delta)) continue;
          this.commitSlide(plat.id, delta);
          const victoryNow = !!this.findVictoryPath();
          const m = this.findMatches();
          let specialPairNow = false;
          for (const c of this.grid.values()) {
            if (c.tile?.special && this.getNeighbors(c).some((n) => n.tile?.special)) {
              specialPairNow = true;
            }
          }
          this.commitSlide(plat.id, -delta);
          const hintType = plat.type === 'elevator' ? 'elevate' : 'slide';
          if (victoryNow) return { type: hintType, platformId: plat.id, delta, reason: 'victory' };
          if (m.cells.size > 0) return { type: hintType, platformId: plat.id, delta, reason: m.hasIllusionSeam ? 'illusion' : 'match' };
          if (specialPairNow) return { type: hintType, platformId: plat.id, delta, reason: 'special_pair' };
        }
      } else if (plat.type === 'rotator' && plat.primaryControl !== false) {
        for (const dir of [1, -1]) {
          this.commitRotate(plat.id, dir);
          const victoryNow = !!this.findVictoryPath();
          const m = this.findMatches();
          this.commitRotate(plat.id, -dir);
          if (victoryNow) return { type: 'rotate', platformId: plat.id, dir, reason: 'victory' };
          if (m.cells.size > 0) return { type: 'rotate', platformId: plat.id, dir, reason: m.hasIllusionSeam ? 'illusion' : 'match' };
        }
      }
    }

    // 2. Check all adjacent swaps
    let bestSwap = null;
    let bestScore = -1;
    const seenPairs = new Set();

    for (const a of this.grid.values()) {
      for (const b of this.getNeighbors(a)) {
        const pairKey = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
        if (seenPairs.has(pairKey)) continue;
        seenPairs.add(pairKey);
        if (!this.canSwap(a, b)) continue;

        if (a.tile.special === 'totem' || b.tile.special === 'totem' || (a.tile.special && b.tile.special)) {
          return { type: 'swap', a, b, reason: 'special' };
        }

        this.swapTiles(a, b);
        const m = this.findMatches([a, b]);
        this.swapTiles(a, b);

        if (m.cells.size > 0) {
          let score = m.cells.size * 10;
          if (m.hasIllusionSeam) score += 25;
          for (const c of m.cells) {
            if (!c.lit) score += 12;
            if (c.underTiles.length > 0) score += 10;
          }
          if (score > bestScore) {
            bestScore = score;
            bestSwap = { type: 'swap', a, b, reason: m.hasIllusionSeam ? 'illusion' : 'swap' };
          }
        }
      }
    }

    return bestSwap;
  }

  shuffleUnlockedTiles() {
    const candidates = this.allCells.filter((c) => c.tile && !c.locked && !c.crow && !c.tile.special);
    for (let attempt = 0; attempt < 25; attempt++) {
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = candidates[i].tile.color;
        candidates[i].tile.color = candidates[j].tile.color;
        candidates[j].tile.color = tmp;
      }
      if (this.findMatches().cells.size === 0 && this.findHint()) {
        return true;
      }
    }
    return false;
  }
}
