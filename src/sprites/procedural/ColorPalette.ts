import { SpriteDefinition } from "../../types";

export type Rarity = SpriteDefinition["rarity"];

export interface ColorEntry {
  hex: string;
  name: string;
  tier: 0 | 1 | 2 | 3 | 4; // 0=common … 4=legendary
}

// Future: replace pickColor with a texture-sampler that picks a random pixel
// from a gradient image where color distribution encodes rarity weights visually.
export const COLORS: ColorEntry[] = [
  // Tier 0 — Common
  { hex: "#00FF41", name: "matrix-green",   tier: 0 },
  { hex: "#FF6B35", name: "orange",         tier: 0 },
  { hex: "#CCCCCC", name: "silver",         tier: 0 },
  { hex: "#FFFF66", name: "yellow",         tier: 0 },
  // Tier 1 — Uncommon
  { hex: "#A8FF3E", name: "yellow-green",   tier: 1 },
  { hex: "#FFB347", name: "peach",          tier: 1 },
  { hex: "#87CEEB", name: "sky-blue",       tier: 1 },
  { hex: "#DDA0DD", name: "plum",           tier: 1 },
  // Tier 2 — Rare
  { hex: "#00FFFF", name: "cyan",           tier: 2 },
  { hex: "#FF69B4", name: "hot-pink",       tier: 2 },
  { hex: "#9370DB", name: "purple",         tier: 2 },
  { hex: "#20B2AA", name: "teal",           tier: 2 },
  // Tier 3 — Epic
  { hex: "#FF00FF", name: "magenta",        tier: 3 },
  { hex: "#00CED1", name: "dark-turquoise", tier: 3 },
  { hex: "#FF1493", name: "deep-pink",      tier: 3 },
  { hex: "#7B68EE", name: "slate-blue",     tier: 3 },
  // Tier 4 — Legendary
  { hex: "#FFD700", name: "gold",           tier: 4 },
  { hex: "#FF4500", name: "orange-red",     tier: 4 },
  { hex: "#E8E8FF", name: "ice",            tier: 4 },
  { hex: "#FF6EC7", name: "neon-pink",      tier: 4 },
];

// Probability weights for each color tier [t0, t1, t2, t3, t4] per rarity.
// Higher rarity → higher chance of pulling from higher tiers.
const TIER_WEIGHTS: Record<Rarity, [number, number, number, number, number]> = {
  common:    [70, 25,  5,  0,  0],
  uncommon:  [30, 50, 18,  2,  0],
  rare:      [ 5, 20, 55, 18,  2],
  epic:      [ 0,  5, 25, 55, 15],
  legendary: [ 0,  0,  5, 25, 70],
};

export function pickColor(
  rng: () => number,
  rarity: Rarity,
  exclude: Set<string> = new Set(),
): ColorEntry {
  const weights = TIER_WEIGHTS[rarity];
  const total = weights.reduce((a, b) => a + b, 0);

  let roll = rng() * total;
  let tier = weights.length - 1;
  for (let t = 0; t < weights.length; t++) {
    roll -= weights[t];
    if (roll <= 0) { tier = t; break; }
  }

  const pool = COLORS.filter(c => c.tier === tier && !exclude.has(c.hex));
  if (pool.length === 0) {
    const fallback = COLORS.filter(c => !exclude.has(c.hex));
    return fallback[Math.floor(rng() * fallback.length)] ?? COLORS[0];
  }
  return pool[Math.floor(rng() * pool.length)];
}
