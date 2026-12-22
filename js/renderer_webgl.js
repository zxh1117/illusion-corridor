// True WebGL 3D Monument Valley Architectural Renderer for 《错位碑廊》 (Illusion Match)
// Zero external dependencies — Custom GLSL Shaders (Sky/Atmosphere, Lit 3D PBR-ish Ceramic & Stone, Additive Volumetric Glow)
// Features: Exact Orthographic Escher Illusion Passes at 0° + Unified Hardware Depth 3D Free Orbit & Pitch Tilt!

import { TILE_TYPES } from './levels.js';
import { platform } from './web_platform.js';

const COS30 = Math.sqrt(3) / 2;
const SIN30 = 0.5;
const INV_SQRT2 = Math.SQRT1_2;
const INV_SQRT3 = 1 / Math.sqrt(3);
const INV_SQRT6 = 1 / Math.sqrt(6);
const ISO_SCALE = Math.sqrt(1.5); // sqrt(3/2) matches COS30 / SIN30 isometric projection identically
const DEPTH_RANGE = 64.0;

// --- Small Math & Color Utilities ---

const _hexCache = new Map();
function hexToRgb(hex) {
  if (!hex || typeof hex !== 'string') return [0.85, 0.85, 0.9];
  const cached = _hexCache.get(hex);
  if (cached) return cached;
  let h = hex.trim();
  if (h.startsWith('#')) h = h.slice(1);
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16);
  const rgb = Number.isNaN(n)
    ? [0.85, 0.85, 0.9]
    : [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  _hexCache.set(hex, rgb);
  return rgb;
}

function mulMat4(a, b) {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function normalize3(x, y, z) {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

// --- GLSL Shaders ---

const SKY_VS = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.999, 1.0);
  }
`;

const SKY_FS = `
  precision mediump float;
  varying vec2 vUv;
  uniform vec3 uSkyTop;
  uniform vec3 uSkyMid;
  uniform vec3 uSkyBottom;
  uniform float uTime;
  uniform float uAspect;
  uniform float uReverseGrav;
  uniform float uFlash;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    float y = 1.0 - vUv.y; // 0 at top, 1 at bottom
    vec3 col = y < 0.55
      ? mix(uSkyTop, uSkyMid, smoothstep(0.0, 0.55, y))
      : mix(uSkyMid, uSkyBottom, smoothstep(0.55, 1.0, y));

    // Warm celestial halo
    vec2 sunPos = vec2(0.72, 0.76);
    vec2 d = (vUv - sunPos) * vec2(uAspect, 1.0);
    float dist = length(d);
    float halo = exp(-dist * 3.1) * 0.34 + exp(-dist * 9.5) * 0.22;
    col += vec3(1.0, 0.94, 0.82) * halo;

    // 3 drifting architectural mist ribbons
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float baseY = 0.26 + fi * 0.21;
      float tilt = (vUv.x - 0.5) * (0.045 - fi * 0.008);
      float drift = sin(uTime * 0.35 + fi * 2.1) * 0.025;
      float band = smoothstep(0.09, 0.0, abs((1.0 - vUv.y) - (baseY + tilt + drift)));
      col += vec3(1.0, 0.97, 0.92) * band * 0.052;
    }

    // Subtle twilight starfield in upper sky
    vec2 grid = floor(vUv * vec2(85.0 * uAspect, 85.0));
    float rnd = hash(grid);
    if (rnd > 0.992 && vUv.y > 0.42) {
      vec2 cellUv = fract(vUv * vec2(85.0 * uAspect, 85.0)) - 0.5;
      float star = smoothstep(0.24, 0.02, length(cellUv));
      float twinkle = 0.55 + 0.45 * sin(uTime * (2.0 + rnd * 5.0) + rnd * 40.0);
      col += vec3(1.0, 0.96, 0.86) * star * twinkle * smoothstep(0.42, 0.88, vUv.y) * 0.65;
    }

    // Reverse gravity golden aurora shimmer rising upward
    if (uReverseGrav > 0.5) {
      float wave = sin(vUv.x * 9.0 + uTime * 0.9) * 0.5 + 0.5;
      float streak = sin(vUv.x * 26.0 - uTime * 1.4) * 0.5 + 0.5;
      float aurora = smoothstep(0.2, 0.95, vUv.y) * (0.04 + 0.05 * wave * streak);
      col += vec3(1.0, 0.86, 0.48) * aurora;
    }

    // Skill screen flash veil
    col = mix(col, vec3(1.0, 0.97, 0.86), clamp(uFlash * 0.32, 0.0, 0.45));

    gl_FragColor = vec4(col, 1.0);
  }
`;

const MESH_VS = `
  attribute vec3 aPos;
  attribute vec3 aNormal;
  attribute vec4 aColor;
  attribute vec2 aMat; // x = specular/gloss (0..1), y = emissive/unlit boost (0..1.5)

  uniform mat4 uViewProj;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec4 vColor;
  varying vec2 vMat;

  void main() {
    vWorldPos = aPos;
    vNormal = normalize(aNormal);
    vColor = aColor;
    vMat = aMat;
    gl_Position = uViewProj * vec4(aPos, 1.0);
  }
`;

const MESH_FS = `
  precision mediump float;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec4 vColor;
  varying vec2 vMat;

  uniform vec3 uViewDir;
  uniform vec3 uKeyLight;
  uniform vec3 uFillLight;
  uniform vec3 uSkyTop;
  uniform vec3 uSkyBottom;
  uniform float uMistBaseY;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(uViewDir);
    vec3 L = normalize(uKeyLight);
    vec3 L2 = normalize(uFillLight);

    // Sculptural Monument Valley lighting: crisp directional faces + hemisphere sky/ground tint
    float ndl = max(dot(N, L), 0.0);
    float ndl2 = max(dot(N, L2), 0.0);
    float hemi = N.y * 0.5 + 0.5;

    vec3 ambientTint = mix(uSkyTop * 0.32 + vec3(0.18, 0.2, 0.28), vec3(1.0, 0.98, 0.94), hemi);
    float lightScalar = 0.52 + ndl * 0.48 + ndl2 * 0.14;
    vec3 lit = vColor.rgb * mix(ambientTint, vec3(1.0), 0.62) * lightScalar;

    // Blinn-Phong ceramic glaze specular highlight
    float gloss = vMat.x;
    if (gloss > 0.01) {
      vec3 H = normalize(L + V);
      float spec = pow(max(dot(N, H), 0.0), mix(14.0, 48.0, gloss)) * gloss * 0.58;
      // Subtle Fresnel rim shimmer on glazed ceramics & crystals
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0) * gloss * 0.24;
      lit += vec3(1.0, 0.98, 0.92) * (spec + fresnel);
    }

    // Emissive glow (golden sacred roads, floating relics, shrine crystal, beams)
    float emissive = vMat.y;
    vec3 finalCol = mix(lit, vColor.rgb * (1.0 + emissive * 0.35), clamp(emissive, 0.0, 1.0));

    // Atmospheric Monument Valley mist fade at the deep bottoms of tall pillars
    float mistFactor = smoothstep(uMistBaseY - 1.2, uMistBaseY - 6.8, vWorldPos.y) * 0.68 * (1.0 - clamp(emissive, 0.0, 1.0));
    finalCol = mix(finalCol, uSkyBottom, clamp(mistFactor, 0.0, 0.72));

    gl_FragColor = vec4(finalCol, vColor.a);
  }
