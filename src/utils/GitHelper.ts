import * as vscode from "vscode";

export class GitHelper {
  async getCurrentBranch(): Promise<string | undefined> {
    try {
      const gitExtension = vscode.extensions.getExtension("vscode.git");
      if (!gitExtension) return undefined;
      const api = gitExtension.exports.getAPI(1);
      const repo = api.repositories[0];
      return repo?.state?.HEAD?.name;
    } catch {
      return undefined;
    }
  }

  async getLastCommitHash(): Promise<string | undefined> {
    try {
      const gitExtension = vscode.extensions.getExtension("vscode.git");
      if (!gitExtension) return undefined;
      const api = gitExtension.exports.getAPI(1);
      const repo = api.repositories[0];
      const hash = repo?.state?.HEAD?.commit as string | undefined;
      return hash ? hash.slice(0, 7) : undefined;
    } catch {
      return undefined;
    }
  }
}
