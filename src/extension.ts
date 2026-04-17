import * as vscode from "vscode";
import * as path from "path";
import { StoreManager } from "./core/StoreManager";
import { SpawnEngine } from "./core/SpawnEngine";
import { InvaderRenderer } from "./renderer/InvaderRenderer";
import { ClickHandler } from "./renderer/ClickHandler";
import { CollectionView } from "./collection/CollectionView";
import { SpriteRegistry } from "./sprites/SpriteRegistry";
import { GitHelper } from "./utils/GitHelper";
import { readConfig } from "./utils/config";

export function activate(context: vscode.ExtensionContext) {
  const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  if (!workspaceRoot) return;

  const sprites   = new SpriteRegistry();
  const store     = new StoreManager(workspaceRoot);
  const git       = new GitHelper();
  const renderer  = new InvaderRenderer(sprites, context.globalStorageUri);
  const spawner   = new SpawnEngine(store, sprites, git, workspaceRoot);

  store.suggestGitignore();

  const collectionView = new CollectionView(store, sprites, context);

  // ── Status bar ───────────────────────────────────────────────────────────────
  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusBar.command = "invaderHunter.openCollection";
  statusBar.tooltip = "Open Invader Collection";
  context.subscriptions.push(statusBar);

  function refreshStatusBar() {
    const count = store.allCollected().length;
    statusBar.text = `🛸 ${count}`;
    statusBar.show();
  }
  refreshStatusBar();

  // ── Click handler ────────────────────────────────────────────────────────────
  const clickHandler = new ClickHandler(
    store,
    renderer,
    git,
    workspaceRoot,
    (invaderId, relativePath) => {
      const entry = store.getFileRecord(relativePath)?.invaders.find(i => i.id === invaderId);
      const spriteLabel = entry ? sprites.get(entry.spriteId)?.label ?? invaderId : invaderId;

      vscode.window.showInformationMessage(
        `🛸 Captured: ${spriteLabel}`,
        "Open Collection"
      ).then(choice => {
        if (choice === "Open Collection") collectionView.open();
      });

      collectionView.refresh();
      refreshStatusBar();
    }
  );

  clickHandler.activate(context);

  // ── Document open: spawn + render ────────────────────────────────────────────
  async function handleDocument(document: vscode.TextDocument) {
    const config = readConfig();
    const record = await spawner.processDocument(document, config);
    if (!record || record.invaders.length === 0) return;

    const editor = vscode.window.visibleTextEditors.find(
      e => e.document.uri.toString() === document.uri.toString()
    );
    if (editor) renderer.renderForEditor(editor, record.invaders, config);
  }

  vscode.window.visibleTextEditors.forEach(e => handleDocument(e.document));

  // ── Hover provider: show invader info ────────────────────────────────────────
  const hoverProvider = vscode.languages.registerHoverProvider(
    { scheme: "file" },
    {
      provideHover(document, position) {
        const relativePath = path.relative(workspaceRoot, document.uri.fsPath);
        const record = store.getFileRecord(relativePath);
        if (!record) return;

        for (const invader of record.invaders) {
          if (invader.line !== position.line) continue;
          if (Math.abs(position.character - invader.col) > 4) continue;

          const sprite = sprites.get(invader.spriteId);
          if (!sprite) continue;

          if (invader.collected) {
            const date = invader.collectedAt
              ? new Date(invader.collectedAt).toLocaleString()
              : "unknown";
            return new vscode.Hover(
              new vscode.MarkdownString(
                `**🛸 ${sprite.label}** *(${sprite.rarity})*\n\nCollected on ${date}` +
                (invader.branch ? `\n\nBranch: \`${invader.branch}\`` : "") +
                (invader.commit ? ` · commit \`${invader.commit}\`` : "")
              )
            );
          } else {
            return new vscode.Hover(
              new vscode.MarkdownString(`**🛸 An invader is hiding here!**\n\nMove your cursor to this position to collect it.`)
            );
          }
        }
      }
    }
  );

  context.subscriptions.push(
    hoverProvider,

    vscode.workspace.onDidOpenTextDocument(handleDocument),

    vscode.window.onDidChangeActiveTextEditor(editor => {
      if (!editor) return;
      const relativePath = path.relative(workspaceRoot, editor.document.uri.fsPath);
      const record = store.getFileRecord(relativePath);
      if (record) renderer.renderForEditor(editor, record.invaders, readConfig());
    }),

    vscode.commands.registerCommand("invaderHunter.openCollection", () => {
      collectionView.open();
    }),

    vscode.commands.registerCommand("invaderHunter.resetFile", () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      const relativePath = path.relative(workspaceRoot, editor.document.uri.fsPath);
      store.resetFile(relativePath);
      renderer.clearEditor(editor);
      refreshStatusBar();
      vscode.window.showInformationMessage("Invaders reset for this file. They'll re-spawn on next open.");
    }),

    vscode.commands.registerCommand("invaderHunter.toggleEnabled", () => {
      const config = vscode.workspace.getConfiguration("invaderHunter");
      const current = config.get("enabled", true);
      config.update("enabled", !current, vscode.ConfigurationTarget.Global);
      vscode.window.showInformationMessage(
        `Invader Hunter ${!current ? "enabled" : "disabled"}.`
      );
    }),
  );
}

export function deactivate() {}
