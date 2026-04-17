"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpriteRegistry = void 0;
// ── Built-in sprite catalogue ─────────────────────────────────────────────────
// Each SVG is 24×24px, pixel-art style, self-contained.
// Add more entries here or load from assets/ folder at runtime.
const SPRITES = [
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
        id: "legendary_01",
        label: "Invader #PA_47 — Paris",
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
const RARITY_WEIGHTS = {
    common: 60,
    uncommon: 25,
    rare: 12,
    legendary: 3,
};
class SpriteRegistry {
    constructor() {
        this.catalogue = new Map();
        SPRITES.forEach(s => this.catalogue.set(s.id, s));
    }
    get(id) {
        return this.catalogue.get(id);
    }
    all() {
        return [...this.catalogue.values()];
    }
    pickRandom() {
        const pool = [];
        for (const sprite of this.catalogue.values()) {
            const weight = RARITY_WEIGHTS[sprite.rarity];
            for (let i = 0; i < weight; i++)
                pool.push(sprite);
        }
        return pool[Math.floor(Math.random() * pool.length)];
    }
}
exports.SpriteRegistry = SpriteRegistry;
//# sourceMappingURL=SpriteRegistry.js.map