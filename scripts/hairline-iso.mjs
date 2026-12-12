#!/usr/bin/env node
/**
 * vint-draw Hairline 3D Isometric Geometry Engine & Component Library
 *
 * Faithful 1:1 port of the MIT-licensed @lucasmarkes/hairline orthographic
 * isometric engine (Cam, proj, fit, rrect, circ, hull, prism, facing, ghost).
 * Generates exact rounded-hull + front-crease SVG <g> fragments using
 * 0.9px non-scaling hairline strokes and painter's-algorithm plate occlusion.
 *
 * Usage as module:
 *   import { hairlineHub, hairlineMatrix, hairlineDeck, hairlineWindow, hairlineStack, hairlinePipeline } from "./hairline-iso.mjs";
 *
 * Usage as CLI:
 *   node scripts/hairline-iso.mjs <hub|matrix|deck|window|stack|pipeline> [--cx 200] [--cy 150] [--scale 1]
 */

const rad = (d) => (d * Math.PI) / 180;
const r2 = (n) => Math.round(n * 100) / 100;

export const poly = (pts) => "M" + pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L") + "Z";
export const seg = (a, b) => `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;
export const openPath = (pts) => (pts.length < 2 ? "" : "M" + pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L"));

/** Create orthographic isometric camera (azDeg=35..45, k=0.45..0.55, S=scale) */
export function createCamera({ azDeg = 42, k = 0.5, scale = 1, ox = 0, oy = 0 } = {}) {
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
export function rrect(u0, v0, u1, v1, r, n = 5) {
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

/** Extrude a 2D ring from z0 to z1 into silhouette hull + front top crease */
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
 * Render a 3D rounded slab (plate / keycap / chassis / card)
 * @param {object} opts - { x0, y0, x1, y1, z0, z1, r, silClass, creaseClass, topFill }
 */
export function isoSlab(P, frontFn, {
  x0, y0, x1, y1, z0, z1, r = 6,
  silClass = "hl-sil",
  creaseClass = "hl-crease",
  topFill = null,
} = {}) {
  const ring = rrect(x0, y0, x1, y1, r, 5);
  const { sil, crease, topPoly } = prism(P, frontFn, ring, ring, z0, z1);
  const parts = [`<path d="${sil}" class="${silClass}" />`];
  if (topFill) {
    parts.push(`<path d="${topPoly}" fill="${topFill}" stroke="none" />`);
  }
  if (crease) {
    parts.push(`<path d="${crease}" class="${creaseClass}" />`);
  }
  return parts.join("\n");
}

/** Render a 3D isometric cylinder (database, token bucket, puck) */
export function isoCylinder(P, frontFn, {
  cx = 0, cy = 0, R = 20, z0 = 0, z1 = 16,
  silClass = "hl-sil",
  creaseClass = "hl-crease",
  topFill = null,
} = {}) {
  const ring = circ(R, 40, cx, cy);
  const { sil, crease, topPoly } = prism(P, frontFn, ring, ring, z0, z1);
  const parts = [`<path d="${sil}" class="${silClass}" />`];
  if (topFill) {
    parts.push(`<path d="${topPoly}" fill="${topFill}" stroke="none" />`);
  }
  if (crease) {
    parts.push(`<path d="${crease}" class="${creaseClass}" />`);
  }
  return parts.join("\n");
}

// ============================================================================
// 6 Reusable Hairline 3D Composite Components (1:1 @lucasmarkes/hairline style)
// ============================================================================

/**
 * 1. hairlineHub — Center elevated chip/hub surrounded by 4 isometric satellite tiles
 * (Directly inspired by vintlin.com Skill Flow figure)
 */
export function hairlineHub({ cx = 200, cy = 140, scale = 1.15, accent = "blue" } = {}) {
  const C = createCamera({ azDeg: 42, k: 0.5, scale });
  fitCamera(C, [[-95, -95, 0], [95, 95, 26]], cx, cy);
  const P = proj(C);
  const F = facing(C);

  const out = [];
  // Subtle recessed base plate
  out.push(isoSlab(P, F, { x0: -92, y0: -92, x1: 92, y1: 92, z0: 0, z1: 4, r: 16, silClass: "hl-lo-plate", creaseClass: "hl-lo-line" }));

  // Connector traces on base plate (z=4)
  const traces = [
    [[-30, 0], [-56, 0]],
    [[30, 0], [56, 0]],
    [[0, -30], [0, -56]],
    [[0, 30], [0, 56]],
  ];
  for (const [a, b] of traces) {
    out.push(`<path d="${seg(P(a[0], a[1], 4), P(b[0], b[1], 4))}" class="hl-crease" />`);
  }

  // Painter's order (back to front: min x+y first)
  const nodes = [
    { x: 0, y: -68, s: 18, h: 10, fill: "var(--emerald-fill)", hi: false },
    { x: -68, y: 0, s: 18, h: 10, fill: "var(--amber-fill)", hi: false },
    { x: 0, y: 0, s: 28, h: 18, fill: `var(--${accent}-fill)`, hi: true },
    { x: 68, y: 0, s: 18, h: 10, fill: "var(--violet-fill)", hi: false },
    { x: 0, y: 68, s: 18, h: 10, fill: "var(--rose-fill)", hi: false },
  ];
  for (const n of nodes) {
    out.push(isoSlab(P, F, {
      x0: n.x - n.s, y0: n.y - n.s, x1: n.x + n.s, y1: n.y + n.s,
      z0: 5, z1: 5 + n.h, r: n.hi ? 8 : 5,
      silClass: n.hi ? "hl-hi-plate" : "hl-sil",
      creaseClass: n.hi ? "hl-edge-line" : "hl-crease",
      topFill: n.fill,
    }));
    if (n.hi) {
      // Inner core square outline on center hub
      const inner = rrect(-14, -14, 14, 14, 4, 4);
      out.push(`<path d="${poly(ringAt(P, inner, 5 + n.h))}" class="hl-hi-line" />`);
    }
  }
  return `<g data-hairline-component="hub">\n${out.join("\n")}\n</g>`;
}

/**
 * 2. hairlineMatrix — Isometric hardware plate with raised grid cells (Phosphor / Bit Array style)
 */
export function hairlineMatrix({ cx = 200, cy = 140, scale = 1.0, cols = 4, rows = 2, active = [1, 4, 6] } = {}) {
  const C = createCamera({ azDeg: 40, k: 0.5, scale });
  const cell = 24, gap = 6;
  const W = cols * cell + (cols - 1) * gap;
  const D = rows * cell + (rows - 1) * gap;
  const pad = 16;
  fitCamera(C, [[-W / 2 - pad, -D / 2 - pad, 0], [W / 2 + pad, D / 2 + pad, 20]], cx, cy);
  const P = proj(C);
  const F = facing(C);

  const out = [];
  // Lower shadow deck + upper plate (2-tier Phosphor chassis)
  out.push(isoSlab(P, F, {
    x0: -W / 2 - pad, y0: -D / 2 - pad, x1: W / 2 + pad, y1: D / 2 + pad,
    z0: 0, z1: 8, r: 12, silClass: "hl-lo-plate", creaseClass: "hl-lo-line",
  }));
  out.push(isoSlab(P, F, {
    x0: -W / 2 - pad + 4, y0: -D / 2 - pad + 4, x1: W / 2 + pad - 4, y1: D / 2 + pad - 4,
    z0: 10, z1: 15, r: 10, silClass: "hl-sil", creaseClass: "hl-crease",
  }));

  // Paint cells back-to-front
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const x0 = -W / 2 + c * (cell + gap);
      const y0 = -D / 2 + r * (cell + gap);
      cells.push({ idx, x0, y0, depth: x0 + y0 });
    }
  }
  cells.sort((a, b) => a.depth - b.depth);

  for (const item of cells) {
    const isOn = active.includes(item.idx);
    out.push(isoSlab(P, F, {
      x0: item.x0, y0: item.y0, x1: item.x0 + cell, y1: item.y0 + cell,
      z0: 15, z1: isOn ? 22 : 18, r: 4,
      silClass: isOn ? "hl-hi-plate" : "hl-sil",
      creaseClass: isOn ? "hl-edge-line" : "hl-lo-line",
      topFill: isOn ? "var(--blue-fill)" : null,
    }));
  }
  return `<g data-hairline-component="matrix">\n${out.join("\n")}\n</g>`;
}

/**
 * 3. hairlineStack — Isometric exploded architectural layer plates (Exploded / Stack style)
 */
export function hairlineStack({ cx = 100, cy = 100, scale = 0.85, layers = 4, topAccent = "blue" } = {}) {
  const C = createCamera({ azDeg: 42, k: 0.48, scale });
  const gapZ = 22;
  fitCamera(C, [[-44, -44, 0], [44, 44, (layers - 1) * gapZ + 8]], cx, cy);
  const P = proj(C);
  const F = facing(C);

  const out = [];
  for (let i = 0; i < layers; i++) {
    const z0 = i * gapZ;
    const isTop = i === layers - 1;
    out.push(isoSlab(P, F, {
      x0: -40, y0: -40, x1: 40, y1: 40,
      z0, z1: z0 + 6, r: 10,
      silClass: isTop ? "hl-hi-plate" : i === 0 ? "hl-lo-plate" : "hl-sil",
      creaseClass: isTop ? "hl-edge-line" : "hl-crease",
      topFill: isTop ? `var(--${topAccent}-fill)` : null,
    }));
  }
  return `<g data-hairline-component="stack">\n${out.join("\n")}\n</g>`;
}

/**
 * 4. hairlineWindow — Isometric layered UI browser/app chassis (Exploded UI style)
 */
export function hairlineWindow({ cx = 200, cy = 140, scale = 1.0, accent = "emerald" } = {}) {
  const C = createCamera({ azDeg: 38, k: 0.5, scale });
  fitCamera(C, [[-82, -56, 0], [82, 56, 28]], cx, cy);
  const P = proj(C);
  const F = facing(C);

  const out = [];
  // Base window plate
  out.push(isoSlab(P, F, {
    x0: -78, y0: -52, x1: 78, y1: 52, z0: 0, z1: 6, r: 10,
    silClass: "hl-sil", creaseClass: "hl-crease",
  }));
  // Header divider line on base plate
  out.push(`<path d="${seg(P(-76, -34, 6), P(76, -34, 6))}" class="hl-lo-line" />`);
  // 3 window dots on header
  for (let i = 0; i < 3; i++) {
    const [dx, dy] = P(-64 + i * 10, -43, 6);
    out.push(`<circle cx="${r2(dx)}" cy="${r2(dy)}" r="1.8" fill="var(--hl-edge)" />`);
  }
  // Floating sidebar panel
  out.push(isoSlab(P, F, {
    x0: -70, y0: -26, x1: -22, y1: 44, z0: 10, z1: 14, r: 6,
    silClass: "hl-sil", creaseClass: "hl-crease",
  }));
  // Floating main card with accent
  out.push(isoSlab(P, F, {
    x0: -12, y0: -26, x1: 70, y1: 10, z0: 14, z1: 19, r: 6,
    silClass: "hl-hi-plate", creaseClass: "hl-edge-line",
    topFill: `var(--${accent}-fill)`,
  }));
  // Floating bottom status bar
  out.push(isoSlab(P, F, {
    x0: -12, y0: 18, x1: 70, y1: 44, z0: 10, z1: 14, r: 6,
    silClass: "hl-sil", creaseClass: "hl-crease",
  }));
  return `<g data-hairline-component="window">\n${out.join("\n")}\n</g>`;
}

/**
 * 5. hairlineDeck — Isometric index card tray (Riffle / Zettelkasten style)
 */
export function hairlineDeck({ cx = 160, cy = 120, scale = 1.0, cards = 5, accent = "amber" } = {}) {
  const C = createCamera({ azDeg: 40, k: 0.48, scale });
  fitCamera(C, [[-56, -54, 0], [56, 54, 52]], cx, cy);
  const P = proj(C);
  const F = facing(C);

  const out = [];
  // Tray base
  out.push(isoSlab(P, F, {
    x0: -52, y0: -50, x1: 52, y1: 50, z0: 0, z1: 14, r: 10,
    silClass: "hl-sil", creaseClass: "hl-crease",
  }));
  // Standing cards inside tray (back to front)
  for (let i = 0; i < cards; i++) {
    const y = -34 + i * 16;
    const isFocus = i === cards - 2;
    out.push(isoSlab(P, F, {
      x0: -42, y0: y - 2, x1: 42, y1: y + 2,
      z0: 14, z1: isFocus ? 52 : 42, r: 2,
      silClass: isFocus ? "hl-hi-plate" : "hl-sil",
      creaseClass: "hl-crease",
      topFill: isFocus ? `var(--${accent}-fill)` : null,
    }));
  }
  return `<g data-hairline-component="deck">\n${out.join("\n")}\n</g>`;
}

/**
 * 6. hairlineDatabase — Stacked isometric database cylinders
 */
export function hairlineDatabase({ cx = 60, cy = 60, scale = 0.9, accent = "amber" } = {}) {
  const C = createCamera({ azDeg: 42, k: 0.5, scale });
  fitCamera(C, [[-24, -24, 0], [24, 24, 34]], cx, cy);
  const P = proj(C);
  const F = facing(C);

  const out = [
    isoCylinder(P, F, { R: 22, z0: 0, z1: 11, silClass: "hl-sil", creaseClass: "hl-lo-line" }),
    isoCylinder(P, F, { R: 22, z0: 11, z1: 22, silClass: "hl-sil", creaseClass: "hl-crease" }),
    isoCylinder(P, F, { R: 22, z0: 22, z1: 33, silClass: "hl-hi-plate", creaseClass: "hl-edge-line", topFill: `var(--${accent}-fill)` }),
  ];
  return `<g data-hairline-component="database">\n${out.join("\n")}\n</g>`;
}

/**
 * 7. hairlineBlock — Isometric 3D barrier / shield tile with crisp X mark (for reject / intercept)
 */
export function hairlineBlock({ cx = 60, cy = 60, scale = 0.9, accent = "rose" } = {}) {
  const C = createCamera({ azDeg: 42, k: 0.5, scale });
  fitCamera(C, [[-26, -26, 0], [26, 26, 22]], cx, cy);
  const P = proj(C);
  const F = facing(C);

  const out = [
    isoSlab(P, F, { x0: -24, y0: -24, x1: 24, y1: 24, z0: 0, z1: 8, r: 8, silClass: "hl-sil", creaseClass: "hl-lo-line" }),
    isoSlab(P, F, { x0: -20, y0: -20, x1: 20, y1: 20, z0: 10, z1: 18, r: 7, silClass: "hl-hi-plate", creaseClass: "hl-edge-line", topFill: `var(--${accent}-fill)` }),
    `<path d="${seg(P(-8, -8, 18), P(8, 8, 18))}" stroke="var(--${accent}-text)" stroke-width="1.25" stroke-linecap="round" fill="none" />`,
    `<path d="${seg(P(8, -8, 18), P(-8, 8, 18))}" stroke="var(--${accent}-text)" stroke-width="1.25" stroke-linecap="round" fill="none" />`,
  ];
  return `<g data-hairline-component="block">\n${out.join("\n")}\n</g>`;
}

// CLI entry point
if (import.meta.url === `file://${process.argv[1]}`) {
  const cmd = process.argv[2] || "hub";
  const args = process.argv.slice(3);
  const getNum = (flag, def) => {
    const i = args.indexOf(flag);
    return i >= 0 && args[i + 1] ? Number(args[i + 1]) : def;
  };
  const getStr = (flag, def) => {
    const i = args.indexOf(flag);
    return i >= 0 && args[i + 1] ? args[i + 1] : def;
  };
  const opts = {
    cx: getNum("--cx", 200),
    cy: getNum("--cy", 140),
    scale: getNum("--scale", 1),
    accent: getStr("--accent", "blue"),
  };
  const map = {
    hub: hairlineHub,
    matrix: hairlineMatrix,
    stack: hairlineStack,
    window: hairlineWindow,
    deck: hairlineDeck,
    database: hairlineDatabase,
  };
  const fn = map[cmd];
  if (!fn) {
    console.error(`Unknown component "${cmd}". Available: ${Object.keys(map).join(", ")}`);
    process.exit(1);
  }
  console.log(fn(opts));
}
