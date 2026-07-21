// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { CaseResult } from "../cases/model.js";
import type { NodeAdmissionConfig } from "../config/schema.js";
import { sha256Json } from "../utils/hash.js";
import type { AdmissionReport } from "./model.js";

const moduleDir = dirname(fileURLToPath(import.meta.url));

export function generateReport(config: NodeAdmissionConfig, results: CaseResult[]): AdmissionReport {
  const summary = {
    pass: results.filter((result) => result.status === "pass").length,
    fail: results.filter((result) => result.status === "fail").length,
    skip: results.filter((result) => result.status === "skip").length,
    total: results.length,
    outcome: results.some((result) => result.status === "fail") ? "fail" as const : "pass" as const,
  };
  const partial = {
    kitVersion: readPackageVersion(),
    generatedAt: new Date().toISOString(),
    profile: config.profile,
    node: config.node,
    summary,
    results,
  };
  return {
    ...partial,
    reportHash: sha256Json(partial),
  };
}

function readPackageVersion(): string {
  const pkg = JSON.parse(readFileSync(firstExistingPath([
    resolve(moduleDir, "../../package.json"),
    resolve(moduleDir, "../../../package.json"),
  ]), "utf8")) as { version?: string };
  return pkg.version ?? "0.0.0";
}

function firstExistingPath(paths: string[]): string {
  for (const path of paths) {
    try {
      readFileSync(path);
      return path;
    } catch {
      continue;
    }
  }
  return paths[0];
}

