import { SpriteDefinition } from "../types";

// ── Built-in sprite catalogue ─────────────────────────────────────────────────
// Each SVG is 24×24px, pixel-art style, self-contained.
// Add more entries here or load from assets/ folder at runtime.

const SPRITES: SpriteDefinition[] = [
  {
    id: "classic_01",
    label: "Classic — type A",
    rarity: "common",
    width: 24,
    height: 24,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges">
      <rect x="8" y="2" width="2" height="2" fill="#00FF41"/>
      <rect x="14" y="2" width="2" height="2" fill="#00FF41"/>
      <rect x="6" y="4" width="12" height="2" fill="#00FF41"/>
      <rect x="4" y="6" width="16" height="2" fill="#00FF41"/>
      <rect x="2" y="8" width="4" height="2" fill="#00FF41"/>
      <rect x="8" y="8" width="8" height="2" fill="#00FF41"/>
      <rect x="18" y="8" width="4" height="2" fill="#00FF41"/>
      <rect x="2" y="10" width="20" height="4" fill="#00FF41"/>
      <rect x="6" y="14" width="4" height="2" fill="#00FF41"/>
      <rect x="14" y="14" width="4" height="2" fill="#00FF41"/>
      <rect x="4" y="16" width="4" height="2" fill="#00FF41"/>
      <rect x="16" y="16" width="4" height="2" fill="#00FF41"/>
    </svg>`,
  },
  {
    id: "classic_02",
    label: "Classic — type B",
    rarity: "common",
    width: 24,
    height: 24,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges">
      <rect x="10" y="2" width="4" height="2" fill="#FF6B35"/>
      <rect x="6" y="4" width="12" height="2" fill="#FF6B35"/>
      <rect x="4" y="6" width="2" height="2" fill="#FF6B35"/>
      <rect x="8" y="6" width="8" height="2" fill="#FF6B35"/>
      <rect x="18" y="6" width="2" height="2" fill="#FF6B35"/>
      <rect x="2" y="8" width="20" height="6" fill="#FF6B35"/>
      <rect x="4" y="14" width="16" height="2" fill="#FF6B35"/>
      <rect x="2" y="16" width="4" height="2" fill="#FF6B35"/>
      <rect x="18" y="16" width="4" height="2" fill="#FF6B35"/>
    </svg>`,
  },
  {
    id: "uncommon_01",
    label: "Drifter — type U",
    rarity: "uncommon",
    width: 24,
    height: 24,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges">
      <rect x="6" y="2" width="4" height="2" fill="#A8FF3E"/>
      <rect x="14" y="2" width="4" height="2" fill="#A8FF3E"/>
      <rect x="4" y="4" width="16" height="2" fill="#A8FF3E"/>
      <rect x="2" y="6" width="2" height="4" fill="#A8FF3E"/>
      <rect x="6" y="6" width="12" height="4" fill="#A8FF3E"/>
      <rect x="20" y="6" width="2" height="4" fill="#A8FF3E"/>
      <rect x="4" y="10" width="16" height="2" fill="#A8FF3E"/>
      <rect x="2" y="12" width="20" height="2" fill="#A8FF3E"/>
      <rect x="6" y="14" width="3" height="4" fill="#A8FF3E"/>
      <rect x="15" y="14" width="3" height="4" fill="#A8FF3E"/>
    </svg>`,
  },
  {
    id: "rare_01",
    label: "Mosaic rare — cyan",
    rarity: "rare",
    width: 24,
    height: 24,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges">
      <rect x="10" y="2" width="4" height="2" fill="#00FFFF"/>
      <rect x="4" y="4" width="16" height="2" fill="#00FFFF"/>
      <rect x="2" y="6" width="4" height="2" fill="#00FFFF"/>
      <rect x="8" y="6" width="8" height="2" fill="#00FFFF"/>
      <rect x="18" y="6" width="4" height="2" fill="#00FFFF"/>
      <rect x="2" y="8" width="20" height="6" fill="#00FFFF"/>
      <rect x="2" y="14" width="6" height="2" fill="#00FFFF"/>
      <rect x="16" y="14" width="6" height="2" fill="#00FFFF"/>
      <rect x="2" y="16" width="3" height="2" fill="#00FFFF"/>
      <rect x="19" y="16" width="3" height="2" fill="#00FFFF"/>
    </svg>`,
  },
  {
    id: "epic_01",
    label: "Glitch — type E",
    rarity: "epic",
    width: 24,
    height: 24,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges">
      <rect x="10" y="2" width="4" height="2" fill="#FF00FF"/>
      <rect x="6" y="4" width="4" height="2" fill="#FF00FF"/>
      <rect x="14" y="4" width="4" height="2" fill="#FF00FF"/>
      <rect x="4" y="6" width="16" height="2" fill="#FF00FF"/>
      <rect x="2" y="8" width="4" height="2" fill="#FF00FF"/>
      <rect x="8" y="8" width="8" height="2" fill="#FF00FF"/>
      <rect x="18" y="8" width="4" height="2" fill="#FF00FF"/>
      <rect x="2" y="10" width="20" height="4" fill="#FF00FF"/>
      <rect x="4" y="14" width="4" height="2" fill="#FF00FF"/>
      <rect x="10" y="14" width="4" height="2" fill="#FF00FF"/>
      <rect x="16" y="14" width="4" height="2" fill="#FF00FF"/>
      <rect x="2" y="16" width="3" height="2" fill="#FF00FF"/>
      <rect x="8" y="16" width="3" height="2" fill="#FF00FF"/>
      <rect x="19" y="16" width="3" height="2" fill="#FF00FF"/>
    </svg>`,
  },
  {
    id: "legendary_01",
    label: "Zar-Veth the Unblinking",
    rarity: "legendary",
    width: 24,
    height: 24,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges">
      <rect x="8" y="2" width="8" height="2" fill="#FFD700"/>
      <rect x="6" y="4" width="12" height="2" fill="#FFD700"/>
      <rect x="4" y="6" width="4" height="2" fill="#FFD700"/>
      <rect x="10" y="6" width="4" height="2" fill="#FFD700"/>
      <rect x="16" y="6" width="4" height="2" fill="#FFD700"/>
      <rect x="4" y="8" width="16" height="4" fill="#FFD700"/>
      <rect x="2" y="12" width="20" height="2" fill="#FFD700"/>
      <rect x="4" y="14" width="6" height="2" fill="#FFD700"/>
      <rect x="14" y="14" width="6" height="2" fill="#FFD700"/>
      <rect x="6" y="16" width="3" height="2" fill="#FFD700"/>
      <rect x="15" y="16" width="3" height="2" fill="#FFD700"/>
    </svg>`,
  },
];

const RARITY_WEIGHTS: Record<SpriteDefinition["rarity"], number> = {
  common: 60,
  uncommon: 25,
  rare: 10,
  epic: 4,
  legendary: 1,
};

export class SpriteRegistry {
  private catalogue = new Map<string, SpriteDefinition>();

  constructor() {
    SPRITES.forEach(s => this.catalogue.set(s.id, s));
  }

  get(id: string): SpriteDefinition | undefined {
    return this.catalogue.get(id);
  }

  all(): SpriteDefinition[] {
    return [...this.catalogue.values()];
  }

  pickRandom(): SpriteDefinition {
    const pool: SpriteDefinition[] = [];
    for (const sprite of this.catalogue.values()) {
      const weight = RARITY_WEIGHTS[sprite.rarity];
      for (let i = 0; i < weight; i++) pool.push(sprite);
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  pickRarity(): SpriteDefinition["rarity"] {
    const entries = Object.entries(RARITY_WEIGHTS) as [SpriteDefinition["rarity"], number][];
    const total = entries.reduce((s, [, w]) => s + w, 0);
    let roll = Math.random() * total;
    for (const [rarity, weight] of entries) {
      roll -= weight;
      if (roll <= 0) return rarity;
    }
    return "common";
  }
}
