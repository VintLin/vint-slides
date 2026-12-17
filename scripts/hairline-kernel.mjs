// @generated from vint-design-core/kernel/hairline-kernel.mjs — DO NOT EDIT DIRECTLY.
// Edit upstream in 010_vint-design-core and run: node ../010_vint-design-core/scripts/sync.mjs --sync
/**
 * Vint Design Hairline 3D Isometric Geometry Kernel (zero canned presets).
 *
 * Pure orthographic isometric math primitives following @lucasmarkes/hairline:
 *   - Rule 09 (radius): outer rounded ring for silhouette + inset innerRing for dim top crease
 *   - Rule 06 (honesty): painter's-algorithm opaque plate occlusion, guides behind plates
 *   - Rule 04 (accent): bright outside (`hl-hi-plate`), dim inside (`hl-crease`)
 *
 * Exports:
 *   rad, r2, clamp, poly, seg, openPath,
 *   createCamera, Cam, proj, unproj, fitCamera, fit, facing,
 *   rrect, rings, fillet, circ, hull, ringAt, run, prism,
 *   isoSlab, isoCylinder, isoDot,
 *   face, quad, depthSort, openBox, rising, extrude, ring, onPlane, shift, fitBoxes.
 */

export const rad = (d) => (d * Math.PI) / 180;
export const r2 = (n) => Math.round(n * 100) / 100;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export const poly = (pts) => "M" + pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L") + "Z";
export const seg = (a, b) => `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;
export const openPath = (pts) => (pts.length < 2 ? "" : "M" + pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L"));

/** Create orthographic isometric camera (default 2:1 view: azDeg=45, k=0.5) */
export function createCamera({ azDeg = 45, k = 0.5, scale = 1, ox = 0, oy = 0 } = {}) {
  return { az: rad(azDeg), k, S: scale, ox, oy };
}

/** Positional shorthand for browser/figure callers */
export function Cam(azDeg = 45, k = 0.5, scale = 1) {
  return { az: rad(azDeg), k, S: scale, ox: 0, oy: 0 };
}

export function proj(C) {
  const c = Math.cos(C.az);
  const s = Math.sin(C.az);
  const zf = Math.sqrt(1 - C.k * C.k);
  return (x, y, z) => {
    const X = x * c - y * s;
    const Y = x * s + y * c;
    return [C.ox + C.S * X, C.oy + C.S * (Y * C.k - z * zf)];
  };
}

/** Inverse projection from screen (sx, sy) onto horizontal plane z */
export function unproj(C, sx, sy, z = 0) {
  const c = Math.cos(C.az);
  const s = Math.sin(C.az);
  const zf = Math.sqrt(1 - C.k * C.k);
  const X = (sx - C.ox) / C.S;
  const Y = ((sy - C.oy) / C.S + z * zf) / C.k;
  return [X * c + Y * s, -X * s + Y * c];
}

export function fitCamera(C, pts3d, cx, cy) {
  C.ox = 0;
  C.oy = 0;
  const P = proj(C);
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (const p of pts3d) {
    const q = P(p[0], p[1], p[2]);
    if (q[0] < minX) minX = q[0];
    if (q[0] > maxX) maxX = q[0];
    if (q[1] < minY) minY = q[1];
    if (q[1] > maxY) maxY = q[1];
  }
  C.ox = cx - (minX + maxX) / 2;
  C.oy = cy - (minY + maxY) / 2;
  return C;
}

export const fit = fitCamera;

/** 3D rounded rectangle ring with outward normals (nu, nv) */
export function rrect(u0, v0, u1, v1, r = 5, n = 8) {
  r = Math.max(0, Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2));
  const out = [];
  const corners = [
    [u1 - r, v1 - r, 0],
    [u0 + r, v1 - r, 90],
    [u0 + r, v0 + r, 180],
    [u1 - r, v0 + r, 270],
  ];
  for (const [cu, cv, a0] of corners) {
    for (let k = 0; k <= n; k++) {
      const a = rad(a0 + (90 * k) / n);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      out.push({ u: cu + r * ca, v: cv + r * sa, nu: ca, nv: sa });
    }
  }
  return out;
}

/**
 * Paired outer + inset inner rings (Hairline Rule 09):
 * outer ring defines the bright silhouette; inner ring inset by `inset` (1.2–2.0u)
 * defines the subtle recessed top crease.
 */
export function rings(u0, v0, u1, v1, r = 5, inset = 1.4, n = 8) {
  const b = Math.min(inset, Math.max(0, r * 0.45), (u1 - u0) * 0.12, (v1 - v0) * 0.12);
  const outer = rrect(u0, v0, u1, v1, r, n);
  const inner = b > 0.15 ? rrect(u0 + b, v0 + b, u1 - b, v1 - b, Math.max(0.5, r - b), n) : outer;
  return { outer, inner };
}

/** Fillet any 2D polygon for beveled tabs, notches, or silhouettes */
export function fillet(pts, radii, steps = 5) {
  const n = pts.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const r = Array.isArray(radii) ? radii[i] : radii;
    const v1x = p0[0] - p1[0], v1y = p0[1] - p1[1], l1 = Math.hypot(v1x, v1y) || 1;
    const v2x = p2[0] - p1[0], v2y = p2[1] - p1[1], l2 = Math.hypot(v2x, v2y) || 1;
    const d = Math.min(r, l1 * 0.45, l2 * 0.45);
    const ax = p1[0] + (v1x / l1) * d, ay = p1[1] + (v1y / l1) * d;
    const bx = p1[0] + (v2x / l2) * d, by = p1[1] + (v2y / l2) * d;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, mt = 1 - t;
      out.push([
        mt * mt * ax + 2 * mt * t * p1[0] + t * t * bx,
        mt * mt * ay + 2 * mt * t * p1[1] + t * t * by,
      ]);
    }
  }
  return out;
}

/** 3D circular ring with outward normals */
export function circ(R, n = 48, cx = 0, cy = 0) {
  const out = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    out.push({ u: cx + R * ca, v: cy + R * sa, nu: ca, nv: sa });
  }
  return out;
}

/** Monotone chain 2D convex hull */
export function hull(input) {
  const pts = input.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [];
  const up = [];
  for (const p of pts) {
    while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (up.length > 1 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  lo.pop();
  up.pop();
  return lo.concat(up);
}

export const ringAt = (P, ring, z) => ring.map((q) => P(q.u, q.v, z));

export function facing(C) {
  const s = Math.sin(C.az);
  const c = Math.cos(C.az);
  return (q) => q.nu * s + q.nv * c >= -1e-6;
}

export function run(ring, keep) {
  const n = ring.length;
  let start = -1;
  for (let i = 0; i < n; i++) {
    if (keep(ring[i]) && !keep(ring[(i + n - 1) % n])) {
      start = i;
      break;
    }
  }
  if (start < 0) return keep(ring[0]) ? ring.slice() : [];
  const out = [];
  for (let k = 0; k < n && keep(ring[(start + k) % n]); k++) {
    out.push(ring[(start + k) % n]);
  }
  return out;
}

/** Extrude a 2D ring from z0 to z1 into silhouette hull + inset front top crease */
export function prism(P, frontFn, ring, innerRing, z0, z1) {
  const topPts = ringAt(P, ring, z1);
  const botPts = ringAt(P, ring, z0);
  const sil = poly(hull(topPts.concat(botPts)));
  const frontPts = run(innerRing || ring, frontFn);
  const crease = frontPts.length >= 2 ? openPath(ringAt(P, frontPts, z1)) : "";
  const topPoly = poly(topPts);
  return { sil, crease, topPoly };
}

/** Render a 3D rounded slab with authentic Hairline inset crease (Rule 09) */
export function isoSlab(P, frontFn, {
  x0, y0, x1, y1, z0, z1, r = 5, inset = 1.4, steps = 8,
  silClass = "hl-sil",
  creaseClass = "hl-crease",
  topFill = null,
} = {}) {
  const { outer, inner } = rings(x0, y0, x1, y1, r, inset, steps);
  const { sil, crease, topPoly } = prism(P, frontFn, outer, inner, z0, z1);
  const parts = [`<path d="${sil}" class="${silClass}" />`];
  if (topFill) {
    parts.push(`<path d="${topPoly}" fill="${topFill}" stroke="none" />`);
  }
  if (crease) {
    parts.push(`<path d="${crease}" class="${creaseClass}" />`);
  }
  return parts.join("\n");
}

/** Render a 3D isometric cylinder with inset top crease */
export function isoCylinder(P, frontFn, {
  cx = 0, cy = 0, R = 16, z0 = 0, z1 = 10, inset = 1.2,
  silClass = "hl-sil",
  creaseClass = "hl-crease",
  topFill = null,
} = {}) {
  const outer = circ(R, 44, cx, cy);
  const inner = circ(Math.max(1, R - inset), 44, cx, cy);
  const { sil, crease, topPoly } = prism(P, frontFn, outer, inner, z0, z1);
  const parts = [`<path d="${sil}" class="${silClass}" />`];
  if (topFill) {
    parts.push(`<path d="${topPoly}" fill="${topFill}" stroke="none" />`);
  }
  if (crease) {
    parts.push(`<path d="${crease}" class="${creaseClass}" />`);
  }
  return parts.join("\n");
}

/** Render a crisp projected isometric dot (elliptical indicator on a plane) */
export function isoDot(C, P, x, y, z, radius = 1.8, cls = "c-ink") {
  const [cx, cy] = P(x, y, z);
  const rx = r2(radius * C.S);
  const ry = r2(radius * C.S * C.k);
  return `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${rx}" ry="${ry}" class="${cls}" />`;
}

