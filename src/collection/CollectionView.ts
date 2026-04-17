import * as vscode from "vscode";
import { StoreManager } from "../core/StoreManager";
import { SpriteRegistry } from "../sprites/SpriteRegistry";
import { InvaderEntry } from "../types";
import { generateInvader } from "../sprites/procedural/ProceduralGenerator";

export class CollectionView {
  private panel: vscode.WebviewPanel | null = null;

  constructor(
    private store: StoreManager,
    private sprites: SpriteRegistry,
    private context: vscode.ExtensionContext
  ) {}

  open(): void {
    if (this.panel) {
      this.panel.reveal();
      return;
    }

    this.panel = vscode.window.createWebviewPanel(
      "invaderCollection",
      "🛸 Invader Collection",
      vscode.ViewColumn.Beside,
      { enableScripts: true }
    );

    this.panel.onDidDispose(() => { this.panel = null; });
    this.refresh();
  }

  refresh(): void {
    if (!this.panel) return;
    const collected = this.store.allCollected();
    this.panel.webview.html = this.buildHtml(collected);
  }

  // ── HTML ──────────────────────────────────────────────────────────────────────

  private buildHtml(entries: InvaderEntry[]): string {
    const cards = entries.length === 0
      ? `<p class="empty">No invaders collected yet.<br>They're out there, hiding in your code.</p>`
      : entries.map(e => this.buildCard(e)).join("");

    return /* html */`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: var(--vscode-font-family);
    background: var(--vscode-editor-background);
    color: var(--vscode-editor-foreground);
    padding: 24px;
  }
  h1 { font-size: 18px; font-weight: 500; margin-bottom: 4px; }
  .subtitle { font-size: 12px; opacity: 0.5; margin-bottom: 24px; }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 12px;
  }
  .card {
    background: var(--vscode-editorWidget-background);
    border: 1px solid var(--vscode-editorWidget-border, #444);
    border-radius: 8px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .card .sprite {
    display: flex;
    justify-content: center;
    padding: 8px 0;
    image-rendering: pixelated;
  }
  .card .sprite svg { width: 48px; height: 48px; }
  .card .label { font-size: 11px; font-weight: 500; }
  .card .meta { font-size: 10px; opacity: 0.55; line-height: 1.5; }
  .rarity {
    font-size: 9px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 2px 5px;
    border-radius: 3px;
    align-self: flex-start;
  }
  .rarity.common    { background:#1a3a1a; color:#4CAF50; }
  .rarity.uncommon  { background:#1a2a3a; color:#64B5F6; }
  .rarity.rare      { background:#2a1a3a; color:#CE93D8; }
  .rarity.epic      { background:#2a0a2a; color:#FF00FF; }
  .rarity.legendary { background:#3a2a00; color:#FFD700; }
  .empty { opacity: 0.5; font-size: 13px; line-height: 1.8; padding: 32px 0; }
</style>
</head>
<body>
<h1>🛸 Invader Collection</h1>
<p class="subtitle">${entries.length} collected — every one is unique</p>
<div class="grid">${cards}</div>
</body>
</html>`;
  }

  private buildCard(entry: InvaderEntry): string {
    const rarity = entry.rarity ?? "common";
    const sprite = generateInvader(entry.id, rarity);

    const date = entry.collectedAt
      ? new Date(entry.collectedAt).toLocaleString()
      : "—";

    const meta = [
      `📁 ${entry.filename}`,
      `📅 ${date}`,
      entry.branch ? `🌿 ${entry.branch}` : null,
      entry.commit ? `🔖 ${entry.commit}` : null,
      `📏 ${entry.linesInFileAtSpawn} lines at spawn`,
    ].filter(Boolean).join("<br>");

    return `<div class="card">
  <span class="rarity ${rarity}">${rarity}</span>
  <div class="sprite">${sprite.svg}</div>
  <div class="label">${sprite.label}</div>
  <div class="meta">${meta}</div>
</div>`;
  }
}
