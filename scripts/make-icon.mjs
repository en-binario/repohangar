// Generates the RepoHangar icons with pure Node (node:zlib, zero external dependencies):
//   - images/icon.png             (256x256 RGBA extension icon, 4x supersampled)
//   - images/icon-mono.svg        (16x16 monochromatic currentColor vector alternative)
//   - images/repohangar-icons.woff (WOFF 1.0 icon font for VS Code contributes.icons, U+E001)
//
// Run with `node scripts/make-icon.mjs`.
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

// ============================================================================
// 1. 2D Geometry Helpers
// ============================================================================

/** Builds a sequence of line segments and tangent circular fillet arcs from vertices { x, y, r }. */
function buildFilletedPath(pts) {
  const segs = [];
  let cur = { x: pts[0].x, y: pts[0].y };
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
    const r = p1.r || 0;
    if (r <= 0) {
      segs.push({ type: 'line', ax: cur.x, ay: cur.y, bx: p1.x, by: p1.y });
      cur = { x: p1.x, y: p1.y };
      continue;
    }
    const v1x = p0.x - p1.x, v1y = p0.y - p1.y;
    const v2x = p2.x - p1.x, v2y = p2.y - p1.y;
    const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
    const u1x = v1x / l1, u1y = v1y / l1;
    const u2x = v2x / l2, u2y = v2y / l2;
    const dot = Math.max(-1, Math.min(1, u1x * u2x + u1y * u2y));
    const halfAngle = Math.acos(dot) / 2;
    const dist = r / Math.tan(halfAngle);
    const t1 = { x: p1.x + u1x * dist, y: p1.y + u1y * dist };
    const t2 = { x: p1.x + u2x * dist, y: p1.y + u2y * dist };
    const bx = u1x + u2x, by = u1y + u2y;
    const bl = Math.hypot(bx, by);
    const centerDist = r / Math.sin(halfAngle);
    const cx = p1.x + (bx / bl) * centerDist;
    const cy = p1.y + (by / bl) * centerDist;
    const a0 = Math.atan2(t1.y - cy, t1.x - cx);
    const a1 = Math.atan2(t2.y - cy, t2.x - cx);
    const cross = (-v1x) * v2y - (-v1y) * v2x;
    const ccw = cross < 0;

    if (Math.hypot(t1.x - cur.x, t1.y - cur.y) > 1e-6) {
      segs.push({ type: 'line', ax: cur.x, ay: cur.y, bx: t1.x, by: t1.y });
    }
    segs.push({ type: 'arc', cx, cy, r, a0, a1, ccw });
    cur = t2;
  }
  const last = pts[pts.length - 1];
  if (Math.hypot(last.x - cur.x, last.y - cur.y) > 1e-6) {
    segs.push({ type: 'line', ax: cur.x, ay: cur.y, bx: last.x, by: last.y });
  }
  return segs;
}

function normAngleDiff(a0, a1, ccw) {
  let d = a1 - a0;
  if (ccw) {
    while (d > 0) d -= 2 * Math.PI;
    while (d < -2 * Math.PI) d += 2 * Math.PI;
  } else {
    while (d < 0) d += 2 * Math.PI;
    while (d > 2 * Math.PI) d -= 2 * Math.PI;
  }
  return d;
}

function distToSegs(segs, x, y) {
  let best = Infinity;
  for (const s of segs) {
    let d;
    if (s.type === 'line') {
      const dx = s.bx - s.ax, dy = s.by - s.ay;
      const t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (y - s.ay) * dy) / (dx * dx + dy * dy)));
      d = Math.hypot(x - (s.ax + t * dx), y - (s.ay + t * dy));
    } else {
      const a = Math.atan2(y - s.cy, x - s.cx);
      const span = normAngleDiff(s.a0, s.a1, s.ccw);
      const rel = normAngleDiff(s.a0, a, s.ccw);
      if ((s.ccw && rel >= span) || (!s.ccw && rel <= span)) {
        d = Math.abs(Math.hypot(x - s.cx, y - s.cy) - s.r);
      } else {
        const p0x = s.cx + s.r * Math.cos(s.a0), p0y = s.cy + s.r * Math.sin(s.a0);
        const p1x = s.cx + s.r * Math.cos(s.a1), p1y = s.cy + s.r * Math.sin(s.a1);
        d = Math.min(Math.hypot(x - p0x, y - p0y), Math.hypot(x - p1x, y - p1y));
      }
    }
    if (d < best) best = d;
  }
  return best;
}