// ---------------------------------------------------------------------------
// Engineering 3D Primitives (Hairline-first defaults + optional solid faces)
// ---------------------------------------------------------------------------

const ISO_BLEED_PX = 1.5;
const SHARP_TURN_RAD = 0.5;

function point3(point) {
  if (Array.isArray(point)) return [point[0], point[1], point[2] ?? 0];
  return [point.x, point.y, point.z ?? 0];
}

function boxCorners({ x, y, z, w, d, h }) {
  return [0, w].flatMap((dx) => [0, d].flatMap((dy) => [0, h].map((dz) => [x + dx, y + dy, z + dz])));
}

function cleanRing(ring) {
  const out = [];
  for (const q of ring) {
    const prev = out[out.length - 1];
    if (!prev || Math.hypot(q.u - prev.u, q.v - prev.v) > 1e-9) out.push(q);
  }
  if (out.length > 1) {
    const first = out[0];
    const last = out[out.length - 1];
    if (Math.hypot(first.u - last.u, first.v - last.v) <= 1e-9) out.pop();
  }
  return out;
}

function ringArea(ring) {
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    area += a.u * b.v - b.u * a.v;
  }
  return area / 2;
}

function projectionFrame(P) {
  const origin = P(0, 0, 0);
  const diff = (q) => [q[0] - origin[0], q[1] - origin[1]];
  const ex = diff(P(1, 0, 0));
  const ey = diff(P(0, 1, 0));
  const ez = diff(P(0, 0, 1));
  const r1 = [ex[0], ey[0], ez[0]];
  const r2v = [ex[1], ey[1], ez[1]];
  const view = [
    r1[1] * r2v[2] - r1[2] * r2v[1],
    r1[2] * r2v[0] - r1[0] * r2v[2],
    r1[0] * r2v[1] - r1[1] * r2v[0],
  ];
  const len = Math.hypot(...view) || 1;
  return { ex, ey, view: view.map((v) => v / len) };
}

