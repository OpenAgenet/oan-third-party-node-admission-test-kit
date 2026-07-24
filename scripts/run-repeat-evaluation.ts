// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadConfig } from "../src/config/loadConfig.js";
import { runCases } from "../src/cases/runner.js";
import { fixtureEvaluationCases } from "../src/fixtures/evaluateFixturePackage.js";
import { loadFixturePackage } from "../src/fixtures/loadFixturePackage.js";
import { generateReport } from "../src/report/generate.js";
import { sha256Json } from "../src/utils/hash.js";

const repeatCount = Number.parseInt(process.env.OAN_REPEAT_COUNT ?? "3", 10);
const fixturesRoot = resolve("fixtures/v1-alpha");
const reportDir = resolve("reports/fixtures-v1-alpha/repeatability");
const config = loadConfig(resolve(fixturesRoot, "configs/reference-registrar.local.json"));
const fixturePackage = loadFixturePackage(fixturesRoot);

mkdirSync(reportDir, { recursive: true });

const runs = [];
for (let index = 0; index < repeatCount; index += 1) {
  const results = await runCases(config, fixtureEvaluationCases(fixturePackage));
  const report = generateReport(config, results, fixturePackage);
  runs.push({
    run: index + 1,
    outcome: report.summary.outcome,
    pass: report.summary.pass,
    fail: report.summary.fail,
    total: report.summary.total,
    stableHash: stableReportHash(report),
    caseVerdicts: report.results.map((result) => ({
      id: result.id,
      verdict: result.verdict,
      passed: result.passed,
      message: result.message,
    })),
  });
}

const referenceHash = runs[0]?.stableHash;
const drift = runs.filter((run) => run.stableHash !== referenceHash);
const summary = {
  repeatCount,
  outcome: drift.length === 0 && runs.every((run) => run.outcome === "pass") ? "pass" : "fail",
  passRate: runs.filter((run) => run.outcome === "pass").length / repeatCount,
  errorRate: runs.filter((run) => run.outcome !== "pass").length / repeatCount,
  driftCount: drift.length,
  referenceStableHash: referenceHash,
  runs,
};

writeFileSync(resolve(reportDir, "repeatability-report.json"), `${JSON.stringify(summary, null, 2)}\n`, "utf8");
console.log(`fixture repeatability: ${summary.outcome.toUpperCase()} (${repeatCount} fixture-evaluation runs, drift=${summary.driftCount})`);
console.log(`wrote ${resolve(reportDir, "repeatability-report.json")}`);

process.exitCode = summary.outcome === "pass" ? 0 : 1;

function stableReportHash(report: { results: unknown[]; summary: { pass: number; fail: number; total: number; outcome: string }; fixtures?: unknown; configHash: string }): string {
  return sha256Json({
    configHash: report.configHash,
    fixtures: report.fixtures,
    summary: {
      pass: report.summary.pass,
      fail: report.summary.fail,
      total: report.summary.total,
      outcome: report.summary.outcome,
    },
    results: report.results.map((result) => ({
      id: result.id,
      verdict: result.verdict,
      passed: result.passed,
      message: result.message,
      reasonCode: evidenceReasonCode(result.evidence),
    })),
  });
}

function evidenceReasonCode(evidence: unknown): unknown {
  if (evidence && typeof evidence === "object") {
    return (evidence as { reasonCode?: unknown }).reasonCode;
  }
  return undefined;
}
