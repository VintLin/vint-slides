// @generated from vint-design-core/rules/hairline-craft-rules.mjs — DO NOT EDIT DIRECTLY.
// Edit upstream in 010_vint-design-core and run: node ../010_vint-design-core/scripts/sync.mjs --sync
/**
 * Vint Design Hairline Hard Craft Gates (zero-dependency pure-function rules).
 *
 * Shared static SVG/HTML craft checks used by vint-draw (verify-svg.mjs)
 * and vint-slides (verify-slides.mjs):
 *   1. Forbid fill="none" on filled plate classes (.hl-sil / .hl-*-plate),
 *      which CSS fill overrides and breaks hollow 3D perspective.
 *   2. Forbid open (non-Z) <path> elements using filled .hl-sil / .hl-*-plate.
 */

const PLATE_CLASS_RE = /\bhl-(?:sil|hi-plate|lo-plate|plate)\b/i;

/**
 * Run shared Hairline craft checks on SVG or HTML source text.
 * @param {string} src - Raw SVG or HTML document string
 * @param {{ checkScriptAttrSyntax?: boolean }} [opts]
 * @returns {Array<{ level: "error", code: string, msg: string }>}
 */
export function checkHairlineSvgMarkup(src, { checkScriptAttrSyntax = false } = {}) {
  const issues = [];
  const bodyNoStyle = src.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");

  // Gate 1: CSS .hl-sil/.hl-*-plate overrides fill="none"
  const hasXmlFillNoneConflict =
    /class="[^"]*\bhl-(?:sil|hi-plate|lo-plate|plate)\b[^"]*"[^>]*\bfill="none"|\bfill="none"[^>]*class="[^"]*\bhl-(?:sil|hi-plate|lo-plate|plate)\b/i.test(
      bodyNoStyle
    );
  const hasScriptFillNoneConflict =
    checkScriptAttrSyntax &&
    /class\s*[:=]\s*["'][^"']*\bhl-(?:sil|hi-plate|lo-plate|plate)\b[^"']*["'][^}>]*\bfill\s*[:=]\s*["']none["']|\bfill\s*[:=]\s*["']none["'][^}>]*class\s*[:=]\s*["'][^"']*\bhl-(?:sil|hi-plate|lo-plate|plate)\b/i.test(
      bodyNoStyle
    );

  if (hasXmlFillNoneConflict || hasScriptFillNoneConflict) {
    issues.push({
      level: "error",
      code: "HL_FILL_NONE_OVERRIDE",
      msg: 'CSS .hl-sil/.hl-*-plate overrides fill="none"; use stroke-only .hl-edge-line/.hl-hi-line/.hl-lo-line/.hl-crease instead',
    });
  }

  // Gate 2: Filled .hl-sil/.hl-*-plate used on open (non-Z) <path> elements
  const pathTags = bodyNoStyle.match(/<path\b[^>]*>/gi) || [];
  let openPlateCount = 0;
  for (const tag of pathTags) {
    const clsMatch = tag.match(/\bclass="([^"]+)"/i);
    if (!clsMatch || !PLATE_CLASS_RE.test(clsMatch[1])) continue;
    const dMatch = tag.match(/\bd="([^"]+)"/i);
    if (!dMatch) continue;
    if (!/[Zz]\s*$/.test(dMatch[1].trim())) {
      openPlateCount++;
    }
  }
  if (openPlateCount > 0) {
    issues.push({
      level: "error",
      code: "HL_OPEN_PLATE_PATH",
      msg: `Filled .hl-sil/.hl-*-plate used on ${openPlateCount} open (non-Z) <path>(s); use stroke-only .hl-*-line class`,
    });
  }

  return issues;
}