function cameraViewVector(C) {
  if (!C) return [1, 1, 1];
  const zf = Math.sqrt(Math.max(0, 1 - C.k * C.k));
  return [Math.sin(C.az) * zf, Math.cos(C.az) * zf, C.k];
}

function wallTurn(prev, wall) {
  const dot = prev.nx * wall.nx + prev.ny * wall.ny;
  const cross = prev.nx * wall.ny - prev.ny * wall.nx;
  return Math.abs(Math.atan2(cross, dot));
}

function buildWalls(ring, { ex, ey, view }, { inward = false, leftSide = "left", rightSide = "right" } = {}) {
  const n = ring.length;
  const sign = inward ? -1 : 1;
  return ring.map((a, i) => {
    const b = ring[(i + 1) % n];
    const dx = b.u - a.u;
    const dy = b.v - a.v;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (dy / len) * sign;
    const ny = (-dx / len) * sign;
    const seen = nx * view[0] + ny * view[1] > 1e-7;
    const screenX = nx * ex[0] + ny * ey[0];
    return { a, b, nx, ny, seen, side: screenX < 0 ? leftSide : rightSide };
  });
}

function visibleContours(walls, P, z) {
  const n = walls.length;
  if (!walls.some((wall) => wall.seen)) return [];
  const starts = [];
  for (let i = 0; i < n; i++) {
    if (walls[i].seen && !walls[(i - 1 + n) % n].seen) starts.push(i);
  }
  if (!starts.length) {
    const pts = walls.map((wall) => P(wall.a.u, wall.a.v, z));
    pts.push(pts[0]);
    return [pts];
  }
  return starts.map((start) => {
    const pts = [];
    let i = start;
    for (let k = 0; k < n; k++) {
      const wall = walls[i];
      if (!wall.seen) break;
      if (k === 0) pts.push(P(wall.a.u, wall.a.v, z));
      pts.push(P(wall.b.u, wall.b.v, z));
      i = (i + 1) % n;
    }
    return pts;
  });
}

