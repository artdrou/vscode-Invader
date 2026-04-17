import { SpriteDefinition } from "../../types";
import { Rarity, pickColor } from "./ColorPalette";
import { SectionRole, pickTemplate } from "./templates";

// ── Seeded RNG ────────────────────────────────────────────────────────────────

function hashString(str: string): number {
  let h = 2166136261; // FNV-1a 32-bit offset basis
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function makeRng(seed: number): () => number {
  let s = seed;
  return () => {
    // Mulberry32
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── SVG builder ───────────────────────────────────────────────────────────────

const SECTION_ORDER: SectionRole[] = ["body", "eyes", "accent"];

function buildSvg(
  sections: Array<{ role: SectionRole; rects: Array<{ x: number; y: number; w: number; h: number }> }>,
  colorMap: Map<SectionRole, string>,
): string {
  const lines: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges">`,
  ];

  for (const role of SECTION_ORDER) {
    const section = sections.find(s => s.role === role);
    if (!section) { continue; }
    const color = colorMap.get(role) ?? "#FFFFFF";
    for (const r of section.rects) {
      lines.push(`  <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${color}"/>`);
    }
  }

  lines.push(`</svg>`);
  return lines.join("\n");
}

// ── Public API ────────────────────────────────────────────────────────────────

export interface GeneratedInvader extends SpriteDefinition {
  templateId: string;
  colors: Record<SectionRole, string>;
}

export function generateInvader(seed: string, rarity: Rarity): GeneratedInvader {
  const rng = makeRng(hashString(seed));
  const template = pickTemplate(rng, rarity);

  // One unique color per section role, drawn in order
  const roles = [...new Set(template.sections.map(s => s.role))] as SectionRole[];
  const colorMap = new Map<SectionRole, string>();
  const used = new Set<string>();

  for (const role of roles) {
    const entry = pickColor(rng, rarity, used);
    colorMap.set(role, entry.hex);
    used.add(entry.hex);
  }

  const colors = Object.fromEntries(colorMap) as Record<SectionRole, string>;
  const svg = buildSvg(template.sections, colorMap);
  const shortId = seed.length > 8 ? seed.slice(-8).toUpperCase() : seed.toUpperCase();

  return {
    id: `proc_${seed}`,
    label: `Invader #${shortId}`,
    rarity,
    width: 24,
    height: 24,
    svg,
    templateId: template.id,
    colors,
  };
}