function sampleArc(cx, cy, r, a0, a1, ccw, steps, includeStart = true) {
  const span = normAngleDiff(a0, a1, ccw);
  const out = [];
  for (let i = includeStart ? 0 : 1; i <= steps; i++) {
    const a = a0 + (span * i) / steps;
    out.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return out;
}

function dedupePts(pts, eps = 1e-4) {
  const out = [];
  for (const p of pts) {
    if (out.length === 0 || Math.hypot(p.x - out[out.length - 1].x, p.y - out[out.length - 1].y) > eps) {
      out.push(p);
    }
  }
  if (out.length > 1 && Math.hypot(out[0].x - out[out.length - 1].x, out[0].y - out[out.length - 1].y) <= eps) {
    out.pop();
  }
  return out;
}

/** Converts an open filleted stroke with round end caps into a single closed non-overlapping polygon. */
function strokeToClosedPolygon(segs, halfW, arcSteps = 12) {
  function sampleOffset(side) {
    const pts = [];
    for (const s of segs) {
      if (s.type === 'line') {
        const dx = s.bx - s.ax, dy = s.by - s.ay;
        const l = Math.hypot(dx, dy);
        const nx = (-dy / l) * side, ny = (dx / l) * side;
        pts.push({ x: s.ax + nx * halfW, y: s.ay + ny * halfW });
        pts.push({ x: s.bx + nx * halfW, y: s.by + ny * halfW });
      } else {
        const rOff = s.ccw ? s.r + side * halfW : s.r - side * halfW;
        pts.push(...sampleArc(s.cx, s.cy, Math.max(0.001, rOff), s.a0, s.a1, s.ccw, arcSteps, true));
      }
    }
    return pts;
  }

  const fwd = sampleOffset(-1);
  const bwd = sampleOffset(+1).reverse();

  const lastSeg = segs[segs.length - 1];
  const endPt = lastSeg.type === 'line'
    ? { x: lastSeg.bx, y: lastSeg.by }
    : { x: lastSeg.cx + lastSeg.r * Math.cos(lastSeg.a1), y: lastSeg.cy + lastSeg.r * Math.sin(lastSeg.a1) };
  const endA0 = Math.atan2(fwd[fwd.length - 1].y - endPt.y, fwd[fwd.length - 1].x - endPt.x);
  const endA1 = Math.atan2(bwd[0].y - endPt.y, bwd[0].x - endPt.x);
  const endCap = sampleArc(endPt.x, endPt.y, halfW, endA0, endA1, false, arcSteps, false);

  const firstSeg = segs[0];
  const startPt = firstSeg.type === 'line'
    ? { x: firstSeg.ax, y: firstSeg.ay }
    : { x: firstSeg.cx + firstSeg.r * Math.cos(firstSeg.a0), y: firstSeg.cy + firstSeg.r * Math.sin(firstSeg.a0) };
  const startA0 = Math.atan2(bwd[bwd.length - 1].y - startPt.y, bwd[bwd.length - 1].x - startPt.x);
  const startA1 = Math.atan2(fwd[0].y - startPt.y, fwd[0].x - startPt.x);
  const startCap = sampleArc(startPt.x, startPt.y, halfW, startA0, startA1, false, arcSteps, false);

  return dedupePts([...fwd, ...endCap, ...bwd, ...startCap]);
}

/** Exact single-contour outer silhouette + 3 inner hole contours for the git-branch mark. */
function buildBranchContours({ x1, yTop, yBot, r1, ri1, x3, yRight, r3, ri3, yMid, rCurve, halfW }, steps = 24) {
  const dyTop = Math.sqrt(r1 * r1 - halfW * halfW);
  const dyBot = Math.sqrt(r1 * r1 - halfW * halfW);
  const dyRight = Math.sqrt(r3 * r3 - halfW * halfW);

  const c1x = x1 + rCurve, c1y = yMid + rCurve;
  const c2x = x3 - rCurve, c2y = yMid - rCurve;
  const r1Upper = rCurve + halfW, r1Lower = rCurve - halfW;
  const r2Upper = rCurve - halfW, r2Lower = rCurve + halfW;

  const a1UpperStart = -Math.PI + Math.acos((rCurve - halfW) / (rCurve + halfW));
  const yTrunkSplit = c1y + r1Upper * Math.sin(a1UpperStart);

  // Lower edge of Arc 1 meets vertical trunk at c1y, or intersects bottom ring outer circle directly
  let lowerArc1EndAngle = Math.PI;
  let botRingStartAngle = Math.atan2(-dyBot, halfW);
  if (c1y > yBot - dyBot) {
    const dx = x1 - c1x, dy = yBot - c1y;
    const d = Math.hypot(dx, dy);
    const a = (r1Lower * r1Lower - r1 * r1 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, r1Lower * r1Lower - a * a));
    const xm = c1x + (a * dx) / d, ym = c1y + (a * dy) / d;
    const pA = { x: xm + (h * dy) / d, y: ym - (h * dx) / d };
    const pB = { x: xm - (h * dy) / d, y: ym + (h * dx) / d };
    const hit = pA.y < pB.y ? pA : pB;
    lowerArc1EndAngle = Math.atan2(hit.y - c1y, hit.x - c1x);
    botRingStartAngle = Math.atan2(hit.y - yBot, hit.x - x1);
  }

  // Arc 2 joins right ring cleanly via short vertical neck (requires c2y >= yRight + dyRight)
  if (c2y < yRight + dyRight - 1e-6) {
    throw new Error(`Branch geometry overlap at right ring: c2y (${c2y}) < yRight + dyRight (${yRight + dyRight})`);
  }

  const aTopL = Math.atan2(dyTop, -halfW);
  const aTopR = Math.atan2(dyTop, +halfW);
  const aRightL = Math.atan2(dyRight, -halfW);
  const aRightR = Math.atan2(dyRight, +halfW);
  const aBotL = Math.atan2(-dyBot, -halfW);

  const outer = [
    ...sampleArc(x1, yTop, r1, aTopL, aTopR, false, steps, true),
    { x: x1 + halfW, y: yTrunkSplit },
    ...sampleArc(c1x, c1y, r1Upper, a1UpperStart, -Math.PI / 2, false, Math.round(steps / 2), false),
    ...sampleArc(c2x, c2y, r2Upper, Math.PI / 2, 0, true, Math.round(steps / 2), true),
    ...sampleArc(x3, yRight, r3, aRightL, aRightR, false, steps, true),
    ...sampleArc(c2x, c2y, r2Lower, 0, Math.PI / 2, false, Math.round(steps / 2), true),
    ...sampleArc(c1x, c1y, r1Lower, -Math.PI / 2, lowerArc1EndAngle, true, Math.round(steps / 2), true),
    ...sampleArc(x1, yBot, r1, botRingStartAngle, aBotL, false, steps, true),
  ];

  const holes = [
    sampleArc(x1, yTop, ri1, 0, (2 * Math.PI * (steps - 1)) / steps, false, steps - 1, true),
    sampleArc(x1, yBot, ri1, 0, (2 * Math.PI * (steps - 1)) / steps, false, steps - 1, true),
    sampleArc(x3, yRight, ri3, 0, (2 * Math.PI * (steps - 1)) / steps, false, steps - 1, true),
  ];

  return { outer: dedupePts(outer), holes: holes.map((h) => dedupePts(h)) };
}

