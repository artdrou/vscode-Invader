"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const StoreManager_1 = require("./core/StoreManager");
const SpawnEngine_1 = require("./core/SpawnEngine");
const InvaderRenderer_1 = require("./renderer/InvaderRenderer");
const ClickHandler_1 = require("./renderer/ClickHandler");
const CollectionView_1 = require("./collection/CollectionView");
const SpriteRegistry_1 = require("./sprites/SpriteRegistry");
const GitHelper_1 = require("./utils/GitHelper");
const config_1 = require("./utils/config");
function activate(context) {
    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    if (!workspaceRoot)
        return;
    const sprites = new SpriteRegistry_1.SpriteRegistry();
    const store = new StoreManager_1.StoreManager(workspaceRoot);
    const git = new GitHelper_1.GitHelper();
    const renderer = new InvaderRenderer_1.InvaderRenderer(sprites, context.globalStorageUri);
    const spawner = new SpawnEngine_1.SpawnEngine(store, sprites, git, workspaceRoot);
    store.suggestGitignore();
    const collectionView = new CollectionView_1.CollectionView(store, sprites, context);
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
    const clickHandler = new ClickHandler_1.ClickHandler(store, renderer, git, workspaceRoot, (invaderId, relativePath) => {
        const entry = store.getFileRecord(relativePath)?.invaders.find(i => i.id === invaderId);
        const spriteLabel = entry ? sprites.get(entry.spriteId)?.label ?? invaderId : invaderId;
        vscode.window.showInformationMessage(`🛸 Captured: ${spriteLabel}`, "Open Collection").then(choice => {
            if (choice === "Open Collection")
                collectionView.open();
        });
        collectionView.refresh();
        refreshStatusBar();
    });
    clickHandler.activate(context);
    // ── Document open: spawn + render ────────────────────────────────────────────
    async function handleDocument(document) {
        const config = (0, config_1.readConfig)();
        const record = await spawner.processDocument(document, config);
        if (!record || record.invaders.length === 0)
            return;
        const editor = vscode.window.visibleTextEditors.find(e => e.document.uri.toString() === document.uri.toString());
        if (editor)
            renderer.renderForEditor(editor, record.invaders, config);
    }
    vscode.window.visibleTextEditors.forEach(e => handleDocument(e.document));
    // ── Hover provider: show invader info ────────────────────────────────────────
    const hoverProvider = vscode.languages.registerHoverProvider({ scheme: "file" }, {
        provideHover(document, position) {
            const relativePath = path.relative(workspaceRoot, document.uri.fsPath);
            const record = store.getFileRecord(relativePath);
            if (!record)
                return;
            for (const invader of record.invaders) {
                if (invader.line !== position.line)
                    continue;
                if (Math.abs(position.character - invader.col) > 4)
                    continue;
                const sprite = sprites.get(invader.spriteId);
                if (!sprite)
                    continue;
                if (invader.collected) {
                    const date = invader.collectedAt
                        ? new Date(invader.collectedAt).toLocaleString()
                        : "unknown";
                    return new vscode.Hover(new vscode.MarkdownString(`**🛸 ${sprite.label}** *(${sprite.rarity})*\n\nCollected on ${date}` +
                        (invader.branch ? `\n\nBranch: \`${invader.branch}\`` : "") +
                        (invader.commit ? ` · commit \`${invader.commit}\`` : "")));
                }
                else {
                    return new vscode.Hover(new vscode.MarkdownString(`**🛸 An invader is hiding here!**\n\nMove your cursor to this position to collect it.`));
                }
            }
        }
    });
    context.subscriptions.push(hoverProvider, vscode.workspace.onDidOpenTextDocument(handleDocument), vscode.window.onDidChangeActiveTextEditor(editor => {
        if (!editor)
            return;
        const relativePath = path.relative(workspaceRoot, editor.document.uri.fsPath);
        const record = store.getFileRecord(relativePath);
        if (record)
            renderer.renderForEditor(editor, record.invaders, (0, config_1.readConfig)());
    }), vscode.commands.registerCommand("invaderHunter.openCollection", () => {
        collectionView.open();
    }), vscode.commands.registerCommand("invaderHunter.resetFile", () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor)
            return;
        const relativePath = path.relative(workspaceRoot, editor.document.uri.fsPath);
        store.resetFile(relativePath);
        renderer.clearEditor(editor);
        refreshStatusBar();
        vscode.window.showInformationMessage("Invaders reset for this file. They'll re-spawn on next open.");
    }), vscode.commands.registerCommand("invaderHunter.toggleEnabled", () => {
        const config = vscode.workspace.getConfiguration("invaderHunter");
        const current = config.get("enabled", true);
        config.update("enabled", !current, vscode.ConfigurationTarget.Global);
        vscode.window.showInformationMessage(`Invader Hunter ${!current ? "enabled" : "disabled"}.`);
    }));
}
function deactivate() { }
//# sourceMappingURL=extension.js.map