function hiddenContours(walls, P, z) {
  return visibleContours(walls.map((wall) => ({ ...wall, seen: !wall.seen })), P, z);
}

function mergeWallRuns(walls, maxTurn = Infinity) {
  const n = walls.length;
  const runs = [];
  for (let i = 0; i < n; i++) {
    const wall = walls[i];
    if (!wall.seen) continue;
    const prev = walls[(i - 1 + n) % n];
    const last = runs[runs.length - 1];
    if (last && last.end === i - 1 && last.side === wall.side && wallTurn(prev, wall) <= maxTurn) {
      last.walls.push(wall);
      last.end = i;
    } else {
      runs.push({ side: wall.side, start: i, end: i, walls: [wall] });
    }
  }
  if (runs.length > 1) {
    const first = runs[0];
    const last = runs[runs.length - 1];
    if (
      first.start === 0 &&
      last.end === n - 1 &&
      first.side === last.side &&
      wallTurn(walls[n - 1], walls[0]) <= maxTurn
    ) {
      last.walls.push(...first.walls);
      runs.shift();
    }
  }
  return runs;
}

function runQuadPath(run, P, zFrom, zTo) {
  const chain = [run.walls[0].a, ...run.walls.map((wall) => wall.b)];
  const fromPts = chain.map((q) => P(q.u, q.v, zFrom));
  const toPts = chain.map((q) => P(q.u, q.v, zTo));
  return poly([...fromPts, ...toPts.reverse()]);
}

function sortByView(items, boxOf, [vx, vy, vz]) {
  const boxes = items.map(boxOf);
  const eps = 1e-9;
  const behind = (a, b) =>
    (vx >= 0 ? a.x + a.w <= b.x + eps : a.x >= b.x + b.w - eps) ||
    (vy >= 0 ? a.y + a.d <= b.y + eps : a.y >= b.y + b.d - eps) ||
    (vz >= 0 ? a.z + a.h <= b.z + eps : a.z >= b.z + b.h - eps);
  const depth = ({ x, y, z, w, d, h }) =>
    (x + w / 2) * vx + (y + d / 2) * vy + (z + h / 2) * vz;
  const pending = items.map((_, i) => i);
  const order = [];
  while (pending.length) {
    const free = pending.filter((i) =>
      pending.every(
        (j) => j === i || !(behind(boxes[j], boxes[i]) && !behind(boxes[i], boxes[j])),
      ),
    );
    const pool = free.length ? free : pending;
    const next = pool.reduce((a, b) => (depth(boxes[b]) < depth(boxes[a]) ? b : a));
    order.push(items[next]);
    pending.splice(pending.indexOf(next), 1);
  }
  return order;
}