// ============================================================================
// 2. Render Full-Color Extension Icon (images/icon.png, 256x256 RGBA)
// ============================================================================

function renderColorIconPng() {
  const S = 256;
  const SS = 4;
  const N = S * SS;
  const px = new Float32Array(N * N * 4);

  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const BG = hex('#102618');
  const HANGAR = hex('#87dba1');
  const BRANCH = hex('#dbf4df');

  function blend(x, y, [r, g, b], a = 1) {
    const i = (y * N + x) * 4;
    px[i] = r * a + px[i] * (1 - a);
    px[i + 1] = g * a + px[i + 1] * (1 - a);
    px[i + 2] = b * a + px[i + 2] * (1 - a);
    px[i + 3] = a + px[i + 3] * (1 - a);
  }

  function fill(test, color) {
    for (let y = 0; y < N; y++) {
      const vy = ((y + 0.5) / N) * 64;
      for (let x = 0; x < N; x++) {
        const vx = ((x + 0.5) / N) * 64;
        if (test(vx, vy)) blend(x, y, color);
      }
    }
  }

  const roundedRect = (x0, y0, x1, y1, r) => (x, y) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const cx = Math.min(Math.max(x, x0 + r), x1 - r);
    const cy = Math.min(Math.max(y, y0 + r), y1 - r);
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
  };

  // Pitched-roof hangar with bottom inward tabs (64x64 viewBox)
  const hangarSegs = buildFilletedPath([
    { x: 13.2, y: 53.4, r: 0 },
    { x: 9.5,  y: 53.4, r: 3.7 },
    { x: 9.5,  y: 20.6, r: 5.2 },
    { x: 32.0, y: 7.9,  r: 4.2 },
    { x: 54.5, y: 20.6, r: 5.2 },
    { x: 54.5, y: 53.4, r: 3.7 },
    { x: 39.3, y: 53.4, r: 0 },
  ]);

  const branchStemSegs = [{ type: 'line', ax: 26.4, ay: 28.5, bx: 26.4, by: 44.3 }];
  const branchCurveSegs = buildFilletedPath([
    { x: 26.4,  y: 44.3, r: 0 },
    { x: 26.4,  y: 39.6, r: 4.7 },
    { x: 42.05, y: 39.6, r: 4.7 },
    { x: 42.05, y: 34.9, r: 0 },
  ]);
  const circles = [
    { cx: 26.4,  cy: 25.0,  ro: 4.85, ri: 2.10 },
    { cx: 26.4,  cy: 47.8,  ro: 4.85, ri: 2.10 },
    { cx: 42.05, cy: 32.45, ro: 4.45, ri: 1.90 },
  ];

  const inBranch = (x, y) => {
    for (const c of circles) {
      if ((x - c.cx) ** 2 + (y - c.cy) ** 2 < c.ri * c.ri) return false;
    }
    for (const c of circles) {
      if ((x - c.cx) ** 2 + (y - c.cy) ** 2 <= c.ro * c.ro) return true;
    }
    return distToSegs(branchStemSegs, x, y) <= 1.35 || distToSegs(branchCurveSegs, x, y) <= 1.35;
  };

  fill(roundedRect(0, 0, 64, 64, 14), BG);
  fill((x, y) => distToSegs(hangarSegs, x, y) <= 2.2, HANGAR);
  fill(inBranch, BRANCH);

  const raw = Buffer.alloc(S * (S * 4 + 1));
  for (let y = 0; y < S; y++) {
    raw[y * (S * 4 + 1)] = 0;
    for (let x = 0; x < S; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const i = ((y * SS + sy) * N + (x * SS + sx)) * 4;
          r += px[i]; g += px[i + 1]; b += px[i + 2]; a += px[i + 3];
        }
      }
      const n = SS * SS;
      a /= n;
      const o = y * (S * 4 + 1) + 1 + x * 4;
      raw[o] = a ? Math.round((r / n / a) * 255) : 0;
      raw[o + 1] = a ? Math.round((g / n / a) * 255) : 0;
      raw[o + 2] = a ? Math.round((b / n / a) * 255) : 0;
      raw[o + 3] = Math.round(a * 255);
    }
  }

  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(S, 0);
  ihdr.writeUInt32BE(S, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ============================================================================
// 3. Monochrome Vector Mark (16x16 Codicon Grid) -> SVG & WOFF 1.0 Font
// ============================================================================

function buildMonochromeAssets() {
  // Optically tuned for 16px VS Code status bar alignment alongside Codicons
  const hangarSegs = buildFilletedPath([
    { x: 2.85,  y: 14.35, r: 0 },
    { x: 1.5,   y: 14.35, r: 1.35 },
    { x: 1.5,   y: 4.95,  r: 1.55 },
    { x: 8.0,   y: 1.35,  r: 1.25 },
    { x: 14.5,  y: 4.95,  r: 1.55 },
    { x: 14.5,  y: 14.35, r: 1.35 },
    { x: 10.0,  y: 14.35, r: 0 },
  ]);

  const hangarOuter = strokeToClosedPolygon(hangarSegs, 0.58, 12);
  const branch = buildBranchContours({
    x1: 6.0,
    yTop: 6.2,
    yBot: 12.9,
    r1: 1.65,
    ri1: 0.78,
    x3: 10.8,
    yRight: 7.9,
    r3: 1.52,
    ri3: 0.72,
    yMid: 10.65,
    rCurve: 1.25,
    halfW: 0.45,
  }, 24);

  const fmt = (v) => Number(v.toFixed(2));
  const polyToPath = (pts) => 'M' + pts.map((p) => `${fmt(p.x)} ${fmt(p.y)}`).join('L') + 'Z';
  const d = [hangarOuter, branch.outer, ...branch.holes].map(polyToPath).join(' ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" role="img" aria-label="RepoHangar">\n  <path fill-rule="evenodd" d="${d}"/>\n</svg>\n`;

  const unitsPerEm = 1000;
  const fontContours = [
    toFontContour(hangarOuter, unitsPerEm, false),
    toFontContour(branch.outer, unitsPerEm, false),
    ...branch.holes.map((h) => toFontContour(h, unitsPerEm, true)),
  ];
  const woff = buildWoffFont(fontContours, 0xe001, unitsPerEm);
  return { svg, woff };
}

function signedArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[i], p1 = pts[(i + 1) % pts.length];
    a += p0.x * p1.y - p1.x * p0.y;
  }
  return a / 2;
}

