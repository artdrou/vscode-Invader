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
exports.StoreManager = void 0;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const STORE_FILENAME = ".invaders.json";
const CURRENT_VERSION = 1;
class StoreManager {
    constructor(workspaceRoot) {
        this.workspaceRoot = workspaceRoot;
        this.cache = null;
        this.storePath = path.join(workspaceRoot, STORE_FILENAME);
    }
    // ── Read ────────────────────────────────────────────────────────────────────
    load() {
        if (this.cache)
            return this.cache;
        if (fs.existsSync(this.storePath)) {
            try {
                const raw = fs.readFileSync(this.storePath, "utf8");
                this.cache = JSON.parse(raw);
                return this.cache;
            }
            catch {
                // Corrupted file — start fresh
            }
        }
        this.cache = { version: CURRENT_VERSION, files: {} };
        return this.cache;
    }
    getFileRecord(relativePath) {
        return this.load().files[relativePath];
    }
    // ── Write ───────────────────────────────────────────────────────────────────
    setFileRecord(relativePath, record) {
        const store = this.load();
        store.files[relativePath] = record;
        this.persist(store);
    }
    markCollected(relativePath, invaderId, meta) {
        const store = this.load();
        const file = store.files[relativePath];
        if (!file)
            return false;
        const invader = file.invaders.find(i => i.id === invaderId);
        if (!invader || invader.collected)
            return false;
        invader.collected = true;
        invader.collectedAt = new Date().toISOString();
        invader.branch = meta.branch;
        invader.commit = meta.commit;
        this.persist(store);
        return true;
    }
    resetFile(relativePath) {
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
    persist(store) {
        this.cache = store;
        fs.writeFileSync(this.storePath, JSON.stringify(store, null, 2), "utf8");
    }
    /** Suggest adding .invaders.json to .gitignore (or not — user's choice) */
    suggestGitignore() {
        const gitignorePath = path.join(this.workspaceRoot, ".gitignore");
        if (!fs.existsSync(gitignorePath))
            return;
        const content = fs.readFileSync(gitignorePath, "utf8");
        if (content.includes(STORE_FILENAME))
            return;
        vscode.window
            .showInformationMessage("Invader Hunter: Add .invaders.json to .gitignore?", "Yes", "No, commit it")
            .then(choice => {
            if (choice === "Yes") {
                fs.appendFileSync(gitignorePath, `\n# Invader Hunter\n${STORE_FILENAME}\n`);
            }
        });
    }
}
exports.StoreManager = StoreManager;
//# sourceMappingURL=StoreManager.js.map