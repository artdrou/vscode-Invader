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
exports.SpawnEngine = void 0;
const path = __importStar(require("path"));
const minimatch_1 = require("minimatch");
const generateId_1 = require("../utils/generateId");
class SpawnEngine {
    constructor(store, sprites, git, workspaceRoot) {
        this.store = store;
        this.sprites = sprites;
        this.git = git;
        this.workspaceRoot = workspaceRoot;
    }
    /**
     * Called when a document is opened.
     * Returns the FileRecord (existing or freshly spawned), or null if skipped.
     */
    async processDocument(document, config) {
        if (!config.enabled)
            return null;
        if (document.uri.scheme !== "file")
            return null;
        if (!document.uri.fsPath.startsWith(this.workspaceRoot))
            return null;
        const relativePath = path.relative(this.workspaceRoot, document.uri.fsPath);
        // Check exclude patterns
        if (this.isExcluded(relativePath, config.excludePatterns))
            return null;
        // Already processed?
        const existing = this.store.getFileRecord(relativePath);
        if (existing)
            return existing;
        // First open — make the spawn decision
        const record = this.spawnForFile(document, relativePath, config);
        this.store.setFileRecord(relativePath, record);
        return record;
    }
    // ── Private ──────────────────────────────────────────────────────────────────
    spawnForFile(document, relativePath, config) {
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
        const invaders = candidates.map(({ line, col }) => {
            const sprite = this.sprites.pickRandom();
            return {
                id: (0, generateId_1.generateId)(),
                spriteId: sprite.id,
                line,
                col,
                collected: false,
                filename: path.basename(relativePath),
                linesInFileAtSpawn: totalLines,
            };
        });
        return { spawned: true, invaders };
    }
    findCandidateLines(document, count) {
        const total = document.lineCount;
        const results = [];
        // Divide the file into equal zones, pick one line per zone
        for (let zone = 0; zone < count; zone++) {
            const zoneStart = Math.floor((zone / count) * total);
            const zoneEnd = Math.floor(((zone + 1) / count) * total) - 1;
            // Collect lines in zone with enough content (> 5 chars) but not too long
            const eligible = [];
            for (let l = zoneStart; l <= zoneEnd; l++) {
                const text = document.lineAt(l).text;
                if (text.trim().length > 5 && text.length < 120) {
                    eligible.push(l);
                }
            }
            if (eligible.length === 0)
                continue;
            const picked = eligible[Math.floor(Math.random() * eligible.length)];
            const col = document.lineAt(picked).text.length;
            results.push({ line: picked, col });
        }
        return results;
    }
    isExcluded(relativePath, patterns) {
        return patterns.some(pattern => (0, minimatch_1.minimatch)(relativePath, pattern, { dot: true }));
    }
}
exports.SpawnEngine = SpawnEngine;
//# sourceMappingURL=SpawnEngine.js.map