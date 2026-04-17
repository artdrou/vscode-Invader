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
exports.InvaderRenderer = void 0;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class InvaderRenderer {
    constructor(sprites, storageUri) {
        this.sprites = sprites;
        this.storageUri = storageUri;
        this.decorations = new Map();
        /** Cache: svg content key → file URI on disk */
        this.spriteFileCache = new Map();
        this.storageDir = path.join(storageUri.fsPath, "sprites");
        try {
            fs.mkdirSync(this.storageDir, { recursive: true });
        }
        catch { }
    }
    renderForEditor(editor, invaders, config) {
        const key = editorKey(editor);
        this.clearEditor(editor);
        const active = [];
        for (const invader of invaders) {
            const sprite = this.sprites.get(invader.spriteId);
            if (!sprite)
                continue;
            const shouldHide = invader.collected &&
                (config.disappearAfterCollection || config.collectedAppearance === "hidden");
            if (shouldHide)
                continue;
            const decType = this.buildDecorationType(invader, sprite, config);
            if (!decType)
                continue;
            const range = new vscode.Range(invader.line, invader.col, invader.line, invader.col);
            editor.setDecorations(decType, [{ range }]);
            active.push({ decorationType: decType, invaderId: invader.id });
        }
        this.decorations.set(key, active);
    }
    clearEditor(editor) {
        const key = editorKey(editor);
        const existing = this.decorations.get(key) ?? [];
        existing.forEach(d => d.decorationType.dispose());
        this.decorations.delete(key);
    }
    clearAll() {
        this.decorations.forEach(list => list.forEach(d => d.decorationType.dispose()));
        this.decorations.clear();
    }
    buildDecorationType(invader, sprite, config) {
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
        const fileUri = this.getOrWriteSpriteFile(`${sprite.id}_${invader.collected ? config.collectedAppearance : "normal"}`, svgContent);
        if (!fileUri)
            return null;
        return vscode.window.createTextEditorDecorationType({
            after: {
                contentIconPath: fileUri,
                margin: "0 0 0 8px",
                width: `${sprite.width}px`,
                height: `${sprite.height}px`,
            },
            rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed,
        });
    }
    getOrWriteSpriteFile(cacheKey, svgContent) {
        if (this.spriteFileCache.has(cacheKey)) {
            return this.spriteFileCache.get(cacheKey);
        }
        try {
            const filePath = path.join(this.storageDir, `${cacheKey}.svg`);
            fs.writeFileSync(filePath, svgContent, "utf8");
            const uri = vscode.Uri.file(filePath);
            this.spriteFileCache.set(cacheKey, uri);
            return uri;
        }
        catch {
            return null;
        }
    }
}
exports.InvaderRenderer = InvaderRenderer;
function editorKey(editor) {
    return editor.document.uri.toString();
}
function wrapWithOpacity(svg, opacity) {
    return svg.replace("<svg", `<svg opacity="${opacity}"`);
}
function injectBadge(svg, w, h) {
    const badge = `<circle cx="${w - 4}" cy="4" r="4" fill="#4CAF50"/>
<text x="${w - 4}" y="7.5" font-size="5" text-anchor="middle" fill="white">✓</text>`;
    return svg.replace("</svg>", `${badge}</svg>`);
}
//# sourceMappingURL=InvaderRenderer.js.map