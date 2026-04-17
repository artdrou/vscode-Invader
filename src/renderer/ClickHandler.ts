import * as vscode from "vscode";
import * as path from "path";
import { StoreManager } from "../core/StoreManager";
import { InvaderRenderer } from "../renderer/InvaderRenderer";
import { GitHelper } from "../utils/GitHelper";
import { InvaderConfig } from "../types";
import { readConfig } from "../utils/config";

/**
 * VS Code doesn't expose click events on decorations directly.
 * Strategy: listen to cursor position changes. If the cursor lands
 * on (or within 1 char of) an invader's position, treat it as a click.
 */
export class ClickHandler {
  private disposable: vscode.Disposable | null = null;

  constructor(
    private store: StoreManager,
    private renderer: InvaderRenderer,
    private git: GitHelper,
    private workspaceRoot: string,
    private onCollected: (invaderId: string, filename: string) => void
  ) {}

  activate(context: vscode.ExtensionContext): void {
    this.disposable = vscode.window.onDidChangeTextEditorSelection(
      e => this.handleSelection(e),
      null,
      context.subscriptions
    );
  }

  deactivate(): void {
    this.disposable?.dispose();
  }

  // ── Private ──────────────────────────────────────────────────────────────────

  private async handleSelection(
    event: vscode.TextEditorSelectionChangeEvent
  ): Promise<void> {
    const editor = event.textEditor;
    const doc = editor.document;
    if (doc.uri.scheme !== "file") return;

    const relativePath = path.relative(this.workspaceRoot, doc.uri.fsPath);
    const record = this.store.getFileRecord(relativePath);
    if (!record || record.invaders.length === 0) return;

    const cursor = event.selections[0].active;

    for (const invader of record.invaders) {
      if (invader.collected) continue;

      // Tolerance: cursor on same line, within 3 chars of the decoration col
      const lineDelta = Math.abs(cursor.line - invader.line);
      const colDelta = Math.abs(cursor.character - invader.col);

      if (lineDelta === 0 && colDelta <= 3) {
        await this.collect(relativePath, invader.id, editor);
        break;
      }
    }
  }

  private async collect(
    relativePath: string,
    invaderId: string,
    editor: vscode.TextEditor
  ): Promise<void> {
    const [branch, commit] = await Promise.all([
      this.git.getCurrentBranch(),
      this.git.getLastCommitHash(),
    ]);

    const success = this.store.markCollected(relativePath, invaderId, { branch, commit });
    if (!success) return;

    const config = readConfig();
    const record = this.store.getFileRecord(relativePath)!;

    // Re-render to apply collectedAppearance
    this.renderer.renderForEditor(editor, record.invaders, config);

    this.onCollected(invaderId, relativePath);
  }
}