function slabGeometry(P, { x, y, z, w, d, h, r = 0, inset = 1.4 }) {
  const ring = cleanRing(rrect(x, y, x + w, y + d, r));
  if (ringArea(ring) < 0) ring.reverse();
  const frame = projectionFrame(P);
  const walls = buildWalls(ring, frame);
  const n = walls.length;

  const faces = { left: "", right: "", edges: "", top: "", sil: "", crease: "" };
  for (const run of mergeWallRuns(walls)) {
    faces[run.side] += runQuadPath(run, P, z, z + h);
  }

  const contours = visibleContours(walls, P, z);
  const edges = contours.map((pts) => openPath(pts));
  for (let i = 0; i < n; i++) {
    const wall = walls[i];
    const prev = walls[(i - 1 + n) % n];
    if (wall.seen !== prev.seen || (wall.seen && prev.seen && wallTurn(prev, wall) > SHARP_TURN_RAD)) {
      edges.push(seg(P(wall.a.u, wall.a.v, z), P(wall.a.u, wall.a.v, z + h)));
    }
  }

  const topPts = ring.map((q) => P(q.u, q.v, z + h));
  const botPts = ring.map((q) => P(q.u, q.v, z));
  faces.edges = edges.join("");
  faces.top = poly(topPts);
  faces.sil = poly(hull(topPts.concat(botPts)));

  // Rule 09 inset front top crease matching @lucasmarkes/hairline
  const b = inset > 0 ? Math.min(inset, Math.max(0, r * 0.45), w * 0.12, d * 0.12) : 0;
  const creaseRing = b > 0.15
    ? cleanRing(rrect(x + b, y + b, x + w - b, y + d - b, Math.max(0.5, r - b)))
    : ring;
  if (ringArea(creaseRing) < 0) creaseRing.reverse();
  const creaseWalls = buildWalls(creaseRing, frame);
  faces.crease = visibleContours(creaseWalls, P, z + h).map((pts) => openPath(pts)).join("");
  return { faces, walls, contours };
}

/**
 * Closed polygon through 3D world points (`[x, y, z]` or `{ x, y, z }`). Use on side faces (fix x
 * or y across corners) or horizontal planes for panels, doors, and cutaways.
 *
 * @param {(x: number, y: number, z: number) => [number, number]} P
 * @param {readonly ([number, number, number] | { x: number, y: number, z?: number })[]} corners
 */
export function face(P, corners) {
  return poly(corners.map((pt) => P(...point3(pt))));
}

/**
 * Flat horizontal rectangle at height z, spanning `[x, x + w] × [y, y + d]`.
 *
 * @param {(x: number, y: number, z: number) => [number, number]} P
 */
export function quad(P, x, y, w, d, z = 0) {
  return face(P, [
    [x, y, z],
    [x + w, y, z],
    [x + w, y + d, z],
    [x, y + d, z],
  ]);
}

/**
 * Orders items so each paints after everything behind it. An item is behind another when the two
 * are apart along some axis and it sits on the away side of the viewer (derived from `C`, or the
 * standard (+x, +y, +z) octant when omitted). Cycles fall back to box-centre depth along view.
 *
 * @template T
 * @param {T[]} items
 * @param {(item: T) => { x: number, y: number, z: number, w: number, d: number, h: number }} [boxOf]
 * @param {{ az: number, k: number }} [C]
 * @returns {T[]}
 */
export function depthSort(items, boxOf = (item) => item, C = null) {
  return sortByView(items, boxOf, cameraViewVector(C));
}

/**
 * A lidless box with wall thickness and an interior floor.
 * Hairline default: paint `outer.sil` (`.hl-sil`) + `outer.crease` (`.hl-crease`), draw interior
 * (`floor`, `innerEdges`, and contents) clipped to `rim`, then stroke `rim` (`.hl-edge-line`).
 * Optional solid-shaded mode: paint `outer.{left,right,edges,top}` and `innerRight`/`innerLeft`.
 *
 * @param {(x: number, y: number, z: number) => [number, number]} P
 * @param {{ x: number, y: number, z: number, w: number, d: number, h: number, wall: number, floor: number, r?: number, inset?: number }} box
 */
