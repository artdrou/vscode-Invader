import { Rarity } from "./ColorPalette";

export interface Rect { x: number; y: number; w: number; h: number; }

// Render order: body (base) → eyes (on top) → accent (on top of eyes)
export type SectionRole = "body" | "eyes" | "accent";

export interface TemplateSection {
  role: SectionRole;
  rects: Rect[];
}

export interface InvaderTemplate {
  id: string;
  rarity: Rarity;
  sections: TemplateSection[];
}

// All templates use a 24×24 viewport with 2px as the minimum unit.
// Eyes rects must be positioned within body rects so the painter's algorithm
// makes them appear as colored dots over the body.
const TEMPLATES: InvaderTemplate[] = [

  // ── Common ─────────────────────────────────────────────────────────────────

  {
    id: "common_a",
    rarity: "common",
    sections: [
      { role: "body", rects: [
        { x:8,  y:2,  w:2, h:2 }, { x:14, y:2,  w:2, h:2 }, // antennae
        { x:6,  y:4,  w:12,h:2 },                             // head
        { x:4,  y:6,  w:16,h:6 },                             // main body
        { x:6,  y:12, w:4, h:2 }, { x:14, y:12, w:4, h:2 }, // lower body
        { x:4,  y:14, w:4, h:2 }, { x:16, y:14, w:4, h:2 }, // legs
      ]},
      { role: "eyes", rects: [
        { x:7,  y:8,  w:3, h:2 }, { x:14, y:8,  w:3, h:2 },
      ]},
    ],
  },

  {
    id: "common_b",
    rarity: "common",
    sections: [
      { role: "body", rects: [
        { x:10, y:2,  w:4, h:2 },                             // top
        { x:6,  y:4,  w:12,h:4 },                             // upper body
        { x:4,  y:8,  w:16,h:4 },                             // wide mid
        { x:6,  y:12, w:12,h:2 },                             // lower
        { x:4,  y:14, w:3, h:2 }, { x:9,  y:14, w:2, h:2 },
        { x:13, y:14, w:2, h:2 }, { x:17, y:14, w:3, h:2 }, // legs
      ]},
      { role: "eyes", rects: [
        { x:8,  y:6,  w:2, h:2 }, { x:14, y:6,  w:2, h:2 },
      ]},
    ],
  },

  // ── Uncommon ───────────────────────────────────────────────────────────────

  {
    id: "uncommon_a",
    rarity: "uncommon",
    sections: [
      { role: "body", rects: [
        { x:6,  y:2,  w:2, h:4 }, { x:16, y:2,  w:2, h:4 }, // tall antennae
        { x:4,  y:6,  w:16,h:2 },                             // shoulder bar
        { x:2,  y:8,  w:6, h:4 }, { x:16, y:8,  w:6, h:4 }, // arms
        { x:8,  y:6,  w:8, h:8 },                             // center body
        { x:6,  y:14, w:12,h:2 },                             // lower body
        { x:4,  y:16, w:4, h:2 }, { x:16, y:16, w:4, h:2 }, // legs
      ]},
      { role: "eyes", rects: [
        { x:9,  y:8,  w:3, h:2 }, { x:12, y:8,  w:3, h:2 },
      ]},
      { role: "accent", rects: [
        { x:10, y:4,  w:4, h:2 },                             // crest
      ]},
    ],
  },

  {
    id: "uncommon_b",
    rarity: "uncommon",
    sections: [
      { role: "body", rects: [
        { x:8,  y:2,  w:2, h:2 }, { x:14, y:2,  w:2, h:2 }, // antennae
        { x:6,  y:4,  w:12,h:6 },                             // head block
        { x:4,  y:10, w:16,h:4 },                             // wide mid
        { x:6,  y:14, w:2, h:2 }, { x:10, y:14, w:4, h:2 },
        { x:16, y:14, w:2, h:2 },                             // lower joints
        { x:4,  y:16, w:2, h:2 }, { x:8,  y:16, w:2, h:2 },
        { x:12, y:16, w:2, h:2 }, { x:16, y:16, w:2, h:2 },
        { x:20, y:16, w:2, h:2 },                             // fringe legs
      ]},
      { role: "eyes", rects: [
        { x:8,  y:6,  w:2, h:2 }, { x:14, y:6,  w:2, h:2 },
      ]},
      { role: "accent", rects: [
        { x:10, y:4,  w:4, h:2 },
      ]},
    ],
  },

  // ── Rare ───────────────────────────────────────────────────────────────────

  {
    id: "rare_a",
    rarity: "rare",
    sections: [
      { role: "body", rects: [
        { x:10, y:2,  w:4, h:2 },                             // top
        { x:6,  y:4,  w:4, h:2 }, { x:14, y:4,  w:4, h:2 }, // horn forks
        { x:2,  y:6,  w:6, h:6 }, { x:16, y:6,  w:6, h:6 }, // claws
        { x:8,  y:6,  w:8, h:8 },                             // body center
        { x:6,  y:14, w:4, h:2 }, { x:14, y:14, w:4, h:2 }, // legs
        { x:4,  y:16, w:3, h:2 }, { x:17, y:16, w:3, h:2 }, // feet
      ]},
      { role: "eyes", rects: [
        { x:9,  y:8,  w:2, h:2 }, { x:13, y:8,  w:2, h:2 },
      ]},
      { role: "accent", rects: [
        { x:10, y:4,  w:4, h:2 },                             // head gem
        { x:10, y:12, w:4, h:2 },                             // belly mark
      ]},
    ],
  },

  {
    id: "rare_b",
    rarity: "rare",
    sections: [
      { role: "body", rects: [
        { x:8,  y:2,  w:2, h:4 }, { x:14, y:2,  w:2, h:4 }, // antennae
        { x:6,  y:6,  w:12,h:2 },                             // head
        { x:4,  y:8,  w:16,h:2 },                             // shoulders
        { x:8,  y:8,  w:8, h:8 },                             // core
        { x:4,  y:10, w:4, h:4 }, { x:16, y:10, w:4, h:4 }, // side arms
        { x:6,  y:16, w:4, h:2 }, { x:14, y:16, w:4, h:2 }, // legs
      ]},
      { role: "eyes", rects: [
        { x:9,  y:10, w:2, h:2 }, { x:13, y:10, w:2, h:2 },
      ]},
      { role: "accent", rects: [
        { x:10, y:6,  w:4, h:2 },                             // head detail
        { x:10, y:14, w:4, h:2 },                             // lower detail
      ]},
    ],
  },

  // ── Epic ───────────────────────────────────────────────────────────────────

  {
    id: "epic_a",
    rarity: "epic",
    sections: [
      { role: "body", rects: [
        { x:4,  y:2,  w:2, h:4 }, { x:18, y:2,  w:2, h:4 }, // outer antennae
        { x:10, y:2,  w:4, h:4 },                             // center antenna
        { x:2,  y:6,  w:6, h:2 }, { x:16, y:6,  w:6, h:2 }, // shoulder plates
        { x:2,  y:8,  w:4, h:6 }, { x:18, y:8,  w:4, h:6 }, // side fins
        { x:8,  y:6,  w:8, h:10 },                            // core body
        { x:4,  y:10, w:4, h:4 }, { x:16, y:10, w:4, h:4 }, // mid-arms
        { x:6,  y:16, w:4, h:2 }, { x:14, y:16, w:4, h:2 }, // legs
        { x:4,  y:18, w:3, h:2 }, { x:17, y:18, w:3, h:2 }, // feet
      ]},
      { role: "eyes", rects: [
        { x:9,  y:8,  w:3, h:2 }, { x:12, y:8,  w:3, h:2 },
      ]},
      { role: "accent", rects: [
        { x:10, y:4,  w:4, h:2 },                             // crest gem
        { x:8,  y:12, w:2, h:2 }, { x:14, y:12, w:2, h:2 }, // body lights
        { x:10, y:14, w:4, h:2 },                             // belly stripe
      ]},
    ],
  },

  {
    id: "epic_b",
    rarity: "epic",
    sections: [
      { role: "body", rects: [
        { x:6,  y:2,  w:2, h:2 }, { x:16, y:2,  w:2, h:2 }, // side antennae
        { x:10, y:2,  w:4, h:2 },                             // center top
        { x:6,  y:4,  w:12,h:2 },                             // head bar
        { x:2,  y:6,  w:8, h:4 }, { x:14, y:6,  w:8, h:4 }, // wings
        { x:8,  y:4,  w:8, h:10 },                            // body column
        { x:4,  y:10, w:16,h:2 },                             // mid band
        { x:6,  y:12, w:12,h:4 },                             // lower body
        { x:4,  y:16, w:3, h:2 }, { x:9,  y:16, w:6, h:2 },
        { x:17, y:16, w:3, h:2 },                             // legs
      ]},
      { role: "eyes", rects: [
        { x:9,  y:6,  w:2, h:2 }, { x:13, y:6,  w:2, h:2 },
      ]},
      { role: "accent", rects: [
        { x:10, y:8,  w:4, h:2 },                             // chest plate
        { x:8,  y:12, w:2, h:2 }, { x:14, y:12, w:2, h:2 }, // side lights
      ]},
    ],
  },

  // ── Legendary ──────────────────────────────────────────────────────────────

  {
    id: "legendary_a",
    rarity: "legendary",
    sections: [
      { role: "body", rects: [
        { x:4,  y:2,  w:2, h:2 }, { x:18, y:2,  w:2, h:2 }, // outer antennae
        { x:8,  y:2,  w:2, h:4 }, { x:14, y:2,  w:2, h:4 }, // inner antennae
        { x:6,  y:4,  w:4, h:2 }, { x:14, y:4,  w:4, h:2 }, // antenna bases
        { x:2,  y:6,  w:4, h:2 }, { x:18, y:6,  w:4, h:2 }, // side ears
        { x:6,  y:8,  w:12,h:2 },                             // neck
        { x:2,  y:10, w:20,h:8 },                             // massive torso
        { x:4,  y:18, w:4, h:2 }, { x:16, y:18, w:4, h:2 }, // legs
        { x:2,  y:20, w:4, h:2 }, { x:18, y:20, w:4, h:2 }, // feet
      ]},
      { role: "eyes", rects: [
        { x:6,  y:12, w:4, h:2 }, { x:14, y:12, w:4, h:2 },
      ]},
      { role: "accent", rects: [
        { x:10, y:4,  w:4, h:2 },                             // crown gem
        { x:10, y:10, w:4, h:2 },                             // chest emblem
        { x:8,  y:14, w:2, h:2 }, { x:14, y:14, w:2, h:2 }, // torso lights
        { x:10, y:16, w:4, h:2 },                             // belly gem
      ]},
    ],
  },

  {
    id: "legendary_b",
    rarity: "legendary",
    sections: [
      { role: "body", rects: [
        { x:2,  y:2,  w:4, h:4 }, { x:18, y:2,  w:4, h:4 }, // outer horns
        { x:10, y:2,  w:4, h:2 },                             // center tip
        { x:4,  y:6,  w:16,h:2 },                             // crown bar
        { x:2,  y:8,  w:6, h:8 }, { x:16, y:8,  w:6, h:8 }, // wings
        { x:8,  y:6,  w:8, h:12 },                            // core pillar
        { x:6,  y:18, w:12,h:2 },                             // lower
        { x:4,  y:20, w:4, h:2 }, { x:16, y:20, w:4, h:2 }, // legs
      ]},
      { role: "eyes", rects: [
        { x:9,  y:8,  w:2, h:2 }, { x:13, y:8,  w:2, h:2 },
      ]},
      { role: "accent", rects: [
        { x:8,  y:4,  w:2, h:2 }, { x:14, y:4,  w:2, h:2 }, // horn tips
        { x:10, y:10, w:4, h:2 },                             // chest mark
        { x:8,  y:12, w:2, h:2 }, { x:14, y:12, w:2, h:2 },
        { x:8,  y:14, w:2, h:2 }, { x:14, y:14, w:2, h:2 }, // wing detail
        { x:10, y:16, w:4, h:2 },                             // belly gem
      ]},
    ],
  },
];

export function pickTemplate(rng: () => number, rarity: Rarity): InvaderTemplate {
  const pool = TEMPLATES.filter(t => t.rarity === rarity);
  return pool[Math.floor(rng() * pool.length)];
}

export { TEMPLATES };
