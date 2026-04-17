import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";
import { InvaderEntry, InvaderConfig, SpriteDefinition } from "../types";
import { SpriteRegistry } from "../sprites/SpriteRegistry";
import { generateInvader } from "../sprites/procedural/ProceduralGenerator";

interface ActiveDecoration {
  decorationType: vscode.TextEditorDecorationType;
  invaderId: string;
}

export class InvaderRenderer {
  private decorations = new Map<string, ActiveDecoration[]>();
  /** Cache: svg content key → file URI on disk */
  private spriteFileCache = new Map<string, vscode.Uri>();
  private storageDir: string;

  constructor(
    private sprites: SpriteRegistry,
    private storageUri: vscode.Uri
  ) {
    this.storageDir = path.join(storageUri.fsPath, "sprites");
    try { fs.mkdirSync(this.storageDir, { recursive: true }); } catch {}
  }

  renderForEditor(
    editor: vscode.TextEditor,
    invaders: InvaderEntry[],
    config: InvaderConfig
  ): void {
    const key = editorKey(editor);
    this.clearEditor(editor);

    const active: ActiveDecoration[] = [];

    for (const invader of invaders) {
      const sprite: SpriteDefinition = invader.rarity
        ? generateInvader(invader.id, invader.rarity)
        : (this.sprites.get(invader.spriteId) ?? generateInvader(invader.id, "common"));
      if (!sprite) continue;

      const shouldHide =
        invader.collected &&
        (config.disappearAfterCollection || config.collectedAppearance === "hidden");
      if (shouldHide) continue;

      const decType = this.buildDecorationType(invader, sprite, config);
      if (!decType) continue;

      const range = new vscode.Range(invader.line, invader.col, invader.line, invader.col);
      editor.setDecorations(decType, [{ range }]);
      active.push({ decorationType: decType, invaderId: invader.id });
    }

    this.decorations.set(key, active);
  }

  clearEditor(editor: vscode.TextEditor): void {
    const key = editorKey(editor);
    const existing = this.decorations.get(key) ?? [];
    existing.forEach(d => d.decorationType.dispose());
    this.decorations.delete(key);
  }

  clearAll(): void {
    this.decorations.forEach(list =>
      list.forEach(d => d.decorationType.dispose())
    );
    this.decorations.clear();
  }

  private buildDecorationType(
    invader: InvaderEntry,
    sprite: SpriteDefinition,
    config: InvaderConfig
  ): vscode.TextEditorDecorationType | null {
    let svgContent = sprite.svg;

    if (invader.collected) {
      switch (config.collectedAppearance) {
        case "faded":
          svgContent = wrapWithOpacity(sprite.svg, 0.35);
          break;
        case "badge":
          svgContent = injectBadge(sprite.svg, sprite.width, sprite.height);
          break;
      }
    }

    const scale = invader.size ?? 1;
    const px = sprite.width * scale;

    // Rewrite SVG intrinsic dimensions — VSCode renders contentIconPath at the
    // file's own width/height, the decoration width/height props don't override.
    if (scale > 1) {
      svgContent = svgContent
        .replace(`width="${sprite.width}"`, `width="${px}"`)
        .replace(`height="${sprite.height}"`, `height="${px}"`);
    }

    const fileUri = this.getOrWriteSpriteFile(
      `${invader.id}_${invader.collected ? config.collectedAppearance : "normal"}_${scale}x`,
      svgContent
    );
    if (!fileUri) return null;

    return vscode.window.createTextEditorDecorationType({
      before: {
        contentIconPath: fileUri,
        margin: `0 -${px}px 0 0`,
        width: `${px}px`,
        height: `${px}px`,
      },
      rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed,
    });
  }

  private getOrWriteSpriteFile(cacheKey: string, svgContent: string): vscode.Uri | null {
    if (this.spriteFileCache.has(cacheKey)) {
      return this.spriteFileCache.get(cacheKey)!;
    }
    try {
      const filePath = path.join(this.storageDir, `${cacheKey}.svg`);
      fs.writeFileSync(filePath, svgContent, "utf8");
      const uri = vscode.Uri.file(filePath);
      this.spriteFileCache.set(cacheKey, uri);
      return uri;
    } catch {
      return null;
    }
  }
}

function editorKey(editor: vscode.TextEditor): string {
  return editor.document.uri.toString();
}

function wrapWithOpacity(svg: string, opacity: number): string {
  return svg.replace("<svg", `<svg opacity="${opacity}"`);
}

function injectBadge(svg: string, w: number, h: number): string {
  const badge = `<circle cx="${w - 4}" cy="4" r="4" fill="#4CAF50"/>
<text x="${w - 4}" y="7.5" font-size="5" text-anchor="middle" fill="white">✓</text>`;
  return svg.replace("</svg>", `${badge}</svg>`);
}