export function openBox(P, { x, y, z, w, d, h, wall, floor, r = 0, inset = 1.4 }) {
  const iw = w - wall * 2;
  const id = d - wall * 2;
  if (iw <= 0 || id <= 0) {
    throw new RangeError("openBox requires w and d to be greater than 2 * wall");
  }
  if (floor > h) {
    throw new RangeError("openBox requires floor <= h");
  }
  const outer = slabGeometry(P, { x, y, z, w, d, h, r, inset }).faces;
  const ix = x + wall;
  const iy = y + wall;
  const low = z + floor;
  const high = z + h;
  const innerRadius = Math.max(0, Math.min(r - wall, iw / 2, id / 2));
  const rimRing = cleanRing(rrect(ix, iy, ix + iw, iy + id, innerRadius));
  if (ringArea(rimRing) < 0) rimRing.reverse();

  const innerWalls = buildWalls(rimRing, projectionFrame(P), {
    inward: true,
    leftSide: "innerLeft",
    rightSide: "innerRight",
  });
  const innerFaces = { innerLeft: "", innerRight: "" };
  for (const run of mergeWallRuns(innerWalls)) {
    innerFaces[run.side] += runQuadPath(run, P, high, low);
  }

  const n = innerWalls.length;
  const innerEdges = visibleContours(innerWalls, P, low).map((pts) => openPath(pts));
  for (let i = 0; i < n; i++) {
    const wallItem = innerWalls[i];
    const prev = innerWalls[(i - 1 + n) % n];
    if (wallItem.seen && prev.seen && wallTurn(prev, wallItem) > SHARP_TURN_RAD) {
      innerEdges.push(seg(P(wallItem.a.u, wallItem.a.v, low), P(wallItem.a.u, wallItem.a.v, high)));
    }
  }

  return {
    outer,
    rim: poly(rimRing.map((q) => P(q.u, q.v, high))),
    innerRight: innerFaces.innerRight,
    innerLeft: innerFaces.innerLeft,
    floor: poly(rimRing.map((q) => P(q.u, q.v, low))),
    innerEdges: innerEdges.join(""),
    inside: { x: ix, y: iy, z: low, w: iw, d: id, h: high - low },
  };
}

/**
 * A part that rises out of the surface under it. Clip to `silhouette`, translate down by `t * drop`
 * (`0` raised → `1` flush), and draw `base` outside the clip.
 * `silhouette` hugs the exact `base` contour at the bottom (zero leakage below the floor at any
 * scale) and pads the left, right, and top edges by a fixed screen-space hairline bleed.
 *
 * @param {{ az: number, k: number, S: number, ox: number, oy: number }} C
 * @param {(x: number, y: number, z: number) => [number, number]} P
 * @param {{ x: number, y: number, z: number, w: number, d: number, h: number, r?: number, inset?: number }} box
 */
export function rising(C, P, box) {
  const { faces, walls, contours } = slabGeometry(P, box);
  const { h } = box;
  const basePts = contours[0] || [];
  const backTopPts = hiddenContours(walls, P, box.z + h)[0] || [];

  let silhouette;
  if (basePts.length >= 2 && backTopPts.length >= 2) {
    const rightSign = basePts[0][0] >= basePts[basePts.length - 1][0] ? 1 : -1;
    const leftSign = -rightSign;
    const bottomPoly = basePts.map(([px, py], idx) => {
      if (idx === 0) return [px + rightSign * ISO_BLEED_PX, py];
      if (idx === basePts.length - 1) return [px + leftSign * ISO_BLEED_PX, py];
      return [px, py];
    });
    const topPoly = backTopPts.map(([px, py], idx) => {
      if (idx === 0) return [px + leftSign * ISO_BLEED_PX, py - ISO_BLEED_PX];
      if (idx === backTopPts.length - 1) return [px + rightSign * ISO_BLEED_PX, py - ISO_BLEED_PX];
      return [px, py - ISO_BLEED_PX];
    });
    silhouette = poly([...bottomPoly, ...topPoly]);
  } else {
    silhouette = poly(hull(boxCorners(box).map((corner) => P(...corner))));
  }

  return {
    ...faces,
    base: contours.map((pts) => openPath(pts)).join(""),
    silhouette,
    drop: Math.abs(P(0, 0, h)[1] - P(0, 0, 0)[1]),
  };
}

