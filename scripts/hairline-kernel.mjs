/**
 * vint-slides Hairline 3D Isometric Geometry Kernel (zero presets).
 *
 * Pure orthographic isometric math primitives following @lucasmarkes/hairline:
 *   - Rule 09 (radius): outer rounded ring for silhouette + inset innerRing for dim top crease
 *   - Rule 06 (honesty): painter's-algorithm opaque plate occlusion, guides behind plates
 *   - Rule 04 (accent): bright outside (`hl-hi-plate`), dim inside (`hl-crease`)
 *
 * Exports:
 *   createCamera, fitCamera, proj, facing, rrect, rings, circ, hull, prism,
 *   isoSlab, isoCylinder, isoDot, poly, seg, openPath.
 */

const rad = (d) => (d * Math.PI) / 180;
const r2 = (n) => Math.round(n * 100) / 100;

export const poly = (pts) => "M" + pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L") + "Z";
export const seg = (a, b) => `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;
export const openPath = (pts) => (pts.length < 2 ? "" : "M" + pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L"));

/** Create orthographic isometric camera (default 2:1 view: azDeg=45, k=0.5) */
export function createCamera({ azDeg = 45, k = 0.5, scale = 1, ox = 0, oy = 0 } = {}) {
  return { az: rad(azDeg), k, S: scale, ox, oy };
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

/** 3D rounded rectangle ring with outward normals (nu, nv) */
export function rrect(u0, v0, u1, v1, r, n = 8) {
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

const ringAt = (P, ring, z) => ring.map((q) => P(q.u, q.v, z));

export function facing(C) {
  const s = Math.sin(C.az);
  const c = Math.cos(C.az);
  return (q) => q.nu * s + q.nv * c >= -1e-6;
}

function contiguousRun(ring, keep) {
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
  const frontPts = contiguousRun(innerRing || ring, frontFn);
  const crease = frontPts.length >= 2 ? openPath(ringAt(P, frontPts, z1)) : "";
  const topPoly = poly(topPts);
  return { sil, crease, topPoly };
}

/**
 * Render a 3D rounded slab with authentic Hairline inset crease (Rule 09).
 */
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
export function isoDot(C, P, x, y, z, radius = 1.8, cls = "hl-hi-dot") {
  const [cx, cy] = P(x, y, z);
  const rx = r2(radius * C.S);
  const ry = r2(radius * C.S * C.k);
  return `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${rx}" ry="${ry}" class="${cls}" />`;
}