/** In Y-up TrueType coords: CW (solid) has negative signed area; CCW (hole) has positive signed area. */
function toFontContour(svgPts, unitsPerEm, isHole) {
  const scale = unitsPerEm / 16;
  const clean = [];
  for (const p of svgPts) {
    const x = Math.round(p.x * scale);
    const y = Math.round(unitsPerEm - p.y * scale);
    if (clean.length === 0 || x !== clean[clean.length - 1].x || y !== clean[clean.length - 1].y) {
      clean.push({ x, y });
    }
  }
  if (clean.length > 1 && clean[0].x === clean[clean.length - 1].x && clean[0].y === clean[clean.length - 1].y) {
    clean.pop();
  }
  const area = signedArea(clean);
  if ((isHole && area < 0) || (!isHole && area > 0)) clean.reverse();
  return clean;
}

function pad4(buf) {
  const rem = buf.length % 4;
  return rem === 0 ? buf : Buffer.concat([buf, Buffer.alloc(4 - rem)]);
}

function tableChecksum(buf) {
  const padded = pad4(buf);
  let sum = 0;
  for (let i = 0; i < padded.length; i += 4) sum = (sum + padded.readUInt32BE(i)) >>> 0;
  return sum;
}

function buildWoffFont(contours, codePoint, unitsPerEm) {
  let xMin = Infinity, yMin = Infinity, xMax = -Infinity, yMax = -Infinity;
  let totalPoints = 0;
  for (const c of contours) {
    totalPoints += c.length;
    for (const p of c) {
      if (p.x < xMin) xMin = p.x;
      if (p.y < yMin) yMin = p.y;
      if (p.x > xMax) xMax = p.x;
      if (p.y > yMax) yMax = p.y;
    }
  }

  // glyf (glyph 0 = .notdef empty, glyph 1 = RepoHangar)
  const endPts = [];
  const allPts = [];
  for (const c of contours) {
    for (const p of c) allPts.push(p);
    endPts.push(allPts.length - 1);
  }
  const flags = [], xBytes = [], yBytes = [];
  let px0 = 0, py0 = 0;
  for (const p of allPts) {
    const dx = p.x - px0, dy = p.y - py0;
    px0 = p.x; py0 = p.y;
    let f = 0x01; // on-curve
    if (dx === 0) f |= 0x10;
    else if (dx >= -255 && dx <= 255) { f |= 0x02 | (dx > 0 ? 0x10 : 0); xBytes.push(Math.abs(dx)); }
    else xBytes.push((dx >> 8) & 0xff, dx & 0xff);
    if (dy === 0) f |= 0x20;
    else if (dy >= -255 && dy <= 255) { f |= 0x04 | (dy > 0 ? 0x20 : 0); yBytes.push(Math.abs(dy)); }
    else yBytes.push((dy >> 8) & 0xff, dy & 0xff);
    flags.push(f);
  }
  const g1Header = Buffer.alloc(10 + endPts.length * 2 + 2);
  g1Header.writeInt16BE(contours.length, 0);
  g1Header.writeInt16BE(xMin, 2);
  g1Header.writeInt16BE(yMin, 4);
  g1Header.writeInt16BE(xMax, 6);
  g1Header.writeInt16BE(yMax, 8);
  for (let i = 0; i < endPts.length; i++) g1Header.writeUInt16BE(endPts[i], 10 + i * 2);
  const glyf = pad4(Buffer.concat([g1Header, Buffer.from(flags), Buffer.from(xBytes), Buffer.from(yBytes)]));

  // loca (32-bit offsets)
  const loca = Buffer.alloc(12);
  loca.writeUInt32BE(0, 0);
  loca.writeUInt32BE(0, 4);
  loca.writeUInt32BE(glyf.length, 8);

  // maxp (v1.0)
  const maxp = Buffer.alloc(32);
  maxp.writeUInt32BE(0x00010000, 0);
  maxp.writeUInt16BE(2, 4);
  maxp.writeUInt16BE(totalPoints, 6);
  maxp.writeUInt16BE(contours.length, 8);
  maxp.writeUInt16BE(2, 14);

  // hhea (Codicon vertical metrics: ascent = unitsPerEm, descent = 0)
  const adv = unitsPerEm;
  const hhea = Buffer.alloc(36);
  hhea.writeUInt32BE(0x00010000, 0);
  hhea.writeInt16BE(unitsPerEm, 4);
  hhea.writeInt16BE(0, 6);
  hhea.writeInt16BE(0, 8);
  hhea.writeUInt16BE(adv, 10);
  hhea.writeInt16BE(Math.min(0, xMin), 12);
  hhea.writeInt16BE(adv - xMax, 14);
  hhea.writeInt16BE(xMax, 16);
  hhea.writeInt16BE(1, 18);
  hhea.writeUInt16BE(2, 34);

  // hmtx
  const hmtx = Buffer.alloc(8);
  hmtx.writeUInt16BE(adv, 0); hmtx.writeInt16BE(0, 2);
  hmtx.writeUInt16BE(adv, 4); hmtx.writeInt16BE(xMin, 6);

  // cmap (format 4, platforms 0/3 & 3/1)
  const segCount = 2;
  const sub = Buffer.alloc(16 + segCount * 8);
  sub.writeUInt16BE(4, 0);
  sub.writeUInt16BE(sub.length, 2);
  sub.writeUInt16BE(segCount * 2, 6);
  sub.writeUInt16BE(4, 8);
  sub.writeUInt16BE(1, 10);
  sub.writeUInt16BE(0, 12);
  sub.writeUInt16BE(codePoint, 14);
  sub.writeUInt16BE(0xffff, 16);
  sub.writeUInt16BE(codePoint, 20);
  sub.writeUInt16BE(0xffff, 22);
  sub.writeUInt16BE((1 - codePoint) & 0xffff, 24);
  sub.writeUInt16BE(1, 26);
  const cmapHeader = Buffer.alloc(20);
  cmapHeader.writeUInt16BE(0, 0);
  cmapHeader.writeUInt16BE(2, 2);
  cmapHeader.writeUInt16BE(0, 4); cmapHeader.writeUInt16BE(3, 6); cmapHeader.writeUInt32BE(20, 8);
  cmapHeader.writeUInt16BE(3, 12); cmapHeader.writeUInt16BE(1, 14); cmapHeader.writeUInt32BE(20, 16);
  const cmap = Buffer.concat([cmapHeader, sub]);

  // OS/2 (v4)
  const os2 = Buffer.alloc(96);
  os2.writeUInt16BE(4, 0);
  os2.writeInt16BE(adv, 2);
  os2.writeUInt16BE(400, 4);
  os2.writeUInt16BE(5, 6);
  os2.writeInt16BE(650, 10);
  os2.writeInt16BE(600, 12);
  os2.writeInt16BE(75, 16);
  os2.writeInt16BE(650, 18);
  os2.writeInt16BE(600, 20);
  os2.writeInt16BE(350, 24);
  os2.writeInt16BE(50, 26);
  os2.writeInt16BE(300, 28);
  os2.write('ENBI', 58, 'ascii');
  os2.writeUInt16BE(0x0040, 62);
  os2.writeUInt16BE(codePoint, 64);
  os2.writeUInt16BE(codePoint, 66);
  os2.writeInt16BE(unitsPerEm, 68);
  os2.writeInt16BE(0, 70);
  os2.writeInt16BE(0, 72);
  os2.writeUInt16BE(unitsPerEm, 74);
  os2.writeUInt16BE(0, 76);
  os2.writeUInt32BE(1, 78);
  os2.writeInt16BE(500, 86);
  os2.writeInt16BE(700, 88);
  os2.writeUInt16BE(32, 92);

  // name
  const strings = [
    [1, 'RepoHangar Icons'],
    [2, 'Regular'],
    [3, 'RepoHangar Icons 1.0'],
    [4, 'RepoHangar Icons'],
    [5, 'Version 1.0'],
    [6, 'RepoHangarIcons'],
  ];
  const records = [], strChunks = [];
  let strOff = 0;
  for (const [id, text] of strings) {
    const b = Buffer.from(text, 'latin1');
    records.push({ p: 1, e: 0, l: 0, id, len: b.length, off: strOff });
    strChunks.push(b); strOff += b.length;
  }
  for (const [id, text] of strings) {
    const b = Buffer.alloc(text.length * 2);
    for (let i = 0; i < text.length; i++) b.writeUInt16BE(text.charCodeAt(i), i * 2);
    records.push({ p: 3, e: 1, l: 0x0409, id, len: b.length, off: strOff });
    strChunks.push(b); strOff += b.length;
  }
  const nameHeader = Buffer.alloc(6 + records.length * 12);
  nameHeader.writeUInt16BE(0, 0);
  nameHeader.writeUInt16BE(records.length, 2);
  nameHeader.writeUInt16BE(nameHeader.length, 4);
  records.forEach((r, idx) => {
    const o = 6 + idx * 12;
    nameHeader.writeUInt16BE(r.p, o);
    nameHeader.writeUInt16BE(r.e, o + 2);
    nameHeader.writeUInt16BE(r.l, o + 4);
    nameHeader.writeUInt16BE(r.id, o + 6);
    nameHeader.writeUInt16BE(r.len, o + 8);
    nameHeader.writeUInt16BE(r.off, o + 10);
  });
  const name = Buffer.concat([nameHeader, ...strChunks]);

  // post (v3.0)
  const post = Buffer.alloc(32);
  post.writeUInt32BE(0x00030000, 0);
  post.writeInt16BE(-50, 8);
  post.writeInt16BE(50, 10);

  // head
  const head = Buffer.alloc(54);
  head.writeUInt32BE(0x00010000, 0);
  head.writeUInt32BE(0x00010000, 4);
  head.writeUInt32BE(0x5f0f3cf5, 12);
  head.writeUInt16BE(0x000b, 16);
  head.writeUInt16BE(unitsPerEm, 18);
  head.writeInt16BE(xMin, 36);
  head.writeInt16BE(yMin, 38);
  head.writeInt16BE(xMax, 40);
  head.writeInt16BE(yMax, 42);
  head.writeUInt16BE(8, 46);
  head.writeInt16BE(2, 48);
  head.writeInt16BE(1, 50);

  const rawTables = [
    ['OS/2', os2],
    ['cmap', cmap],
    ['glyf', glyf],
    ['head', head],
    ['hhea', hhea],
    ['hmtx', hmtx],
    ['loca', loca],
    ['maxp', maxp],
    ['name', name],
    ['post', post],
  ].sort((a, b) => (a[0] < b[0] ? -1 : 1));

  const numTables = rawTables.length;
  let searchRange = 16, entrySelector = 0;
  while (searchRange * 2 <= numTables * 16) { searchRange *= 2; entrySelector++; }
  const rangeShift = numTables * 16 - searchRange;

  const sfntHeader = Buffer.alloc(12 + numTables * 16);
  sfntHeader.writeUInt32BE(0x00010000, 0);
  sfntHeader.writeUInt16BE(numTables, 4);
  sfntHeader.writeUInt16BE(searchRange, 6);
  sfntHeader.writeUInt16BE(entrySelector, 8);
  sfntHeader.writeUInt16BE(rangeShift, 10);

  let offset = sfntHeader.length;
  const paddedBuffers = [];
  let headOffset = 0;
  const tableMeta = [];
  rawTables.forEach(([tag, buf], idx) => {
    const csum = tableChecksum(buf);
    const padded = pad4(buf);
    const o = 12 + idx * 16;
    sfntHeader.write(tag, o, 'ascii');
    sfntHeader.writeUInt32BE(csum, o + 4);
    sfntHeader.writeUInt32BE(offset, o + 8);
    sfntHeader.writeUInt32BE(buf.length, o + 12);
    if (tag === 'head') headOffset = offset;
    tableMeta.push({ tag, buf, csum, origLength: buf.length });
    paddedBuffers.push(padded);
    offset += padded.length;
  });

  const ttf = Buffer.concat([sfntHeader, ...paddedBuffers]);
  const adj = (0xb1b0afba - tableChecksum(ttf)) >>> 0;
  ttf.writeUInt32BE(adj, headOffset + 8);
  head.writeUInt32BE(adj, 8);
  tableMeta.find((t) => t.tag === 'head').csum = tableChecksum(head);

  // Wrap into WOFF 1.0
  const woffEntries = [], woffChunks = [];
  let woffOffset = 44 + numTables * 20;
  for (const t of tableMeta) {
    const comp = deflateSync(t.buf, { level: 9 });
    const stored = comp.length < t.origLength ? comp : t.buf;
    woffEntries.push({ tag: t.tag, offset: woffOffset, compLength: stored.length, origLength: t.origLength, origChecksum: t.csum });
    const padded = pad4(stored);
    woffChunks.push(padded);
    woffOffset += padded.length;
  }
  const woffHeader = Buffer.alloc(44 + numTables * 20);
  woffHeader.write('wOFF', 0, 'ascii');
  woffHeader.writeUInt32BE(0x00010000, 4);
  woffHeader.writeUInt32BE(woffOffset, 8);
  woffHeader.writeUInt16BE(numTables, 12);
  woffHeader.writeUInt32BE(ttf.length, 16);
  woffHeader.writeUInt16BE(1, 20);
  woffEntries.forEach((e, idx) => {
    const o = 44 + idx * 20;
    woffHeader.write(e.tag, o, 'ascii');
    woffHeader.writeUInt32BE(e.offset, o + 4);
    woffHeader.writeUInt32BE(e.compLength, o + 8);
    woffHeader.writeUInt32BE(e.origLength, o + 12);
    woffHeader.writeUInt32BE(e.origChecksum, o + 16);
  });
  return Buffer.concat([woffHeader, ...woffChunks]);
}

// ============================================================================
// 4. Write Outputs
// ============================================================================

const png = renderColorIconPng();
const { svg, woff } = buildMonochromeAssets();

mkdirSync(new URL('../images/', import.meta.url), { recursive: true });
writeFileSync(new URL('../images/icon.png', import.meta.url), png);
writeFileSync(new URL('../images/icon-mono.svg', import.meta.url), svg);
writeFileSync(new URL('../images/repohangar-icons.woff', import.meta.url), woff);
console.log(`images/icon.png written (256x256, ${png.length} bytes)`);
console.log(`images/icon-mono.svg written (${svg.length} bytes)`);
console.log(`images/repohangar-icons.woff written (${woff.length} bytes)`);
