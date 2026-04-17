import * as vscode from "vscode";
import { InvaderConfig } from "../types";

export function readConfig(): InvaderConfig {
  const cfg = vscode.workspace.getConfiguration("invaderHunter");
  return {
    enabled: cfg.get("enabled", true),
    spawnRate: cfg.get("spawnRate", 0.4),
    linesPerInvader: cfg.get("linesPerInvader", 150),
    maxPerFile: cfg.get("maxPerFile", 5),
    collectedAppearance: cfg.get("collectedAppearance", "badge"),
    disappearAfterCollection: cfg.get("disappearAfterCollection", false),
    excludePatterns: cfg.get("excludePatterns", []),
  };
}
