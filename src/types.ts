// ─── Core types ───────────────────────────────────────────────────────────────

export interface InvaderEntry {
  /** Unique short ID, e.g. "inv_a3f" */
  id: string;
  /** Kept for store compatibility; procedural invaders use id as seed */
  spriteId: string;
  /** Rarity tier — drives both template selection and color palette */
  rarity: SpriteDefinition["rarity"];
  /** 0-based line number in the file */
  line: number;
  /** Character offset where the decoration anchors (before that character) */
  col: number;
  /** Display size multiplier: 1=24px, 2=48px, 3=72px */
  size: 1 | 2 | 3;
  collected: boolean;
  collectedAt?: string;       // ISO 8601
  branch?: string;
  commit?: string;
  filename: string;
  linesInFileAtSpawn: number;
}

export interface FileRecord {
  /** true = spawn decision has been made (even if result was 0 invaders) */
  spawned: boolean;
  invaders: InvaderEntry[];
}

export interface InvadersStore {
  version: number;
  files: Record<string, FileRecord>;  // key = workspace-relative path
}

// ─── Sprite catalogue entry ───────────────────────────────────────────────────

export interface SpriteDefinition {
  id: string;
  label: string;             // human-readable, shown in collection
  /** Inline SVG string (no <xml> header, just <svg>…</svg>) */
  svg: string;
  /** Pixel dimensions used to compute gutter space */
  width: number;
  height: number;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
}

// ─── Config snapshot (read once per relevant operation) ───────────────────────

export interface InvaderConfig {
  enabled: boolean;
  spawnRate: number;
  linesPerInvader: number;
  maxPerFile: number;
  collectedAppearance: "same" | "badge" | "faded" | "hidden";
  disappearAfterCollection: boolean;
  excludePatterns: string[];
}
