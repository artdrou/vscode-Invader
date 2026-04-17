import * as vscode from "vscode";
import * as path from "path";
import { minimatch } from "minimatch";
import { InvaderConfig, InvaderEntry, FileRecord } from "../types";
import { SpriteRegistry } from "../sprites/SpriteRegistry";
import { StoreManager } from "./StoreManager";
import { GitHelper } from "../utils/GitHelper";
import { generateId } from "../utils/generateId";

export class SpawnEngine {
  constructor(
    private store: StoreManager,
    private sprites: SpriteRegistry,
    private git: GitHelper,
    private workspaceRoot: string
  ) {}

  /**
   * Called when a document is opened.
   * Returns the FileRecord (existing or freshly spawned), or null if skipped.
   */
  async processDocument(
    document: vscode.TextDocument,
    config: InvaderConfig
  ): Promise<FileRecord | null> {
    if (!config.enabled) return null;
    if (document.uri.scheme !== "file") return null;
    if (!document.uri.fsPath.startsWith(this.workspaceRoot)) return null;

    const relativePath = path.relative(this.workspaceRoot, document.uri.fsPath);

    // Check exclude patterns
    if (this.isExcluded(relativePath, config.excludePatterns)) return null;

    // Already processed?
    const existing = this.store.getFileRecord(relativePath);
    if (existing) return existing;

    // First open — make the spawn decision
    const record = this.spawnForFile(document, relativePath, config);
    this.store.setFileRecord(relativePath, record);
    return record;
  }

  // ── Private ──────────────────────────────────────────────────────────────────

  private spawnForFile(
    document: vscode.TextDocument,
    relativePath: string,
    config: InvaderConfig
  ): FileRecord {
    const totalLines = document.lineCount;

    // RNG: does this file get any invaders at all?
    if (Math.random() > config.spawnRate) {
      return { spawned: true, invaders: [] };
    }

    // How many?
    const maxByLength = Math.floor(totalLines / config.linesPerInvader);
    const count = Math.min(Math.max(1, maxByLength), config.maxPerFile);

    // Find safe lines (not too short, spread across the file)
    const candidates = this.findCandidateLines(document, count);

    const invaders: InvaderEntry[] = candidates.map(({ line, col }) => {
      const id = generateId();
      const rarity = this.sprites.pickRarity();
      return {
        id,
        spriteId: id,
        rarity,
        line,
        col,
        size: pickSize(),
        collected: false,
        filename: path.basename(relativePath),
        linesInFileAtSpawn: totalLines,
      };
    });

    return { spawned: true, invaders };
  }

  private findCandidateLines(
    document: vscode.TextDocument,
    count: number
  ): Array<{ line: number; col: number }> {
    const total = document.lineCount;
    const results: Array<{ line: number; col: number }> = [];

    // Divide the file into equal zones, pick one line per zone
    for (let zone = 0; zone < count; zone++) {
      const zoneStart = Math.floor((zone / count) * total);
      const zoneEnd = Math.floor(((zone + 1) / count) * total) - 1;

      // Collect lines in zone with enough content (> 5 chars) but not too long
      const eligible: number[] = [];
      for (let l = zoneStart; l <= zoneEnd; l++) {
        const text = document.lineAt(l).text;
        if (text.trim().length > 5 && text.length < 120) {
          eligible.push(l);
        }
      }

      if (eligible.length === 0) continue;

      const picked = eligible[Math.floor(Math.random() * eligible.length)];
      const lineText = document.lineAt(picked).text;
      const col = Math.floor(Math.random() * (lineText.length + 1));
      results.push({ line: picked, col });
    }

    return results;
  }

  private isExcluded(relativePath: string, patterns: string[]): boolean {
    return patterns.some(pattern => minimatch(relativePath, pattern, { dot: true }));
  }
}

// Weighted size roll: 1× most common, 3× rare
function pickSize(): 1 | 2 | 3 {
  const r = Math.random();
  if (r < 0.60) return 1;
  if (r < 0.90) return 2;
  return 3;
}
