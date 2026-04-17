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
exports.ClickHandler = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const config_1 = require("../utils/config");
/**
 * VS Code doesn't expose click events on decorations directly.
 * Strategy: listen to cursor position changes. If the cursor lands
 * on (or within 1 char of) an invader's position, treat it as a click.
 */
class ClickHandler {
    constructor(store, renderer, git, workspaceRoot, onCollected) {
        this.store = store;
        this.renderer = renderer;
        this.git = git;
        this.workspaceRoot = workspaceRoot;
        this.onCollected = onCollected;
        this.disposable = null;
    }
    activate(context) {
        this.disposable = vscode.window.onDidChangeTextEditorSelection(e => this.handleSelection(e), null, context.subscriptions);
    }
    deactivate() {
        this.disposable?.dispose();
    }
    // ── Private ──────────────────────────────────────────────────────────────────
    async handleSelection(event) {
        const editor = event.textEditor;
        const doc = editor.document;
        if (doc.uri.scheme !== "file")
            return;
        const relativePath = path.relative(this.workspaceRoot, doc.uri.fsPath);
        const record = this.store.getFileRecord(relativePath);
        if (!record || record.invaders.length === 0)
            return;
        const cursor = event.selections[0].active;
        for (const invader of record.invaders) {
            if (invader.collected)
                continue;
            // Tolerance: cursor on same line, within 3 chars of the decoration col
            const lineDelta = Math.abs(cursor.line - invader.line);
            const colDelta = Math.abs(cursor.character - invader.col);
            if (lineDelta === 0 && colDelta <= 3) {
                await this.collect(relativePath, invader.id, editor);
                break;
            }
        }
    }
    async collect(relativePath, invaderId, editor) {
        const [branch, commit] = await Promise.all([
            this.git.getCurrentBranch(),
            this.git.getLastCommitHash(),
        ]);
        const success = this.store.markCollected(relativePath, invaderId, { branch, commit });
        if (!success)
            return;
        const config = (0, config_1.readConfig)();
        const record = this.store.getFileRecord(relativePath);
        // Re-render to apply collectedAppearance
        this.renderer.renderForEditor(editor, record.invaders, config);
        this.onCollected(invaderId, relativePath);
    }
}
exports.ClickHandler = ClickHandler;
//# sourceMappingURL=ClickHandler.js.map