import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";
import { InvadersStore, FileRecord } from "../types";

const STORE_FILENAME = ".invaders.json";
const CURRENT_VERSION = 1;

export class StoreManager {
  private storePath: string;
  private cache: InvadersStore | null = null;

  constructor(private workspaceRoot: string) {
    this.storePath = path.join(workspaceRoot, STORE_FILENAME);
  }

  // ── Read ────────────────────────────────────────────────────────────────────

  load(): InvadersStore {
    if (this.cache) return this.cache;

    if (fs.existsSync(this.storePath)) {
      try {
        const raw = fs.readFileSync(this.storePath, "utf8");
        this.cache = JSON.parse(raw) as InvadersStore;
        return this.cache;
      } catch {
        // Corrupted file — start fresh
      }
    }

    this.cache = { version: CURRENT_VERSION, files: {} };
    return this.cache;
  }

  getFileRecord(relativePath: string): FileRecord | undefined {
    return this.load().files[relativePath];
  }

  // ── Write ───────────────────────────────────────────────────────────────────

  setFileRecord(relativePath: string, record: FileRecord): void {
    const store = this.load();
    store.files[relativePath] = record;
    this.persist(store);
  }

  markCollected(relativePath: string, invaderId: string, meta: {
    branch?: string;
    commit?: string;
  }): boolean {
    const store = this.load();
    const file = store.files[relativePath];
    if (!file) return false;

    const invader = file.invaders.find(i => i.id === invaderId);
    if (!invader || invader.collected) return false;

    invader.collected = true;
    invader.collectedAt = new Date().toISOString();
    invader.branch = meta.branch;
    invader.commit = meta.commit;

    this.persist(store);
    return true;
  }

  resetFile(relativePath: string): void {
    const store = this.load();
    delete store.files[relativePath];
    this.persist(store);
  }

  allCollected() {
    const store = this.load();
    return Object.values(store.files)
      .flatMap(f => f.invaders)
      .filter(i => i.collected);
  }

  // ── Internal ─────────────────────────────────────────────────────────────────

  private persist(store: InvadersStore): void {
    this.cache = store;
    fs.writeFileSync(this.storePath, JSON.stringify(store, null, 2), "utf8");
  }

  /** Suggest adding .invaders.json to .gitignore (or not — user's choice) */
  suggestGitignore(): void {
    const gitignorePath = path.join(this.workspaceRoot, ".gitignore");
    if (!fs.existsSync(gitignorePath)) return;
    const content = fs.readFileSync(gitignorePath, "utf8");
    if (content.includes(STORE_FILENAME)) return;

    vscode.window
      .showInformationMessage(
        "Invader Hunter: Add .invaders.json to .gitignore?",
        "Yes", "No, commit it"
      )
      .then(choice => {
        if (choice === "Yes") {
          fs.appendFileSync(gitignorePath, `\n# Invader Hunter\n${STORE_FILENAME}\n`);
        }
      });
  }
}