`;

// --- Interleaved Dynamic Batch Builder ---

const FLOATS_PER_VERT = 12; // pos(3) + norm(3) + rgba(4) + mat(2)

class DynamicMeshBatch {
  constructor(initialVerts = 24000) {
    this.capacity = initialVerts;
    this.data = new Float32Array(initialVerts * FLOATS_PER_VERT);
    this.count = 0;
  }

  reset() {
    this.count = 0;
  }

  ensure(extraVerts) {
    if (this.count + extraVerts <= this.capacity) return;
    let next = this.capacity;
    while (next < this.count + extraVerts) next *= 2;
    const grown = new Float32Array(next * FLOATS_PER_VERT);
    grown.set(this.data.subarray(0, this.count * FLOATS_PER_VERT));
    this.data = grown;
    this.capacity = next;
  }

  pushVert(px, py, pz, nx, ny, nz, r, g, b, a, gloss, emissive) {
    const i = this.count * FLOATS_PER_VERT;
    const d = this.data;
    d[i] = px; d[i + 1] = py; d[i + 2] = pz;
    d[i + 3] = nx; d[i + 4] = ny; d[i + 5] = nz;
    d[i + 6] = r; d[i + 7] = g; d[i + 8] = b; d[i + 9] = a;
    d[i + 10] = gloss; d[i + 11] = emissive;
    this.count++;
  }

  addTri(p0, p1, p2, n, rgb, a = 1, gloss = 0, emissive = 0) {
    this.ensure(3);
    this.pushVert(p0[0], p0[1], p0[2], n[0], n[1], n[2], rgb[0], rgb[1], rgb[2], a, gloss, emissive);
    this.pushVert(p1[0], p1[1], p1[2], n[0], n[1], n[2], rgb[0], rgb[1], rgb[2], a, gloss, emissive);
    this.pushVert(p2[0], p2[1], p2[2], n[0], n[1], n[2], rgb[0], rgb[1], rgb[2], a, gloss, emissive);
  }

  addQuad(p0, p1, p2, p3, n, rgb, a = 1, gloss = 0, emissive = 0) {
    this.ensure(6);
    const [nx, ny, nz] = n;
    const [r, g, b] = rgb;
    this.pushVert(p0[0], p0[1], p0[2], nx, ny, nz, r, g, b, a, gloss, emissive);
    this.pushVert(p1[0], p1[1], p1[2], nx, ny, nz, r, g, b, a, gloss, emissive);
    this.pushVert(p2[0], p2[1], p2[2], nx, ny, nz, r, g, b, a, gloss, emissive);
    this.pushVert(p0[0], p0[1], p0[2], nx, ny, nz, r, g, b, a, gloss, emissive);
    this.pushVert(p2[0], p2[1], p2[2], nx, ny, nz, r, g, b, a, gloss, emissive);
    this.pushVert(p3[0], p3[1], p3[2], nx, ny, nz, r, g, b, a, gloss, emissive);
  }

  addBox({
    cx, cy, cz, w = 1, h = 1, d = 1,
    angle = 0, pivotX = 0, pivotZ = 0,
    topColor, leftColor, rightColor,
    alpha = 1, gloss = 0, emissive = 0,
    archDetail = false
  }) {
    const hw = w * 0.5;
    const hd = d * 0.5;
    const cosA = angle !== 0 ? Math.cos(angle) : 1;
    const sinA = angle !== 0 ? Math.sin(angle) : 0;

    const rot = (x, z) => {
      if (angle === 0) return [x, z];
      const dx = x - pivotX;
      const dz = z - pivotZ;
      return [pivotX + dx * cosA - dz * sinA, pivotZ + dx * sinA + dz * cosA];
    };
    const rotN = (nx, nz) => angle === 0 ? [nx, 0, nz] : [nx * cosA - nz * sinA, 0, nx * sinA + nz * cosA];

    const c0 = rot(cx - hw, cz - hd);
    const c1 = rot(cx + hw, cz - hd);
    const c2 = rot(cx + hw, cz + hd);
    const c3 = rot(cx - hw, cz + hd);

    const t0 = [c0[0], cy, c0[1]];
    const t1 = [c1[0], cy, c1[1]];
    const t2 = [c2[0], cy, c2[1]];
    const t3 = [c3[0], cy, c3[1]];

    const b0 = [c0[0], cy - h, c0[1]];
    const b1 = [c1[0], cy - h, c1[1]];
    const b2 = [c2[0], cy - h, c2[1]];
    const b3 = [c3[0], cy - h, c3[1]];

    const colTop = Array.isArray(topColor) ? topColor : hexToRgb(topColor);
    const colL = Array.isArray(leftColor) ? leftColor : hexToRgb(leftColor || topColor);
    const colR = Array.isArray(rightColor) ? rightColor : hexToRgb(rightColor || leftColor || topColor);

    // Top face (+Y)
    this.addQuad(t0, t1, t2, t3, [0, 1, 0], colTop, alpha, gloss, emissive);
    // Bottom face (-Y) — visible when tilting pitch down in 3D orbit!
    const colBot = [colR[0] * 0.72, colR[1] * 0.72, colR[2] * 0.78];
    this.addQuad(b3, b2, b1, b0, [0, -1, 0], colBot, alpha, gloss * 0.3, emissive * 0.5);

    // 4 vertical side faces
    // +Z face (canonical left-front)
    this.addQuad(t3, t2, b2, b3, rotN(0, 1), colL, alpha, gloss * 0.7, emissive * 0.8);
    // +X face (canonical right-front)
    this.addQuad(t2, t1, b1, b2, rotN(1, 0), colR, alpha, gloss * 0.55, emissive * 0.75);
    // -Z face (back-right)
    this.addQuad(t1, t0, b0, b1, rotN(0, -1), colL, alpha, gloss * 0.65, emissive * 0.75);
    // -X face (back-left)
    this.addQuad(t0, t3, b3, b0, rotN(-1, 0), colR, alpha, gloss * 0.55, emissive * 0.75);

    // Recessed architectural Monument Valley arch niche on tall front pillar faces
    if (archDetail && h > 1.8) {
      const archCol = [0.12, 0.15, 0.24];
      const archYTop = cy - 0.58;
      const archYBot = cy - 1.28;
      const archW = w * 0.24;
      const eps = 0.012;

      // Arch on +Z face
      const az0 = rot(cx - archW, cz + hd + eps);
      const az1 = rot(cx + archW, cz + hd + eps);
      const azPeak = rot(cx, cz + hd + eps);
      const nz = rotN(0, 1);
      this.addQuad(
        [az0[0], archYTop, az0[1]], [az1[0], archYTop, az1[1]],
        [az1[0], archYBot, az1[1]], [az0[0], archYBot, az0[1]],
        nz, archCol, 0.55, 0, 0
      );
      this.addTri(
        [az0[0], archYTop, az0[1]], [azPeak[0], archYTop + 0.22, azPeak[1]], [az1[0], archYTop, az1[1]],
        nz, archCol, 0.55, 0, 0
      );

      // Arch on +X face
      const ax0 = rot(cx + hw + eps, cz + archW);
      const ax1 = rot(cx + hw + eps, cz - archW);
      const axPeak = rot(cx + hw + eps, cz);
      const nx = rotN(1, 0);
      this.addQuad(
        [ax0[0], archYTop, ax0[1]], [ax1[0], archYTop, ax1[1]],
        [ax1[0], archYBot, ax1[1]], [ax0[0], archYBot, ax0[1]],
        nx, archCol, 0.55, 0, 0
      );
      this.addTri(
        [ax0[0], archYTop, ax0[1]], [axPeak[0], archYTop + 0.22, axPeak[1]], [ax1[0], archYTop, ax1[1]],
        nx, archCol, 0.55, 0, 0
      );
    }

    return [t0, t1, t2, t3];
  }

  addCone(cx, cyBase, cz, radius, height, segs, rgb, alpha = 1, gloss = 0.25, emissive = 0) {
    const tip = [cx, cyBase + height, cz];
    const slopeY = radius / Math.hypot(radius, height);
    const slopeR = height / Math.hypot(radius, height);
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const p0 = [cx + Math.cos(a0) * radius, cyBase, cz + Math.sin(a0) * radius];
      const p1 = [cx + Math.cos(a1) * radius, cyBase, cz + Math.sin(a1) * radius];
      const n = [Math.cos(am) * slopeR, slopeY, Math.sin(am) * slopeR];
      this.addTri(p0, p1, tip, n, rgb, alpha, gloss, emissive);
    }
  }

  addCylinder(cx, cyBase, cz, rBot, rTop, height, segs, rgb, alpha = 1, gloss = 0.3, emissive = 0) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const b0 = [cx + Math.cos(a0) * rBot, cyBase, cz + Math.sin(a0) * rBot];
      const b1 = [cx + Math.cos(a1) * rBot, cyBase, cz + Math.sin(a1) * rBot];
      const t0 = [cx + Math.cos(a0) * rTop, cyBase + height, cz + Math.sin(a0) * rTop];
      const t1 = [cx + Math.cos(a1) * rTop, cyBase + height, cz + Math.sin(a1) * rTop];
      const n = normalize3(Math.cos(am), (rBot - rTop) / Math.max(0.01, height), Math.sin(am));
      this.addQuad(t0, t1, b1, b0, n, rgb, alpha, gloss, emissive);
    }
  }

  addOctahedron(cx, cy, cz, rx, ryTop, ryBot, rz, spinY, topRgb, botRgb, alpha = 1, gloss = 0.85, emissive = 0.4) {
    const cosS = Math.cos(spinY);
    const sinS = Math.sin(spinY);
    const ring = [];
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const lx = Math.cos(a) * rx;
      const lz = Math.sin(a) * rz;
      ring.push([cx + lx * cosS - lz * sinS, cy, cz + lx * sinS + lz * cosS]);
    }
    const top = [cx, cy + ryTop, cz];
    const bot = [cx, cy - ryBot, cz];

    for (let i = 0; i < 4; i++) {
      const p0 = ring[i];
      const p1 = ring[(i + 1) % 4];
      const mx = (p0[0] + p1[0]) * 0.5 - cx;
      const mz = (p0[2] + p1[2]) * 0.5 - cz;
      const nTop = normalize3(mx, 0.55, mz);
      const nBot = normalize3(mx, -0.55, mz);
      this.addTri(p0, p1, top, nTop, topRgb, alpha, gloss, emissive);
      this.addTri(p1, p0, bot, nBot, botRgb, alpha, gloss, emissive * 0.7);
    }
  }

  // Elongated double-pyramid 3D Prism Crystal aligned along X (prism_p) or Z (prism_q)
  addPrismCrystal(cx, cy, cz, len, wid, axis, spin, lightRgb, accentRgb, alpha = 1) {
    const tips = axis === 'p'
      ? [[cx - len, cy, cz], [cx + len, cy, cz]]
      : [[cx, cy, cz - len], [cx, cy, cz + len]];
    const ring = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + (i * Math.PI) / 2;
      const c = Math.cos(a) * wid;
      const s = Math.sin(a) * wid;
      if (axis === 'p') ring.push([cx, cy + s, cz + c]);
      else ring.push([cx + c, cy + s, cz]);
    }
    for (let i = 0; i < 4; i++) {
      const p0 = ring[i];
      const p1 = ring[(i + 1) % 4];
      const n = normalize3((p0[0] + p1[0]) * 0.5 - cx, (p0[1] + p1[1]) * 0.5 - cy, (p0[2] + p1[2]) * 0.5 - cz);
      const col = (i === 0 || i === 1) ? lightRgb : accentRgb;
      this.addTri(p0, p1, tips[0], n, col, alpha, 0.9, 0.55);
      this.addTri(p1, p0, tips[1], n, col, alpha, 0.9, 0.55);
    }
  }

  addSphereOct(cx, cy, cz, r, rgb, alpha = 1, gloss = 0.5, emissive = 0.2) {
    this.addOctahedron(cx, cy, cz, r, r, r, r, 0.4, rgb, rgb, alpha, gloss, emissive);
  }

  // Horizontal 3D flat ribbon ring (in XZ plane, optionally tilted around X/Z)
  addRing3D(cx, cy, cz, radius, width, segs, rgb, alpha = 1, emissive = 0.85, tiltX = 0, tiltZ = 0, spinY = 0) {
    const rIn = Math.max(0.01, radius - width * 0.5);
    const rOut = radius + width * 0.5;
    const cxT = Math.cos(tiltX), sxT = Math.sin(tiltX);
    const czT = Math.cos(tiltZ), szT = Math.sin(tiltZ);
    const cyS = Math.cos(spinY), syS = Math.sin(spinY);

    const xform = (lx, ly, lz) => {
      // Spin Y
      let x = lx * cyS - lz * syS;
      let z = lx * syS + lz * cyS;
      let y = ly;
      // Tilt X
      const y1 = y * cxT - z * sxT;
      const z1 = y * sxT + z * cxT;
      y = y1; z = z1;
      // Tilt Z
      const x2 = x * czT - y * szT;
      const y2 = x * szT + y * czT;
      return [cx + x2, cy + y2, cz + z];
    };

    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const p0i = xform(Math.cos(a0) * rIn, 0, Math.sin(a0) * rIn);
      const p0o = xform(Math.cos(a0) * rOut, 0, Math.sin(a0) * rOut);
      const p1o = xform(Math.cos(a1) * rOut, 0, Math.sin(a1) * rOut);
      const p1i = xform(Math.cos(a1) * rIn, 0, Math.sin(a1) * rIn);
      this.addQuad(p0i, p0o, p1o, p1i, [0, 1, 0], rgb, alpha, 0.4, emissive);
    }
  }

  // Camera-facing 3D beam segment between pA and pB
  addSegment3D(pA, pB, halfWidth, viewDir, rgb, alpha = 1, emissive = 1.0) {
    const dx = pB[0] - pA[0];
    const dy = pB[1] - pA[1];
    const dz = pB[2] - pA[2];
    // Cross(dir, viewDir) gives perpendicular side vector in screen plane
    let sx = dy * viewDir[2] - dz * viewDir[1];
    let sy = dz * viewDir[0] - dx * viewDir[2];
    let sz = dx * viewDir[1] - dy * viewDir[0];
    const sl = Math.hypot(sx, sy, sz);
    if (sl < 1e-5) return;
    sx = (sx / sl) * halfWidth;
    sy = (sy / sl) * halfWidth;
    sz = (sz / sl) * halfWidth;

    const q0 = [pA[0] - sx, pA[1] - sy, pA[2] - sz];
    const q1 = [pA[0] + sx, pA[1] + sy, pA[2] + sz];
    const q2 = [pB[0] + sx, pB[1] + sy, pB[2] + sz];
    const q3 = [pB[0] - sx, pB[1] - sy, pB[2] - sz];
    this.addQuad(q0, q1, q2, q3, viewDir, rgb, alpha, 0, emissive);
  }

  // Parabolic 3D celestial arc (used for Warp Portals and Star Totem lightning)
  addParabolicArc(pA, pB, liftY, halfWidth, segs, viewDir, rgb, alpha = 1, dashed = false) {
    let prev = pA;
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      const cur = [
        pA[0] + (pB[0] - pA[0]) * t,
        pA[1] + (pB[1] - pA[1]) * t + Math.sin(t * Math.PI) * liftY,
        pA[2] + (pB[2] - pA[2]) * t
      ];
      if (!dashed || i % 2 === 1) {
        this.addSegment3D(prev, cur, halfWidth, viewDir, rgb, alpha, 1.0);
      }
      prev = cur;
    }
  }

  // Silky circular radial glow fan (center alpha -> 0.0 at rim, zero square quad artifacts!)
  addSoftHalo(cx, cy, cz, radius, camRight, camUp, rgb, centerAlpha = 0.55, segs = 20) {
    this.ensure(segs * 3);
    const [r, g, b] = rgb;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0) * radius, s0 = Math.sin(a0) * radius;
      const c1 = Math.cos(a1) * radius, s1 = Math.sin(a1) * radius;
      const p0x = cx + camRight[0] * c0 + camUp[0] * s0;
      const p0y = cy + camRight[1] * c0 + camUp[1] * s0;
      const p0z = cz + camRight[2] * c0 + camUp[2] * s0;
      const p1x = cx + camRight[0] * c1 + camUp[0] * s1;
      const p1y = cy + camRight[1] * c1 + camUp[1] * s1;
      const p1z = cz + camRight[2] * c1 + camUp[2] * s1;

      this.pushVert(cx, cy, cz, 0, 1, 0, r, g, b, centerAlpha, 0, 1.0);
      this.pushVert(p0x, p0y, p0z, 0, 1, 0, r, g, b, 0.0, 0, 1.0);
      this.pushVert(p1x, p1y, p1z, 0, 1, 0, r, g, b, 0.0, 0, 1.0);
    }
  }

  // Camera-facing 3D billboard quad (for glowing diamond shards & star sparks)
  addBillboard(cx, cy, cz, radius, camRight, camUp, rgb, alpha = 1, diamond = false, rot = 0) {
    if (!diamond) {
      this.addSoftHalo(cx, cy, cz, radius * 1.15, camRight, camUp, rgb, alpha, 14);
      return;
    }
    const cr = Math.cos(rot);
    const sr = Math.sin(rot);
    const rx = (camRight[0] * cr + camUp[0] * sr) * radius;
    const ry = (camRight[1] * cr + camUp[1] * sr) * radius;
    const rz = (camRight[2] * cr + camUp[2] * sr) * radius;
    const ux = (-camRight[0] * sr + camUp[0] * cr) * radius;
    const uy = (-camRight[1] * sr + camUp[1] * cr) * radius;
    const uz = (-camRight[2] * sr + camUp[2] * cr) * radius;

    const p0 = [cx + ux, cy + uy, cz + uz];
    const p1 = [cx + rx * 0.72, cy + ry * 0.72, cz + rz * 0.72];
    const p2 = [cx - ux, cy - uy, cz - uz];
    const p3 = [cx - rx * 0.72, cy - ry * 0.72, cz - rz * 0.72];
    this.addQuad(p0, p1, p2, p3, [0, 1, 0], rgb, alpha, 0, 1.0);
  }
}

// --- WebGL Shader Compilation Helper ---

function compileProgram(gl, vsSrc, fsSrc) {
  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error(`WebGL shader error: ${log}`);
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(`WebGL link error: ${log}`);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return prog;
}

// --- Main WebGL 3D Monument Renderer ---

export class WebGLMonumentRenderer {
  constructor(canvas, overlayCanvas = null) {
    this.kind = 'webgl';
    this.label = 'WebGL 3D';
    this.canvas = canvas;
    this.overlayCanvas = overlayCanvas;
    this.overlayCtx = overlayCanvas ? overlayCanvas.getContext('2d') : null;

    const opts = {
      antialias: true,
      alpha: false,
      depth: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true
    };
    const gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    if (!gl) {
      throw new Error('WebGL context unavailable');
    }
    this.gl = gl;

    this.tileSize = 52;
    this.baseTileSize = 52;
    this.originX = 0;
    this.originY = 0;
    this.centerU = 0;
    this.centerV = 0;
    this.topMargin = 112;
    this.availH = 420;
    this.cameraZoom = 1.0;
    this.cameraAngle = 0; // Yaw (radians)
    this.cameraPitch = 0; // Pitch offset (radians; 0 = exact Monument Valley 35.264° isometric)
    this.camCenterX = 2;
    this.camCenterY = 1;
    this.camCenterZ = 3;
    this._lastEngine = null;

    this.vpMatrix = new Float32Array(16);
    this.viewDir = [INV_SQRT3, INV_SQRT3, INV_SQRT3];
    this.camRight = [INV_SQRT2, 0, -INV_SQRT2];
    this.camUp = [-INV_SQRT6, 2 * INV_SQRT6, -INV_SQRT6];

    this.handleHitboxes = [];
    this.cellHitPolys = [];
    this.travelerHitbox = null;
    this.shrineHitbox = null;
    this._stackBadges = [];

    this.motes = Array.from({ length: 42 }, () => ({
      x: (Math.random() - 0.5) * 14,
      y: Math.random() * 8 - 2,
      z: (Math.random() - 0.5) * 14,
      r: 0.045 + Math.random() * 0.055,
      speed: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2
    }));

    this.solidBatch = new DynamicMeshBatch(28000);
    this.glowBatch = new DynamicMeshBatch(12000);

    this.initGL();
    this.resize();
  }

  initGL() {
    const gl = this.gl;

    // Sky program
    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.skyLoc = {
      aPos: gl.getAttribLocation(this.skyProg, 'aPos'),
      uSkyTop: gl.getUniformLocation(this.skyProg, 'uSkyTop'),
      uSkyMid: gl.getUniformLocation(this.skyProg, 'uSkyMid'),
      uSkyBottom: gl.getUniformLocation(this.skyProg, 'uSkyBottom'),
      uTime: gl.getUniformLocation(this.skyProg, 'uTime'),
      uAspect: gl.getUniformLocation(this.skyProg, 'uAspect'),
      uReverseGrav: gl.getUniformLocation(this.skyProg, 'uReverseGrav'),
      uFlash: gl.getUniformLocation(this.skyProg, 'uFlash')
    };

    this.skyVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.skyVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    // 3D Lit Mesh program
    this.meshProg = compileProgram(gl, MESH_VS, MESH_FS);
    this.meshLoc = {
      aPos: gl.getAttribLocation(this.meshProg, 'aPos'),
      aNormal: gl.getAttribLocation(this.meshProg, 'aNormal'),
      aColor: gl.getAttribLocation(this.meshProg, 'aColor'),
      aMat: gl.getAttribLocation(this.meshProg, 'aMat'),
      uViewProj: gl.getUniformLocation(this.meshProg, 'uViewProj'),
      uViewDir: gl.getUniformLocation(this.meshProg, 'uViewDir'),
      uKeyLight: gl.getUniformLocation(this.meshProg, 'uKeyLight'),
      uFillLight: gl.getUniformLocation(this.meshProg, 'uFillLight'),
      uSkyTop: gl.getUniformLocation(this.meshProg, 'uSkyTop'),
      uSkyBottom: gl.getUniformLocation(this.meshProg, 'uSkyBottom'),
      uMistBaseY: gl.getUniformLocation(this.meshProg, 'uMistBaseY')
    };

    this.meshVbo = gl.createBuffer();
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
  }

  resize() {
    const W = platform.width;
    const H = platform.height;
    const dpr = platform.dpr;
    const pw = Math.round(W * dpr);
    const ph = Math.round(H * dpr);
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    if (this.overlayCanvas && (this.overlayCanvas.width !== pw || this.overlayCanvas.height !== ph)) {
      this.overlayCanvas.width = pw;
      this.overlayCanvas.height = ph;
    }
    this.gl.viewport(0, 0, pw, ph);
  }

  dispose() {
    const gl = this.gl;
    if (!gl) return;
    if (this.skyVbo) gl.deleteBuffer(this.skyVbo);
    if (this.meshVbo) gl.deleteBuffer(this.meshVbo);
    if (this.skyProg) gl.deleteProgram(this.skyProg);
    if (this.meshProg) gl.deleteProgram(this.meshProg);
    if (this.overlayCtx) {
      this.overlayCtx.clearRect(0, 0, this.overlayCanvas.width, this.overlayCanvas.height);
    }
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
    const yawZero = a < 0.015 || a > Math.PI * 2 - 0.015;
    const pitchZero = Math.abs(this.cameraPitch) < 0.012;
    return yawZero && pitchZero;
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
    this.centerU = (minU + maxU) * 0.5;
    this.centerV = (minV + maxV) * 0.5;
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
    this.updateViewProjMatrix(0, 0);
  }

  updateOrigin() {
    this.tileSize = this.baseTileSize * this.cameraZoom;
    this.originX = platform.width * 0.5 - this.centerU * this.tileSize;
    this.originY = this.topMargin + this.availH * 0.5 - this.centerV * this.tileSize;
  }

  setZoom(z) {
    this.cameraZoom = Math.max(0.7, Math.min(1.55, z));
    this.updateOrigin();
    this.updateViewProjMatrix(0, 0);
  }

  // Exact Orthographic 3D Monument Valley Matrix (matches project3D sub-pixel for any yaw/pitch/zoom)
  updateViewProjMatrix(shakeX = 0, shakeY = 0) {
    const W = platform.width;
    const H = platform.height;
    const ts = this.tileSize;
    const cx = this.camCenterX;
    const cy = this.camCenterY;
    const cz = this.camCenterZ;

    const centerSX = this.originX + (cx - cz) * COS30 * ts + shakeX;
    const centerSY = this.originY + ((cx + cz) * SIN30 - cy) * ts + shakeY;

    const cosA = Math.cos(this.cameraAngle);
    const sinA = Math.sin(this.cameraAngle);
    const cosP = Math.cos(this.cameraPitch);
    const sinP = Math.sin(this.cameraPitch);

    // 1. Translate(-cx, -cy, -cz)
    const mTrans = new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      -cx, -cy, -cz, 1
    ]);

    // 2. Yaw around Y matching rotateCam: rx = x*cosA - z*sinA, rz = x*sinA + z*cosA
    const mYaw = new Float32Array([
      cosA, 0, sinA, 0,
      0,    1, 0,    0,
      -sinA, 0, cosA, 0,
      0,    0, 0,    1
    ]);

    // 3. Orthonormal Isometric basis (eRight, eUp, eFwd)
    const mIso = new Float32Array([
      INV_SQRT2, -INV_SQRT6,  INV_SQRT3, 0,
      0,          2 * INV_SQRT6, INV_SQRT3, 0,
      -INV_SQRT2, -INV_SQRT6, INV_SQRT3, 0,
      0,          0,          0,         1
    ]);

    // 4. Pitch tilt around camera X axis (eRight)
    const mPitch = new Float32Array([
      1, 0, 0, 0,
      0, cosP, sinP, 0,
      0, -sinP, cosP, 0,
      0, 0, 0, 1
    ]);

    // 5. Camera space -> WebGL NDC [-1, 1]
    const sx = (2 * ISO_SCALE * ts) / W;
    const sy = (2 * ISO_SCALE * ts) / H;
    const sz = -1 / DEPTH_RANGE;
    const tx = (2 * centerSX) / W - 1;
    const ty = 1 - (2 * centerSY) / H;

    const mNdc = new Float32Array([
      sx, 0,  0,  0,
      0,  sy, 0,  0,
      0,  0,  sz, 0,
      tx, ty, 0,  1
    ]);

    const rotPart = mulMat4(mPitch, mulMat4(mIso, mYaw));
    this.vpMatrix = mulMat4(mNdc, mulMat4(rotPart, mTrans));

    // Extract orthonormal camera axes in world space (rows of rotPart!)
    this.camRight = [rotPart[0], rotPart[4], rotPart[8]];
    this.camUp    = [rotPart[1], rotPart[5], rotPart[9]];
    this.viewDir  = [rotPart[2], rotPart[6], rotPart[10]];
  }

  project3D(wx, wy, wz) {
    const m = this.vpMatrix;
    const ndcX = m[0] * wx + m[4] * wy + m[8]  * wz + m[12];
    const ndcY = m[1] * wx + m[5] * wy + m[9]  * wz + m[13];
    const ndcZ = m[2] * wx + m[6] * wy + m[10] * wz + m[14];
    return {
      x: (ndcX + 1) * 0.5 * platform.width,
      y: (1 - ndcY) * 0.5 * platform.height,
      depth: -ndcZ
    };
  }

  projectPQ(p, q, liftY = 0, worldY = null) {
    if (this.isCanonicalView()) {
      return {
        x: this.originX + (p - q) * COS30 * this.tileSize,
        y: this.originY + ((p + q) * SIN30 - liftY) * this.tileSize,
        depth: 0
      };
    }
    let y = worldY;
    if (y === null || y === undefined) {
      const cell = this._lastEngine && this._lastEngine.getCell(Math.floor(p), Math.floor(q));
      y = cell ? cell.y : this.camCenterY;
    }
    return this.project3D(p + y, y + liftY, q + y);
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

  // --- World coordinate helpers ---

  getCellWorldPos(plat, cell) {
    const effY = plat.type === 'elevator' ? plat.baseY + plat.visualOffset : plat.y;
    if (plat.type === 'elevator') {
      return {
        wx: cell.lp + plat.baseY + 0.5,
        wy: effY,
        wz: cell.lq + plat.baseY + 0.5
      };
    }
    const effP = plat.type === 'slider' && plat.axis !== 'q' ? cell.lp + plat.visualOffset : cell.p;
    const effQ = plat.type === 'slider' && plat.axis === 'q' ? cell.lq + plat.visualOffset : cell.q;
    return {
      wx: effP + plat.y + 0.5,
      wy: plat.y,
      wz: effQ + plat.y + 0.5
    };
  }

  getTravelerWorldPos(engine, state) {
    if (state.travelerWalk && state.travelerWalk.active) {
      const p = state.travelerWalk.curP;
      const q = state.travelerWalk.curQ;
      const cell = engine.getCell(Math.round(p), Math.round(q));
      const y = cell ? cell.y : engine.traveler.y;
      return {
        wx: p + y + 0.5,
        wy: y + 0.18 + state.travelerWalk.hopLift,
        wz: q + y + 0.5
      };
    }
    const cell = engine.travelerCell;
    if (cell) {
      const plat = engine.getPlatform(cell.platformId);
      if (plat) {
        let { wx, wy, wz } = this.getCellWorldPos(plat, cell);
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
        return { wx, wy: wy + 0.18, wz };
      }
      return { wx: cell.p + cell.y + 0.5, wy: cell.y + 0.18, wz: cell.q + cell.y + 0.5 };
    }
    const t = engine.traveler;
    return { wx: t.p + t.y + 0.5, wy: t.y + 0.04, wz: t.q + t.y + 0.5 };
  }

  getTravelerScreenPos(engine, state) {
    const pos = this.getTravelerWorldPos(engine, state);
    return this.project3D(pos.wx, pos.wy, pos.wz);
  }

  // --- Flush Batch to GPU ---

  flushBatch(batch, theme, { additive = false, depthTest = true, depthMask = true, mistBaseY = 0 } = {}) {
    if (batch.count === 0) return;
    const gl = this.gl;

    gl.useProgram(this.meshProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.meshVbo);
    gl.bufferData(gl.ARRAY_BUFFER, batch.data.subarray(0, batch.count * FLOATS_PER_VERT), gl.DYNAMIC_DRAW);

    const stride = FLOATS_PER_VERT * 4;
    gl.enableVertexAttribArray(this.meshLoc.aPos);
    gl.vertexAttribPointer(this.meshLoc.aPos, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(this.meshLoc.aNormal);
    gl.vertexAttribPointer(this.meshLoc.aNormal, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(this.meshLoc.aColor);
    gl.vertexAttribPointer(this.meshLoc.aColor, 4, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(this.meshLoc.aMat);
    gl.vertexAttribPointer(this.meshLoc.aMat, 2, gl.FLOAT, false, stride, 40);

    gl.uniformMatrix4fv(this.meshLoc.uViewProj, false, this.vpMatrix);
    gl.uniform3fv(this.meshLoc.uViewDir, this.viewDir);
    // Warm sunlit key light + soft camera-side fill so rotating 360° stays luminous
    gl.uniform3f(this.meshLoc.uKeyLight, 0.28, 0.88, 0.39);
    gl.uniform3f(this.meshLoc.uFillLight, this.viewDir[0] * 0.7 - 0.3, 0.45, this.viewDir[2] * 0.7 + 0.2);

    const skyTop = hexToRgb(theme.skyTop);
    const skyBot = hexToRgb(theme.skyBottom);
    gl.uniform3fv(this.meshLoc.uSkyTop, skyTop);
    gl.uniform3fv(this.meshLoc.uSkyBottom, skyBot);
    gl.uniform1f(this.meshLoc.uMistBaseY, mistBaseY);

    if (depthTest) gl.enable(gl.DEPTH_TEST);
    else gl.disable(gl.DEPTH_TEST);
    gl.depthMask(depthMask);

    if (additive) gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.drawArrays(gl.TRIANGLES, 0, batch.count);
    gl.depthMask(true);
    batch.reset();
  }

  // --- Main Render Entry ---

  renderWorld(engine, state, time) {
    const gl = this.gl;
    this._lastEngine = engine;
    this.handleHitboxes = [];
    this.cellHitPolys = [];
    this._stackBadges = [];

    const shakeMag = state.cameraShake > 0.01 ? state.cameraShake * 6 : 0;
    const shakeX = shakeMag ? (Math.random() - 0.5) * shakeMag : 0;
    const shakeY = shakeMag ? (Math.random() - 0.5) * shakeMag : 0;
    this.updateViewProjMatrix(shakeX, shakeY);

    const theme = engine.config.theme;
    const prog = engine.getPathProgress();
    const urgentSet = (engine.movesLeft <= 2 && prog.unlitCells.length > 0 && prog.unlitCells.length <= 2)
      ? new Set(prog.unlitCells)
      : null;

    // 1. Sky & Atmosphere Shader Pass
    this.drawSkyPass(theme, time, engine.gravityDir || 1, state.screenFlash || 0);

    // 2. Ambient Floating 3D Dust Motes (subtle atmospheric depth behind monument)
    this.buildAmbientMotes(time, engine.gravityDir || 1);
    this.flushBatch(this.glowBatch, theme, { additive: true, depthTest: false, depthMask: false });

    const canonical = this.isCanonicalView();
    const minY = Math.min(engine.shrine.y, ...engine.platforms.map((p) => p.y));

    if (canonical) {
      // Canonical 0° Monument Valley Optical Illusion Layer Passes!
      gl.clear(gl.DEPTH_BUFFER_BIT);
      this.buildShrinePedestal(engine, theme);
      this.flushBatch(this.solidBatch, theme, { mistBaseY: minY });

      const platformsByLayer = [...engine.platforms].sort((a, b) => {
        const ya = a.renderLayer ?? (a.type === 'elevator' ? a.baseY + a.visualOffset : a.y);
        const yb = b.renderLayer ?? (b.type === 'elevator' ? b.baseY + b.visualOffset : b.y);
        return ya - yb;
      });

      for (const plat of platformsByLayer) {
        gl.clear(gl.DEPTH_BUFFER_BIT);
        this.buildPlatformGeometry(engine, plat, state, theme, urgentSet, time);
        this.flushBatch(this.solidBatch, theme, { mistBaseY: plat.y });
        this.flushBatch(this.glowBatch, theme, { additive: true, depthTest: true, depthMask: false });
      }

      gl.clear(gl.DEPTH_BUFFER_BIT);
      this.buildTravelerPlinth(engine, theme);
      this.flushBatch(this.solidBatch, theme, { mistBaseY: engine.traveler.y });

      // Luminous ribbons, seams, portals, selection, characters, crystal & 3D handles on top
      gl.clear(gl.DEPTH_BUFFER_BIT);
      this.buildGoldenRoadRibbons(engine, state, time);
      this.buildIllusionSeams(engine, time);
      this.buildPortalLinks(engine, state, time);
      this.buildSelectionAndHint(engine, state, time);
      this.flushBatch(this.glowBatch, theme, { additive: true, depthTest: false, depthMask: false });

      gl.clear(gl.DEPTH_BUFFER_BIT);
      this.buildTravelerMesh(engine, state, time);
      this.buildShrineCrystalMesh(engine, state, time);
      this.buildMechanismHandles(engine, state, time);
      this.flushBatch(this.solidBatch, theme, { mistBaseY: minY - 10 });
      this.flushBatch(this.glowBatch, theme, { additive: true, depthTest: false, depthMask: false });
    } else {
      // Unified True 3D Hardware Depth-Buffered Pass when rotated or pitch-tilted!
      gl.clear(gl.DEPTH_BUFFER_BIT);
      this.buildShrinePedestal(engine, theme);
      this.buildTravelerPlinth(engine, theme);
      for (const plat of engine.platforms) {
        this.buildPlatformGeometry(engine, plat, state, theme, urgentSet, time);
      }
      this.buildTravelerMesh(engine, state, time);
      this.buildShrineCrystalMesh(engine, state, time);
      this.flushBatch(this.solidBatch, theme, { mistBaseY: minY });

      // Sort cell hit polygons back-to-front by true 3D camera depth for exact rotated picking
      this.cellHitPolys.sort((a, b) => a.depth - b.depth);

      // Additive glows, portals & selection respecting 3D depth
      this.buildGoldenRoadRibbons(engine, state, time);
      this.buildPortalLinks(engine, state, time);
      this.buildSelectionAndHint(engine, state, time);
      this.flushBatch(this.glowBatch, theme, { additive: true, depthTest: true, depthMask: false });

      // Handles always crisp & accessible on top
      gl.clear(gl.DEPTH_BUFFER_BIT);
      this.buildMechanismHandles(engine, state, time);
      this.flushBatch(this.solidBatch, theme, { mistBaseY: minY - 10 });
      this.flushBatch(this.glowBatch, theme, { additive: true, depthTest: false, depthMask: false });
    }

    // 3. 3D VFX Pass (Prism Beams, Star Totem Lightning Arcs, Shockwaves, Burst Shards)
    this.buildEffects3D(state);
    this.flushBatch(this.glowBatch, theme, { additive: true, depthTest: false, depthMask: false });

    // 4. Crisp 2D Overlay (floating Chinese popups, stack layer numbers, musical notes ♪♫, L1 guide dot)
    this.renderOverlay(engine, state, time);
  }

  // --- Pass Builders ---

  drawSkyPass(theme, time, gravityDir, screenFlash) {
    const gl = this.gl;
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(this.skyProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.skyVbo);
    gl.enableVertexAttribArray(this.skyLoc.aPos);
    gl.vertexAttribPointer(this.skyLoc.aPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform3fv(this.skyLoc.uSkyTop, hexToRgb(theme.skyTop));
    gl.uniform3fv(this.skyLoc.uSkyMid, hexToRgb(theme.skyMid));
    gl.uniform3fv(this.skyLoc.uSkyBottom, hexToRgb(theme.skyBottom));
    gl.uniform1f(this.skyLoc.uTime, time * 0.001);
    gl.uniform1f(this.skyLoc.uAspect, platform.width / Math.max(1, platform.height));
    gl.uniform1f(this.skyLoc.uReverseGrav, gravityDir < 0 ? 1.0 : 0.0);
    gl.uniform1f(this.skyLoc.uFlash, screenFlash);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
  }

  buildAmbientMotes(time, gravityDir) {
    const t = time * 0.001;
    const speedMult = gravityDir < 0 ? 2.5 : 1.0;
    const rgb = gravityDir < 0 ? [1.0, 0.89, 0.56] : [1.0, 0.97, 0.88];
    for (const m of this.motes) {
      const wy = ((m.y + t * m.speed * speedMult + 20) % 10) - 2.5 + this.camCenterY;
      const wx = this.camCenterX + m.x + Math.sin(t * 0.6 + m.phase) * 0.4;
      const wz = this.camCenterZ + m.z + Math.cos(t * 0.5 + m.phase) * 0.4;
      const alpha = (gravityDir < 0 ? 0.34 : 0.22) + 0.24 * (0.5 + 0.5 * Math.sin(t * 2.2 + m.phase));
      this.glowBatch.addBillboard(wx, wy, wz, m.r, this.camRight, this.camUp, rgb, alpha, true, t + m.phase);
      if (gravityDir < 0) {
        this.glowBatch.addSegment3D(
          [wx, wy, wz], [wx, wy - 0.34, wz], 0.015, this.viewDir, rgb, alpha * 0.55, 1.0
        );
      }
    }
  }

  buildPlatformGeometry(engine, plat, state, theme, urgentSet, time) {
    if (plat.type === 'slider') this.buildSliderRail(plat, theme);
    else if (plat.type === 'elevator') this.buildElevatorShaft(plat, theme);

    const angle = plat.type === 'rotator' ? plat.visualAngle : 0;
    const pivotX = plat.type === 'rotator' ? plat.centerP + plat.y + 0.5 : 0;
    const pivotZ = plat.type === 'rotator' ? plat.centerQ + plat.y + 0.5 : 0;

    for (const cell of plat.cells) {
      const { wx, wy, wz } = this.getCellWorldPos(plat, cell);
      this.buildSingleCellColumn(plat, cell, wx, wy, wz, angle, pivotX, pivotZ, theme, urgentSet, time);

      const stackLift = (cell.underTiles ? cell.underTiles.length : 0) * (cell.underTiles && cell.underTiles.length >= 4 ? 0.11 : 0.14);
      if (cell.tile) {
        this.buildRuneTile(cell, wx, wy, wz, angle, pivotX, pivotZ, time);
      }
      if (cell.locked) {
        this.buildLockOverlay(wx, wy + stackLift, wz, angle, pivotX, pivotZ);
      }
      if (cell.crow) {
        this.buildCrowMesh(wx, wy + stackLift, wz, angle, pivotX, pivotZ, time);
      }
    }

    if (plat.type === 'slider' || plat.type === 'rotator' || plat.type === 'elevator') {
      this.buildMovablePlatformAccent(plat, angle, pivotX, pivotZ, theme);
    }
  }

  buildSingleCellColumn(plat, cell, wx, wy, wz, angle, pivotX, pivotZ, theme, urgentSet, time) {
    const isLit = cell.lit;
    const isDoubleSealed = cell.sealLayers >= 2;
    const isEdgeArch = cell.lp === 1;

    // Monument Pillar below slab
    this.solidBatch.addBox({
      cx: wx, cy: wy - 0.24, cz: wz,
      w: 0.95, h: plat.pillarDepth || 3.5, d: 0.95,
      angle, pivotX, pivotZ,
      topColor: theme.pillarLeft,
      leftColor: theme.pillarLeft,
      rightColor: theme.pillarRight,
      gloss: 0.05,
      archDetail: isEdgeArch
    });

    // Main Stone Slab (Dormant Slate vs Obsidian Double-Seal vs Molten Sunburst Gold)
    const topCorners = this.solidBatch.addBox({
      cx: wx, cy: wy, cz: wz,
      w: 1.0, h: 0.25, d: 1.0,
      angle, pivotX, pivotZ,
      topColor: isLit ? '#ffd65c' : isDoubleSealed ? '#222638' : '#4a5268',
      leftColor: isLit ? '#e6a324' : isDoubleSealed ? '#191d2b' : '#373e52',
      rightColor: isLit ? '#b57410' : isDoubleSealed ? '#121520' : '#282d3d',
      gloss: isLit ? 0.55 : 0.14,
      emissive: isLit ? 0.36 : 0.0
    });

    // Register projected hit polygon for pixel-exact picking
    const projTop = topCorners.map((pt) => this.project3D(pt[0], pt[1], pt[2]));
    const avgDepth = (projTop[0].depth + projTop[1].depth + projTop[2].depth + projTop[3].depth) * 0.25;
    this.cellHitPolys.push({ cell, pts: projTop, depth: avgDepth });

    // Subtle recessed architectural trim / golden inlay on top surface
    const inset = 0.84;
    const rimY = wy + 0.008;
    if (isLit) {
      const shimmer = 0.24 + 0.18 * Math.sin(time * 0.005 + cell.p + cell.q);
      this.solidBatch.addBox({
        cx: wx, cy: rimY + 0.01, cz: wz,
        w: inset, h: 0.015, d: inset,
        angle, pivotX, pivotZ,
        topColor: '#fff6c8', leftColor: '#ffe68c', rightColor: '#e6b845',
        alpha: 0.55 + shimmer * 0.5, gloss: 0.7, emissive: 0.65
      });
    } else if (isDoubleSealed) {
      // Gold inlaid double-seal border frame
      const gold = [0.96, 0.78, 0.41];
      const corners = this.getRotatedCorners(wx, wz, inset * 0.5, angle, pivotX, pivotZ, rimY + 0.01);
      for (let i = 0; i < 4; i++) {
        this.glowBatch.addSegment3D(corners[i], corners[(i + 1) % 4], 0.025, this.viewDir, gold, 0.85, 0.9);
      }
    } else if (urgentSet && urgentSet.has(cell)) {
      const pulse = 0.45 + 0.55 * Math.sin(time * 0.009);
      const corners = this.getRotatedCorners(wx, wz, 0.46, angle, pivotX, pivotZ, rimY + 0.015);
      for (let i = 0; i < 4; i++) {
        this.glowBatch.addSegment3D(corners[i], corners[(i + 1) % 4], 0.032, this.viewDir, [1.0, 0.84, 0.39], pulse, 1.0);
      }
    } else {
      // Dark architectural bevel seam
      this.solidBatch.addBox({
        cx: wx, cy: rimY, cz: wz,
        w: inset, h: 0.01, d: inset,
        angle, pivotX, pivotZ,
        topColor: '#3a4257', leftColor: '#2d3448', rightColor: '#242938',
        alpha: 0.6, gloss: 0.08
      });
    }
  }

  getRotatedCorners(cx, cz, half, angle, pivotX, pivotZ, y) {
    const cosA = angle !== 0 ? Math.cos(angle) : 1;
    const sinA = angle !== 0 ? Math.sin(angle) : 0;
    const rot = (x, z) => {
      if (angle === 0) return [x, y, z];
      const dx = x - pivotX;
      const dz = z - pivotZ;
      return [pivotX + dx * cosA - dz * sinA, y, pivotZ + dx * sinA + dz * cosA];
    };
    return [
      rot(cx - half, cz - half),
      rot(cx + half, cz - half),
      rot(cx + half, cz + half),
      rot(cx - half, cz + half)
    ];
  }

  buildSliderRail(plat, theme) {
    const y = plat.y - 0.34;
    let pA, pB;
    if (plat.axis === 'q') {
      const minP = Math.min(...plat.cells.map((c) => c.lp));
      const maxP = Math.max(...plat.cells.map((c) => c.lp));
      const midP = (minP + maxP + 1) * 0.5;
      const minQ = Math.min(...plat.cells.map((c) => c.lq)) + plat.minOffset - 0.15;
      const maxQ = Math.max(...plat.cells.map((c) => c.lq)) + plat.maxOffset + 1.15;
      pA = [midP + plat.y, y, minQ + plat.y];
      pB = [midP + plat.y, y, maxQ + plat.y];
    } else {
      const minP = Math.min(...plat.cells.map((c) => c.lp)) + plat.minOffset - 0.18;
      const maxP = Math.max(...plat.cells.map((c) => c.lp)) + plat.maxOffset + 1.18;
      const q = plat.baseQ + 0.5;
      pA = [minP + plat.y, y, q + plat.y];
      pB = [maxP + plat.y, y, q + plat.y];
    }

    const railCol = hexToRgb(plat.linkedId ? '#f7cf6b' : theme.railColor);
    const grooveCol = [0.14, 0.17, 0.27];
    const vd = this.viewDir;
    const fA = [pA[0] + vd[0] * 0.05, pA[1] + vd[1] * 0.05 + 0.015, pA[2] + vd[2] * 0.05];
    const fB = [pB[0] + vd[0] * 0.05, pB[1] + vd[1] * 0.05 + 0.015, pB[2] + vd[2] * 0.05];
    this.solidBatch.addSegment3D(pA, pB, 0.11, vd, grooveCol, 0.58, 0.2);
    this.solidBatch.addSegment3D(fA, fB, 0.042, vd, railCol, 0.98, 0.55);
  }

  buildElevatorShaft(plat, theme) {
    const ref = plat.cells[0];
    if (!ref) return;
    const wx = ref.lp + plat.baseY + 0.5;
    const wz = ref.lq + plat.baseY + 0.5;
    const topY = plat.baseY + plat.maxOffset + 0.1;
    const botY = plat.baseY + plat.minOffset - 2.4;

    this.solidBatch.addBox({
      cx: wx, cy: topY, cz: wz,
      w: 0.26, h: topY - botY, d: 0.26,
      topColor: '#242c42', leftColor: '#1e2538', rightColor: '#141928',
      alpha: 0.65
    });

    const railCol = hexToRgb(plat.linkedId ? '#ffdf85' : theme.railColor);
    const steps = 12;
    for (let i = 0; i < steps; i += 2) {
      const y0 = botY + ((topY - botY) * i) / steps;
      const y1 = botY + ((topY - botY) * (i + 1)) / steps;
      this.glowBatch.addSegment3D([wx, y0, wz], [wx, y1, wz], 0.045, this.viewDir, railCol, 0.9, 0.85);
    }
  }

  buildMovablePlatformAccent(plat, angle, pivotX, pivotZ, theme) {
    const col = hexToRgb(plat.linkedId ? '#ffdf85' : theme.railColor);
    const effY = plat.type === 'elevator' ? plat.baseY + plat.visualOffset : plat.y;
    const cosA = angle !== 0 ? Math.cos(angle) : 1;
    const sinA = angle !== 0 ? Math.sin(angle) : 0;

    for (const cell of plat.cells) {
      const { wx, wz } = this.getCellWorldPos(plat, cell);
      let rx = wx, rz = wz;
      if (angle !== 0) {
        const dx = wx - pivotX;
        const dz = wz - pivotZ;
        rx = pivotX + dx * cosA - dz * sinA;
        rz = pivotZ + dx * sinA + dz * cosA;
      }
      this.solidBatch.addSphereOct(rx, effY - 0.12, rz + 0.52, 0.055, col, 0.95, 0.7, 0.5);
    }
  }

  buildRuneTile(cell, wx, wy, wz, angle, pivotX, pivotZ, time) {
    const tile = cell.tile;
    const tDef = TILE_TYPES[tile.color] || TILE_TYPES[0];
    const animWx = wx + (tile.offsetP || 0);
    const animWz = wz + (tile.offsetQ || 0);
    const under = cell.underTiles || [];
    const layerStep = under.length >= 4 ? 0.11 : 0.14;
    const s = (tile.scale ?? 1) * 0.64;
    if (s <= 0.02) return;

    // Stacked 3D hidden tiers underneath
    for (let li = 0; li < under.length; li++) {
      const uDef = TILE_TYPES[under[li].color] || TILE_TYPES[0];
      const uWy = wy + 0.14 + li * layerStep;
      const sz = 0.68 - li * 0.02;
      this.solidBatch.addBox({
        cx: wx, cy: uWy, cz: wz,
        w: sz, h: 0.13, d: sz,
        angle, pivotX, pivotZ,
        topColor: uDef.sideDark,
        leftColor: uDef.fill,
        rightColor: uDef.sideDark,
        gloss: 0.35
      });
    }

    const alpha = tile.alpha ?? 1;
    const stackLift = under.length * layerStep;
    const pressDip = (tile.pressDip || 0) * 0.055;
    const animWy = wy + 0.16 + stackLift - pressDip + (tile.dropOffset || 0);

    const isTotem = tile.special === 'totem';
    const topPts3D = this.solidBatch.addBox({
      cx: animWx, cy: animWy, cz: animWz,
      w: s, h: 0.16 * (tile.scale ?? 1), d: s,
      angle, pivotX, pivotZ,
      topColor: isTotem ? '#f7d57e' : tDef.fill,
      leftColor: isTotem ? '#d4a13c' : tDef.topLight,
      rightColor: isTotem ? '#9e701d' : tDef.sideDark,
      alpha,
      gloss: tile.pressDip > 0.05 ? 0.95 : 0.72,
      emissive: tile.pressDip > 0.05 ? 0.35 : isTotem ? 0.28 : 0.06
    });

    // Subtle glazed ceramic top cap bevel highlight
    if (s > 0.25 && alpha > 0.4) {
      this.solidBatch.addBox({
        cx: animWx, cy: animWy + 0.012, cz: animWz,
        w: s * 0.82, h: 0.015, d: s * 0.82,
        angle, pivotX, pivotZ,
        topColor: isTotem ? '#fff8d4' : tDef.topLight,
        leftColor: tDef.topLight,
        rightColor: tDef.fill,
        alpha: alpha * (tile.pressDip > 0.05 ? 0.6 : 0.26),
        gloss: 0.95,
        emissive: tile.pressDip > 0.05 ? 0.45 : 0.12
      });
    }

    const projTop = topPts3D.map((pt) => this.project3D(pt[0], pt[1], pt[2]));
    const avgDepth = (projTop[0].depth + projTop[1].depth + projTop[2].depth + projTop[3].depth) * 0.25;
    this.cellHitPolys.push({ cell, pts: projTop, depth: avgDepth + 0.02 });

    // Record center rotated world coordinates for floating 3D skill & stack badge
    let rcx = animWx, rcz = animWz;
    if (angle !== 0) {
      const dx = animWx - pivotX;
      const dz = animWz - pivotZ;
      rcx = pivotX + dx * Math.cos(angle) - dz * Math.sin(angle);
      rcz = pivotZ + dx * Math.sin(angle) + dz * Math.cos(angle);
    }

    if (tile.special && (tile.scale ?? 1) > 0.2) {
      this.buildFloating3DSkill(tile.special, rcx, animWy, rcz, tile.scale ?? 1, tDef, time);
    }

    if (under.length > 0 && (tile.scale ?? 1) > 0.7) {
      this._stackBadges.push({
        x: projTop[1].x - 2,
        y: projTop[1].y - 1,
        count: under.length + 1
      });
    }
  }

  buildFloating3DSkill(special, wx, wy, wz, scale, tDef, time) {
    const t = time * 0.001;
    const bob = Math.sin(t * 4.8 + wx * 1.4) * 0.085 * scale;
    const pulse = 0.5 + 0.5 * Math.sin(t * 7.5);
    const liftH = (special === 'totem' ? 0.62 : special === 'bell' ? 0.52 : 0.46) * scale + bob;
    const cy = wy + liftH;

    // Ground glow halo & rising light pillar
    this.glowBatch.addRing3D(wx, wy + 0.02, wz, 0.34 * scale, 0.22 * scale, 18, [1.0, 0.92, 0.62], 0.38, 1.0);
    this.glowBatch.addCylinder(wx, wy + 0.01, wz, 0.16 * scale, 0.07 * scale, liftH, 10, [1.0, 0.95, 0.72], 0.2, 0, 1.0);

    const lightRgb = hexToRgb(tDef.topLight || '#ffd666');
    const goldBright = [1.0, 0.97, 0.82];
    const goldMid = [0.98, 0.82, 0.36];
    const cyanGlow = [0.5, 0.96, 0.89];

    if (special === 'prism_p' || special === 'prism_q') {
      const axis = special === 'prism_p' ? 'p' : 'q';
      this.solidBatch.addPrismCrystal(wx, cy, wz, 0.38 * scale, 0.14 * scale, axis, t * 2.1, [1.0, 0.99, 0.92], lightRgb, 0.98);
      this.glowBatch.addSoftHalo(wx, cy, wz, 0.52 * scale, this.camRight, this.camUp, lightRgb, 0.42, 20);

      // Pulsing twin 3D directional arrowheads beyond both tips
      const tipDist = (0.45 + pulse * 0.08) * scale;
      for (const dir of [-1, 1]) {
        const tx = axis === 'p' ? wx + dir * tipDist : wx;
        const tz = axis === 'q' ? wz + dir * tipDist : wz;
        this.glowBatch.addBillboard(tx, cy, tz, 0.1 * scale, this.camRight, this.camUp, goldBright, 0.85, true, 0);
      }
    } else if (special === 'bell') {
      // 3D Golden Resonance Bell Dome + Clapper + Twin Counter-Rotating 3D Gyroscope Rings!
      this.solidBatch.addCylinder(wx, cy - 0.12 * scale, wz, 0.21 * scale, 0.14 * scale, 0.18 * scale, 12, goldMid, 1.0, 0.85, 0.35);
      this.solidBatch.addCone(wx, cy + 0.06 * scale, wz, 0.14 * scale, 0.12 * scale, 12, goldBright, 1.0, 0.9, 0.45);
      this.solidBatch.addSphereOct(wx, cy - 0.15 * scale, wz, 0.06 * scale, [1, 1, 1], 1.0, 0.9, 0.8);

      this.glowBatch.addRing3D(wx, cy, wz, 0.34 * scale, 0.045 * scale, 22, goldBright, 0.85, 1.0, 0.65, 0.35, t * 2.8);
      this.glowBatch.addRing3D(wx, cy, wz, 0.31 * scale, 0.04 * scale, 22, cyanGlow, 0.78, 1.0, -0.58, 0.48, -t * 2.3);
      this.glowBatch.addSoftHalo(wx, cy, wz, 0.55 * scale, this.camRight, this.camUp, [1.0, 0.88, 0.48], 0.4, 20);
    } else if (special === 'totem') {
      // Grand 3D Spinning Star Totem Octahedron + Tilted Orbit Ring + 4 Orbiting Starlight Motes!
      this.solidBatch.addOctahedron(
        wx, cy, wz,
        0.24 * scale, 0.36 * scale, 0.32 * scale, 0.24 * scale,
        t * 2.2, goldBright, [0.85, 0.58, 0.14], 1.0, 0.95, 0.55
      );
      this.glowBatch.addRing3D(wx, cy, wz, 0.42 * scale, 0.045 * scale, 26, goldBright, 0.85, 1.0, 0.48, Math.sin(t * 2) * 0.3, t * 1.6);
      this.glowBatch.addSoftHalo(wx, cy, wz, 0.68 * scale, this.camRight, this.camUp, [1.0, 0.9, 0.55], 0.46, 22);

      for (let i = 0; i < 4; i++) {
        const a = t * 3.1 + (i * Math.PI) / 2;
        const ox = wx + Math.cos(a) * 0.42 * scale;
        const oz = wz + Math.sin(a) * 0.42 * scale;
        const oy = cy + Math.sin(a * 2) * 0.12 * scale;
        const mCol = i % 2 === 0 ? [1, 1, 1] : cyanGlow;
        this.glowBatch.addBillboard(ox, oy, oz, 0.075 * scale, this.camRight, this.camUp, mCol, 0.95, true, a);
      }
    }
  }

  buildLockOverlay(wx, wy, wz, angle, pivotX, pivotZ) {
    let rx = wx, rz = wz;
    if (angle !== 0) {
      const dx = wx - pivotX;
      const dz = wz - pivotZ;
      rx = pivotX + dx * Math.cos(angle) - dz * Math.sin(angle);
      rz = pivotZ + dx * Math.sin(angle) + dz * Math.cos(angle);
    }
    const y = wy + 0.22;
    const gold = [0.96, 0.85, 0.58];
    const r = 0.34;
    const corners = this.getRotatedCorners(wx, wz, r, angle, pivotX, pivotZ, y);
    this.solidBatch.addSegment3D(corners[0], corners[2], 0.036, this.viewDir, gold, 0.95, 0.45);
    this.solidBatch.addSegment3D(corners[1], corners[3], 0.036, this.viewDir, gold, 0.95, 0.45);
    this.solidBatch.addOctahedron(rx, y + 0.04, rz, 0.14, 0.14, 0.1, 0.14, angle + Math.PI / 4, [0.22, 0.28, 0.44], [0.96, 0.82, 0.46], 1.0, 0.7, 0.25);
  }

  buildCrowMesh(wx, wy, wz, angle, pivotX, pivotZ, time) {
    let rx = wx, rz = wz;
    if (angle !== 0) {
      const dx = wx - pivotX;
      const dz = wz - pivotZ;
      rx = pivotX + dx * Math.cos(angle) - dz * Math.sin(angle);
      rz = pivotZ + dx * Math.sin(angle) + dz * Math.cos(angle);
    }
    const bob = Math.sin(time * 0.005) * 0.035;
    const baseY = wy + 0.18 + bob;
    const bodyCol = [0.13, 0.15, 0.24];
    const beakCol = [0.95, 0.72, 0.34];

    // Stylized Monument Valley 3D Crow Body (tapered obsidian cylinder + rounded crown + golden beak + pearl eyes)
    this.solidBatch.addCylinder(rx, baseY, rz, 0.22, 0.15, 0.42, 12, bodyCol, 1.0, 0.35, 0.02);
    this.solidBatch.addSphereOct(rx, baseY + 0.44, rz, 0.16, bodyCol, 1.0, 0.4, 0.02);
    // Pointed golden beak facing viewer-left (-X, +Z)
    const beakTip = [rx - 0.32, baseY + 0.40, rz + 0.12];
    const b0 = [rx - 0.12, baseY + 0.46, rz + 0.04];
    const b1 = [rx - 0.12, baseY + 0.34, rz + 0.04];
    const b2 = [rx - 0.06, baseY + 0.40, rz + 0.14];
    this.solidBatch.addTri(b0, b1, beakTip, [-0.6, 0.4, 0.7], beakCol, 1.0, 0.6, 0.2);
    this.solidBatch.addTri(b1, b2, beakTip, [-0.6, -0.4, 0.7], beakCol, 1.0, 0.6, 0.2);
    this.solidBatch.addTri(b2, b0, beakTip, [-0.6, 0.5, 0.5], beakCol, 1.0, 0.6, 0.2);
    // Bright pearl eye
    this.solidBatch.addSphereOct(rx - 0.11, baseY + 0.45, rz + 0.12, 0.042, [1.0, 0.98, 0.92], 1.0, 0.8, 0.85);
  }

  buildShrinePedestal(engine, theme) {
    const s = engine.shrine;
    const wx = s.p + s.y + 0.5;
    const wz = s.q + s.y + 0.5;

    this.solidBatch.addBox({
      cx: wx, cy: s.y - 0.24, cz: wz, w: 0.95, h: 7.5, d: 0.95,
      topColor: theme.pillarLeft, leftColor: theme.pillarLeft, rightColor: theme.pillarRight,
      archDetail: true
    });
    this.solidBatch.addBox({
      cx: wx, cy: s.y, cz: wz, w: 1.0, h: 0.25, d: 1.0,
      topColor: '#ffd966', leftColor: '#e6a324', rightColor: '#b57410',
      gloss: 0.55, emissive: 0.32
    });
    this.solidBatch.addBox({
      cx: wx, cy: s.y + 0.14, cz: wz, w: 0.66, h: 0.14, d: 0.66,
      topColor: '#fff8d4', leftColor: '#f5c75d', rightColor: '#cf9224',
      gloss: 0.72, emissive: 0.45
    });
  }

  buildShrineCrystalMesh(engine, state, time) {
    const s = engine.shrine;
    const wx = s.p + s.y + 0.5;
    const wz = s.q + s.y + 0.5;
    const t = time * 0.001;
    const bob = Math.sin(t * 2.8) * 0.1;
    const noteBounce = state.shrinePulse && state.shrinePulse.life > 0 ? 1 + state.shrinePulse.life * 0.22 : 1.0;
    const bloom = (state.phase === 'victory' ? 1.38 : 1.0) * noteBounce;
    const cy = s.y + 0.72 + bob;

    const proj = this.project3D(wx, cy, wz);
    const sc = this.tileSize / 52;
    this.shrineHitbox = { x: proj.x, y: proj.y, radius: 32 * sc };

    // Spinning 3D faceted golden shrine crystal (rich sunlit gold/ivory facets)
    this.solidBatch.addOctahedron(
      wx, cy, wz,
      0.24 * bloom, 0.44 * bloom, 0.36 * bloom, 0.24 * bloom,
      t * 1.15, [1.0, 0.96, 0.80], [0.92, 0.66, 0.20], 1.0, 0.95, 0.42
    );

    // Silky circular radial aura (feathers cleanly to 0 at edge so the golden crystal shines sharply inside!)
    this.glowBatch.addSoftHalo(wx, cy, wz, 0.88 * bloom, this.camRight, this.camUp, [1.0, 0.86, 0.48], 0.52, 24);
    this.glowBatch.addSoftHalo(wx, cy, wz, 0.42 * bloom, this.camRight, this.camUp, [1.0, 0.97, 0.84], 0.34, 18);

    // Expanding breathing halo ring
    const ringT = (t * 0.7) % 1;
    this.glowBatch.addRing3D(wx, cy, wz, (0.28 + ringT * 0.55) * bloom, 0.035, 24, [1.0, 0.92, 0.7], (1 - ringT) * 0.55, 1.0, 0.45, 0.2, t);

    // Musical note resonance pulse ring
    if (state.shrinePulse && state.shrinePulse.life > 0.02) {
      const spA = state.shrinePulse.life;
      const spRgb = hexToRgb(state.shrinePulse.color || '#ffe89c');
      this.glowBatch.addRing3D(wx, cy, wz, 0.34 + (1 - spA) * 0.75, 0.055, 28, spRgb, spA * 0.85, 1.0, 0.2, 0, t * 2);
    }
  }

  buildTravelerPlinth(engine, theme) {
    const t = engine.traveler;
    const wx = t.p + t.y + 0.5;
    const wz = t.q + t.y + 0.5;

    this.solidBatch.addBox({
      cx: wx, cy: t.y - 0.24, cz: wz, w: 0.95, h: 4.5, d: 0.95,
      topColor: theme.pillarLeft, leftColor: theme.pillarLeft, rightColor: theme.pillarRight
    });
    this.solidBatch.addBox({
      cx: wx, cy: t.y, cz: wz, w: 1.0, h: 0.25, d: 1.0,
      topColor: '#ffd966', leftColor: '#e6a324', rightColor: '#b57410',
      gloss: 0.55, emissive: 0.32
    });
  }

  buildTravelerMesh(engine, state, time) {
    const pos = this.getTravelerWorldPos(engine, state);
    const greetHop = state.travelerGreet > 0 ? Math.sin(state.travelerGreet * Math.PI) * 0.3 : 0;
    const idleBob = state.travelerWalk?.active ? 0 : Math.sin(time * 0.004) * 0.035;
    const wx = pos.wx;
    const wy = pos.wy + idleBob + greetHop;
    const wz = pos.wz;

    const proj = this.project3D(wx, wy + 0.45, wz);
    const sc = this.tileSize / 52;
    this.travelerHitbox = { x: proj.x, y: proj.y, radius: 24 * sc };

    // Guide mode pulsing beacon ring around Traveler
    if (state.activeTool === 'guide') {
      const p = 0.5 + 0.5 * Math.sin(time * 0.008);
      this.glowBatch.addRing3D(wx, pos.wy + 0.02, wz, 0.36 + p * 0.08, 0.055, 24, [1.0, 0.94, 0.65], 0.65 + p * 0.35, 1.0);
    }

    // Contact shadow disc
    this.solidBatch.addRing3D(wx, pos.wy + 0.01, wz, 0.14, 0.28, 14, [0.1, 0.13, 0.22], 0.35, 0);

    // Sculpted 3D White Ceramic Robe (Cone)
    this.solidBatch.addCone(wx, wy + 0.05, wz, 0.21, 0.46, 16, [0.99, 0.98, 0.95], 1.0, 0.32, 0.08);
    // Dark spherical head
    this.solidBatch.addSphereOct(wx, wy + 0.54, wz, 0.095, [0.16, 0.19, 0.29], 1.0, 0.35, 0.02);
    // Iconic Monument Valley tall white conical hat
    this.solidBatch.addCone(wx, wy + 0.58, wz, 0.115, 0.36, 14, [1.0, 1.0, 0.98], 1.0, 0.4, 0.12);
  }

  buildGoldenRoadRibbons(engine, state, time) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 0.0055);
    const guideSet = state.activeTool === 'guide' ? engine.getTravelerReachableMap() : null;
    const goldRgb = [1.0, 0.95, 0.66];

    for (const cell of engine.grid.values()) {
      if (!cell.lit || cell.underTiles.length > 0) continue;
      const wx = cell.p + cell.y;
      const wz = cell.q + cell.y;
      const wy = cell.y + 0.03;

      const nq = engine.getCell(cell.p, cell.q + 1);
      if (nq && nq.lit && nq.underTiles.length === 0) {
        this.glowBatch.addSegment3D(
          [wx + 0.16, wy, wz + 1.0],
          [wx + 0.84, wy, wz + 1.0],
          0.055, this.viewDir, goldRgb, 0.72 + pulse * 0.28, 1.0
        );
      }
      const np = engine.getCell(cell.p + 1, cell.q);
      if (np && np.lit && np.underTiles.length === 0) {
        this.glowBatch.addSegment3D(
          [wx + 1.0, wy, wz + 0.16],
          [wx + 1.0, wy, wz + 0.84],
          0.055, this.viewDir, goldRgb, 0.72 + pulse * 0.28, 1.0
        );
      }

      if (guideSet && guideSet.has(cell)) {
        const c = [
          [wx + 0.05, wy + 0.02, wz + 0.05],
          [wx + 0.95, wy + 0.02, wz + 0.05],
          [wx + 0.95, wy + 0.02, wz + 0.95],
          [wx + 0.05, wy + 0.02, wz + 0.95]
        ];
        for (let i = 0; i < 4; i++) {
          this.glowBatch.addSegment3D(c[i], c[(i + 1) % 4], 0.042, this.viewDir, [1.0, 0.98, 0.86], 0.7 + pulse * 0.3, 1.0);
        }
      }
    }
  }

  buildIllusionSeams(engine, time) {
    const pulse = 0.38 + 0.32 * Math.sin(time * 0.0035);
    const rgb = [1.0, 0.91, 0.65];

    for (const cell of engine.grid.values()) {
      const wx = cell.p + cell.y;
      const wz = cell.q + cell.y;
      const wy = cell.y + 0.025;

      const nq = engine.getCell(cell.p, cell.q + 1);
      if (nq && nq.y !== cell.y) {
        for (let s = 0; s < 4; s += 2) {
          this.glowBatch.addSegment3D(
            [wx + s * 0.25 + 0.04, wy, wz + 1.0],
            [wx + (s + 1) * 0.25 + 0.04, wy, wz + 1.0],
            0.028, this.viewDir, rgb, pulse, 1.0
          );
        }
      }
      const np = engine.getCell(cell.p + 1, cell.q);
      if (np && np.y !== cell.y) {
        for (let s = 0; s < 4; s += 2) {
          this.glowBatch.addSegment3D(
            [wx + 1.0, wy, wz + s * 0.25 + 0.04],
            [wx + 1.0, wy, wz + (s + 1) * 0.25 + 0.04],
            0.028, this.viewDir, rgb, pulse, 1.0
          );
        }
      }
    }
  }

  buildPortalLinks(engine, state, time) {
    const groups = new Map();
    for (const cell of engine.grid.values()) {
      if (cell.portal) {
        if (!groups.has(cell.portal)) groups.set(cell.portal, []);
        groups.get(cell.portal).push(cell);
      }
    }
    if (groups.size === 0) return;

    const palette = {
      A: [0.22, 0.92, 0.84],
      B: [0.96, 0.44, 0.84],
      C: [1.0, 0.78, 0.20]
    };
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.005);

    for (const [key, pair] of groups.entries()) {
      const col = palette[key] || palette.A;
      for (const c of pair) {
        const lift = 0.07 + (c.underTiles ? c.underTiles.length : 0) * 0.14;
        const wx = c.p + c.y + 0.5;
        const wy = c.y + lift;
        const wz = c.q + c.y + 0.5;
        this.glowBatch.addRing3D(wx, wy, wz, 0.43 + pulse * 0.04, 0.056, 26, col, 0.78, 0.75);
        this.glowBatch.addSoftHalo(wx, wy + 0.08, wz, 0.28, this.camRight, this.camUp, col, 0.28, 16);
      }

      if (pair.length >= 2) {
        const a = [pair[0].p + pair[0].y + 0.5, pair[0].y + 0.2, pair[0].q + pair[0].y + 0.5];
        const b = [pair[1].p + pair[1].y + 0.5, pair[1].y + 0.2, pair[1].q + pair[1].y + 0.5];
        const isSel = state.selectedCell && (state.selectedCell === pair[0] || state.selectedCell === pair[1]);
        this.glowBatch.addParabolicArc(a, b, 1.1, isSel ? 0.042 : 0.026, 20, this.viewDir, col, isSel ? 0.88 : 0.52, true);
      }
    }
  }

  buildSelectionAndHint(engine, state, time) {
    const drawCellFrame = (cell, rgb, alpha, thick = 0.036) => {
      const lift = 0.18 + (cell.underTiles ? cell.underTiles.length : 0) * (cell.underTiles && cell.underTiles.length >= 4 ? 0.11 : 0.14);
      const wx = cell.p + cell.y;
      const wz = cell.q + cell.y;
      const wy = cell.y + lift;
      const pts = [
        [wx, wy, wz],
        [wx + 1, wy, wz],
        [wx + 1, wy, wz + 1],
        [wx, wy, wz + 1]
      ];
      for (let i = 0; i < 4; i++) {
        this.glowBatch.addSegment3D(pts[i], pts[(i + 1) % 4], thick, this.viewDir, rgb, alpha, 1.0);
      }
    };

    if (state.activeTool === 'hammer') {
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.008);
      for (const c of engine.grid.values()) {
        if (!c.lit || c.crow || c.locked) {
          drawCellFrame(c, [1.0, 0.88, 0.43], 0.35 + pulse * 0.45, 0.032);
        }
      }
    }

    if (state.selectedCell) {
      drawCellFrame(state.selectedCell, [1, 1, 1], 0.98, 0.044);
      if (!state.activeTool) {
        for (const n of engine.getNeighbors(state.selectedCell)) {
          if (engine.canSwap(state.selectedCell, n)) {
            const isIllusion = n.y !== state.selectedCell.y;
            drawCellFrame(n, isIllusion ? [1.0, 0.88, 0.47] : [1, 1, 1], isIllusion ? 0.9 : 0.55, isIllusion ? 0.036 : 0.025);
          }
        }
      }
    }

    if (state.hint && state.hint.type === 'swap') {
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.008);
      drawCellFrame(state.hint.a, [1.0, 0.93, 0.58], 0.58 + pulse * 0.42, 0.045);
      drawCellFrame(state.hint.b, [1.0, 0.93, 0.58], 0.58 + pulse * 0.42, 0.045);
    }
  }

  buildMechanismHandles(engine, state, time) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.007);

    for (const plat of engine.platforms) {
      let wx, wy, wz, kind, spinAngle = 0, radiusHit = 26, isHinted = false;

      if (plat.type === 'slider') {
        const maxP = Math.max(...plat.cells.map((c) => c.lp));
        const maxQ = Math.max(...plat.cells.map((c) => c.lq));
        const p = plat.axis === 'q' ? maxP + 1.36 : maxP + 1 + plat.visualOffset + 0.36;
        const q = plat.axis === 'q' ? maxQ + plat.visualOffset + 0.5 : plat.baseQ + 0.5;
        wx = p + plat.y;
        wy = plat.y + 0.05;
        wz = q + plat.y;
        kind = plat.axis === 'q' ? 'slider_q' : 'slider';
        isHinted = state.hint && state.hint.type === 'slide' &&
          (state.hint.platformId === plat.id || state.hint.platformId === plat.linkedId);
      } else if (plat.type === 'elevator') {
        const frontCell = plat.cells[plat.cells.length - 1];
        wx = frontCell.lp + plat.baseY + 0.95;
        wy = plat.baseY + plat.visualOffset - 0.52;
        wz = frontCell.lq + plat.baseY + 0.95;
        kind = 'elevator';
        isHinted = state.hint && state.hint.type === 'elevate' &&
          (state.hint.platformId === plat.id || state.hint.platformId === plat.linkedId);
      } else if (plat.type === 'rotator') {
        const p = plat.centerP + 2.28;
        const q = plat.centerQ + 0.5;
        wx = p + plat.y;
        wy = plat.y + 0.05;
        wz = q + plat.y;
        kind = 'rotator';
        spinAngle = plat.rotationSteps * (Math.PI / 2) + plat.visualAngle;
        radiusHit = 28;
        isHinted = state.hint && state.hint.type === 'rotate' &&
          (state.hint.platformId === plat.id || state.hint.platformId === plat.linkedId);
      } else {
        continue;
      }

      const proj = this.project3D(wx, wy, wz);
      this.handleHitboxes.push({
        type: plat.type,
        axis: plat.axis || 'p',
        platformId: plat.id,
        x: proj.x,
        y: proj.y,
        radius: radiusHit,
        kind,
        spinAngle,
        isHinted,
        isLinked: !!plat.linkedId
      });

      // 3D Sculpted Golden Dial Handle Mesh
      const dialR = plat.type === 'rotator' ? 0.34 : 0.30;
      const goldFace = plat.linkedId ? [1.0, 0.88, 0.55] : [0.97, 0.81, 0.45];
      const goldEdge = [0.78, 0.52, 0.14];

      this.solidBatch.addCylinder(wx, wy - 0.08, wz, dialR, dialR, 0.12, 18, goldEdge, 1.0, 0.75, 0.22);
      this.solidBatch.addRing3D(wx, wy + 0.045, wz, dialR * 0.5, dialR, 18, goldFace, 1.0, 0.42);

      // Decorative white ceramic pips on top of 3D dial
      if (kind === 'rotator') {
        for (let i = 0; i < 4; i++) {
          const a = spinAngle + (i * Math.PI) / 2;
          this.solidBatch.addSphereOct(wx + Math.cos(a) * 0.16, wy + 0.09, wz + Math.sin(a) * 0.16, 0.048, [1, 1, 0.96], 1.0, 0.8, 0.7);
        }
        this.solidBatch.addSphereOct(wx, wy + 0.1, wz, 0.055, [1, 1, 0.96], 1.0, 0.8, 0.7);
      } else if (kind === 'elevator') {
        for (const o of [-0.14, 0, 0.14]) {
          this.solidBatch.addSphereOct(wx, wy + 0.09 + o, wz, 0.048, [1, 1, 0.96], 1.0, 0.8, 0.7);
        }
      } else {
        for (const o of [-0.14, 0, 0.14]) {
          const px = kind === 'slider' ? wx + o : wx;
          const pz = kind === 'slider_q' ? wz + o : wz;
          this.solidBatch.addSphereOct(px, wy + 0.09, pz, 0.048, [1, 1, 0.96], 1.0, 0.8, 0.7);
        }
      }

      // Hint golden halo around hinted handle
      if (isHinted) {
        this.glowBatch.addRing3D(wx, wy + 0.05, wz, dialR + 0.12 + pulse * 0.14, 0.06, 22, [1.0, 0.89, 0.48], 0.45 + pulse * 0.55, 1.0);
      }
    }
  }

  // Convert screen-space VFX items into GPU WebGL 3D glows/beams/waves/shards!
  // We convert screen pixels back into clip-aligned world positions at the camera center plane for 100% consistent VFX in both 2D & WebGL!
  screenToWorldPlane(sx, sy) {
    const W = platform.width;
    const H = platform.height;
    const ts = this.tileSize;
    const cx = this.camCenterX;
    const cy = this.camCenterY;
    const cz = this.camCenterZ;
    const centerSX = this.originX + (cx - cz) * COS30 * ts;
    const centerSY = this.originY + ((cx + cz) * SIN30 - cy) * ts;
    const dxWorld = (sx - centerSX) / (ISO_SCALE * ts);
    const dyWorld = -(sy - centerSY) / (ISO_SCALE * ts);
    return [
      cx + this.camRight[0] * dxWorld + this.camUp[0] * dyWorld,
      cy + this.camRight[1] * dxWorld + this.camUp[1] * dyWorld,
      cz + this.camRight[2] * dxWorld + this.camUp[2] * dyWorld
    ];
  }

  buildEffects3D(state) {
    const pxToWorld = 1 / (ISO_SCALE * this.tileSize);

    // 1. Multi-layered Prism Energy Beams
    for (const b of state.beams) {
      const a = Math.max(0, Math.min(1, b.life));
      const p1 = this.screenToWorldPlane(b.x1, b.y1);
      const p2 = this.screenToWorldPlane(b.x2, b.y2);
      const col = hexToRgb(b.color || '#ffd978');
      this.glowBatch.addSegment3D(p1, p2, 16 * (0.4 + 0.6 * a) * pxToWorld, this.viewDir, col, a * 0.48, 1.0);
      this.glowBatch.addSegment3D(p1, p2, 7.5 * a * pxToWorld, this.viewDir, [1.0, 0.91, 0.6], a * 0.9, 1.0);
      this.glowBatch.addSegment3D(p1, p2, 3.0 * a * pxToWorld, this.viewDir, [1, 1, 1], a, 1.0);
    }

    // 2. Star Totem Curved Celestial Lightning Arcs
    if (state.arcs) {
      for (const arc of state.arcs) {
        const a = Math.max(0, Math.min(1, arc.life));
        const p1 = this.screenToWorldPlane(arc.x1, arc.y1);
        const p2 = this.screenToWorldPlane(arc.x2, arc.y2);
        const col = hexToRgb(arc.color || '#ffd978');
        this.glowBatch.addParabolicArc(p1, p2, 0.85, 5.5 * a * pxToWorld, 14, this.viewDir, col, a * 0.55, false);
        this.glowBatch.addParabolicArc(p1, p2, 0.85, 2.2 * a * pxToWorld, 14, this.viewDir, [1, 0.99, 0.94], a, false);
        this.glowBatch.addBillboard(p2[0], p2[1], p2[2], 10 * a * pxToWorld, this.camRight, this.camUp, [1.0, 0.97, 0.83], a, true, a * 4);
      }
    }

    // 3. Expanding Harmonic Shockwave Rings
    for (const w of state.waves) {
      if (w.delay && w.delay > 0) continue;
      const a = Math.max(0, Math.min(1, w.life));
      const c = this.screenToWorldPlane(w.x, w.y);
      const rad = w.radius * pxToWorld;
      const col = hexToRgb(w.color || '#ffe596');
      this.glowBatch.addRing3D(c[0], c[1], c[2], rad, (w.thick || 4) * 2.2 * a * pxToWorld, 28, col, a * 0.45, 1.0);
      this.glowBatch.addRing3D(c[0], c[1], c[2], rad, (w.thick || 3) * a * pxToWorld, 28, [1.0, 0.98, 0.88], a, 1.0);
    }

    // 4. GPU Burst Shards & Sparks (non-note particles)
    for (const pt of state.particles) {
      if (pt.shape === 'note') continue;
      const a = Math.max(0, Math.min(1, pt.life * 1.25));
      const c = this.screenToWorldPlane(pt.x, pt.y);
      const col = hexToRgb(pt.color || '#fff3cc');
      this.glowBatch.addBillboard(c[0], c[1], c[2], pt.size * 1.15 * pxToWorld, this.camRight, this.camUp, col, a, pt.shape === 'diamond', pt.rot);
    }
  }

  // Lightweight Crisp 2D Text / Note / Stack-Pip Overlay on top of WebGL 3D Canvas
  renderOverlay(engine, state, time) {
    const ctx = this.overlayCtx;
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.overlayCanvas.width, this.overlayCanvas.height);
    ctx.scale(platform.dpr, platform.dpr);

    // 1. Stack layer count badges (2/3/4/5)
    for (const b of this._stackBadges) {
      ctx.fillStyle = '#232a40';
      ctx.strokeStyle = '#ffd985';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 7.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5d6';
      ctx.font = '700 9.5px "PingFang SC", "Noto Sans SC", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${b.count}`, b.x, b.y + 0.5);
    }

    // 2. Level 1 first-move animated drag guide dot
    if (engine.config.id === 1 && engine.movesUsed === 0 && engine.score === 0 && state.phase === 'idle') {
      const h = this.handleHitboxes.find((item) => item.type === 'slider');
      if (h) {
        const slideAnim = (time * 0.0014) % 1;
        const ax = h.x + 18 + slideAnim * 24 * COS30;
        const ay = h.y + 8 + slideAnim * 24 * 0.5;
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
    }

    // 3. Rising glowing musical notes (♪ / ♫)
    for (const pt of state.particles) {
      if (pt.shape !== 'note') continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * 1.25));
      ctx.translate(pt.x, pt.y);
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
      ctx.restore();
    }

    // 4. Crisp Floating Chinese Popups
    for (const pop of state.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pop.life * 1.6);
      ctx.font = `700 ${pop.size || 16}px "PingFang SC", "Noto Sans SC", "Hiragino Kaku Gothic ProN", "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(18, 24, 42, 0.52)';
      ctx.fillText(pop.text, pop.x, pop.y + 1.5);
      ctx.fillStyle = pop.color || '#fff6d6';
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    ctx.restore();
  }
}