/**
 * Extrudes any non-self-occluding 2D outline (convex, curved, or notched/L-shaped) from z by h.
 * Hairline default: fill `body` with `var(--hl-plate)` (`stroke="none"`), stroke `outline` with
 * `.hl-edge-line` (or `.hl-hi-line`), and stroke `crease` with `.hl-crease`.
 * For deeply self-occluding concave assemblies (e.g. a deep U-channel whose front arm hides its
 * back arm), split into sub-boxes and sort with `depthSort()`.
 *
 * @param {{ az: number, k: number, S: number, ox: number, oy: number }} C
 * @param {(x: number, y: number, z: number) => [number, number]} P
 * @param {readonly ([number, number] | { x: number, y: number })[]} points
 * @param {number} z
 * @param {number} h
 */
export function extrude(C, P, points, z, h) {
  const raw = [];
  for (const p of points) {
    const [px, py] = Array.isArray(p) ? p : [p.x, p.y];
    const prev = raw[raw.length - 1];
    if (!prev || Math.hypot(px - prev[0], py - prev[1]) > 1e-9) raw.push([px, py]);
  }
  if (raw.length > 1 && Math.hypot(raw[0][0] - raw.at(-1)[0], raw[0][1] - raw.at(-1)[1]) <= 1e-9) {
    raw.pop();
  }
  let area = 0;
  for (let i = 0; i < raw.length; i++) {
    const a = raw[i];
    const b = raw[(i + 1) % raw.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  if (raw.length < 3 || Math.abs(area) < 1e-12) {
    throw new Error("extrude requires a non-degenerate 2D polygon");
  }
  const ccw = (area < 0 ? raw.slice().reverse() : raw).map(([u, v]) => ({ u, v }));
  const frame = projectionFrame(P);
  const walls = buildWalls(ccw, frame);
  const runs = mergeWallRuns(walls, SHARP_TURN_RAD);

  // Sort runs back-to-front using P's actual projection view vector so concave walls never drift from P.
  const sortedRuns = sortByView(
    runs,
    (run) => {
      const pts = [run.walls[0].a, ...run.walls.map((wItem) => wItem.b)];
      const xs = pts.map((q) => q.u);
      const ys = pts.map((q) => q.v);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      return { x: minX, y: minY, z, w: Math.max(...xs) - minX, d: Math.max(...ys) - minY, h };
    },
    frame.view,
  );

  let left = "";
  let right = "";
  for (const run of sortedRuns) {
    const facePath = runQuadPath(run, P, z, z + h);
    if (run.side === "left") left += facePath;
    else right += facePath;
  }

  const n = walls.length;
  const edges = visibleContours(walls, P, z).map((pts) => openPath(pts));
  const outlineParts = [...edges, ...hiddenContours(walls, P, z + h).map((pts) => openPath(pts))];
  const creaseParts = visibleContours(walls, P, z + h).map((pts) => openPath(pts));
  for (let i = 0; i < n; i++) {
    const wall = walls[i];
    const prev = walls[(i - 1 + n) % n];
    const isSilhouetteUpright = wall.seen !== prev.seen;
    const isSharpInteriorUpright = wall.seen && prev.seen && wallTurn(prev, wall) > SHARP_TURN_RAD;
    if (isSilhouetteUpright || isSharpInteriorUpright) {
      const upright = seg(P(wall.a.u, wall.a.v, z), P(wall.a.u, wall.a.v, z + h));
      edges.push(upright);
      if (isSilhouetteUpright) outlineParts.push(upright);
      else creaseParts.push(upright);
    }
  }

  const top = poly(raw.map(([px, py]) => P(px, py, z + h)));
  return {
    left,
    right,
    edges: edges.join(""),
    top,
    body: left + right + top,
    outline: outlineParts.join(""),
    crease: creaseParts.join(""),
  };
}

/**
 * A circle of radius r on one of the three world planes: 'x', 'y', or 'z'.
 *
 * @param {(x: number, y: number, z: number) => [number, number]} P
 * @param {"x" | "y" | "z"} plane
 * @param {[number, number, number] | { x: number, y: number, z?: number }} center
 * @param {number} r
 * @param {number} [n]
 */
export function ring(P, plane, center, r, n = 32) {
  if (!["x", "y", "z"].includes(plane)) throw new Error(`Unknown plane: ${plane}`);
  const [cx, cy, cz] = point3(center);
  const steps = Math.max(3, Math.floor(n));
  const points = Array.from({ length: steps }, (_, k) => {
    const angle = (k / steps) * Math.PI * 2;
    const u = r * Math.cos(angle);
    const v = r * Math.sin(angle);
    if (plane === "x") return P(cx, cy + u, cz + v);
    if (plane === "y") return P(cx + u, cy, cz + v);
    return P(cx + u, cy + v, cz);
  });
  return poly(points);
}

/**
 * Exact SVG matrix(...) transform that lays a 2D group flat on a face. 'top' reads along +x and
 * down +y; 'left' (the +y face) and 'right' (the +x face) read across the face and down -z.
 *
 * @param {(x: number, y: number, z: number) => [number, number]} P
 * @param {"top" | "left" | "right"} plane
 * @param {[number, number, number] | { x: number, y: number, z?: number }} point
 */
export function onPlane(P, plane, point) {
  const [x, y, z] = point3(point);
  const o = P(x, y, z);
  let along;
  let down;
  if (plane === "top") {
    along = P(x + 1, y, z);
    down = P(x, y + 1, z);
  } else if (plane === "left") {
    along = P(x + 1, y, z);
    down = P(x, y, z - 1);
  } else if (plane === "right") {
    along = P(x, y - 1, z);
    down = P(x, y, z - 1);
  } else {
    throw new Error(`Unknown plane: ${plane}`);
  }
  const fmt = (value) => Math.round(value * 1e4) / 1e4 || 0;
  const values = [along[0] - o[0], along[1] - o[1], down[0] - o[0], down[1] - o[1], o[0], o[1]];
  return `matrix(${values.map(fmt).join(" ")})`;
}

/** Screen-space translate, in px, for a world move of (dx, dy, dz). */
export function shift(P, dx = 0, dy = 0, dz = 0) {
  const [x0, y0] = P(0, 0, 0);
  const [x1, y1] = P(dx, dy, dz);
  return { x: r2(x1 - x0), y: r2(y1 - y0) };
}

/**
 * Fit every box (including all of its reachable extreme positions when supplied) into a drawing of
 * `width` px with `pad` px around it. Mutates C's S/ox/oy and returns the frame dimensions.
 *
 * @param {{ az: number, k: number, S: number, ox: number, oy: number }} C
 * @param {{ x: number, y: number, z: number, w: number, d: number, h: number }[]} boxes
 * @param {{ width: number, pad?: number }} options
 */
export function fitBoxes(C, boxes, { width, pad = 0 } = {}) {
  if (!Number.isFinite(width) || !Number.isFinite(pad) || pad < 0 || width <= pad * 2) {
    throw new RangeError("fitBoxes requires a positive width greater than 2 * pad");
  }
  const list = Array.isArray(boxes) ? boxes : boxes ? [boxes] : [];
  if (!list.length) throw new RangeError("fitBoxes requires at least one box");
  const unit = { ...C, S: 1, ox: 0, oy: 0 };
  const P = proj(unit);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const box of list) {
    for (const corner of boxCorners(box)) {
      const [px, py] = P(...corner);
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
  }
  const spanX = maxX - minX;
  if (!Number.isFinite(spanX) || spanX <= 1e-12) {
    throw new RangeError("fitBoxes requires boxes with non-zero projected width");
  }
  const scale = (width - pad * 2) / spanX;
  C.S = scale;
  C.ox = pad - minX * scale;
  C.oy = pad - minY * scale;
  return {
    scale,
    origin: [C.ox, C.oy],
    width,
    height: Math.ceil((maxY - minY) * scale + pad * 2),
  };
}
