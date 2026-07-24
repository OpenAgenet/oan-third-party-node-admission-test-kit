// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { CaseResult } from "../cases/model.js";
import type { NodeAdmissionConfig } from "../config/schema.js";
import type { LoadedFixturePackage } from "../fixtures/model.js";
import { sha256Json } from "../utils/hash.js";
import type { AdmissionReport } from "./model.js";

const moduleDir = dirname(fileURLToPath(import.meta.url));

export function generateReport(config: NodeAdmissionConfig, results: CaseResult[], fixturePackage?: LoadedFixturePackage): AdmissionReport {
  const levels = summarizeLevels(results);
  const summary = {
    pass: results.filter((result) => result.passed).length,
    fail: results.filter((result) => !result.passed).length,
    total: results.length,
    outcome: results.some((result) => !result.passed) ? "fail" as const : "pass" as const,
    conclusion: results.some((result) => !result.passed) ? "fail" as const : "pass" as const,
    totalDurationMs: results.reduce((sum, result) => sum + (result.durationMs ?? 0), 0),
    levels,
  };
  const partial = {
    kitVersion: readPackageVersion(),
    generatedAt: new Date().toISOString(),
    profile: config.profile,
    node: config.node,
    protocolVersion: config.protocolVersion,
    resourceNamespace: config.resourceNamespace,
    configHash: sha256Json(config),
    environment: {
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
    },
    dependencies: readPackageDependencies(),
    fixtures: fixturePackage
      ? {
          packageId: fixturePackage.manifest.packageId,
          version: fixturePackage.manifest.version,
          packageHash: fixturePackage.packageHash,
          taxonomySnapshotHash: fixturePackage.manifest.taxonomy.snapshotHash,
        }
      : undefined,
    summary,
    results,
  };
  return {
    ...partial,
    reportHash: sha256Json(partial),
  };
}

function readPackageVersion(): string {
  return readPackageJson().version ?? "0.0.0";
}

function readPackageDependencies(): { runtime: Record<string, string>; development: Record<string, string> } {
  const pkg = readPackageJson();
  return {
    runtime: pkg.dependencies ?? {},
    development: pkg.devDependencies ?? {},
  };
}

function readPackageJson(): { version?: string; dependencies?: Record<string, string>; devDependencies?: Record<string, string> } {
  return JSON.parse(readFileSync(firstExistingPath([
    resolve(moduleDir, "../../package.json"),
    resolve(moduleDir, "../../../package.json"),
  ]), "utf8")) as { version?: string; dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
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

function summarizeLevels(results: CaseResult[]): Record<string, { pass: number; fail: number; total: number }> {
  const levels: Record<string, { pass: number; fail: number; total: number }> = {};
  for (const result of results) {
    const level = evidenceLevel(result.evidence);
    levels[level] ??= { pass: 0, fail: 0, total: 0 };
    levels[level].total += 1;
    if (result.passed) {
      levels[level].pass += 1;
    } else {
      levels[level].fail += 1;
    }
  }
  return levels;
}

function evidenceLevel(evidence: unknown): string {
  if (evidence && typeof evidence === "object" && typeof (evidence as { level?: unknown }).level === "string") {
    return (evidence as { level: string }).level;
  }
  return "mandatory";
}

