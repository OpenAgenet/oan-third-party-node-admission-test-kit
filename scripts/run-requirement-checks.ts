// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadConfig } from "../src/config/loadConfig.js";
import { runCases } from "../src/cases/runner.js";
import { fixtureEvaluationCases } from "../src/fixtures/evaluateFixturePackage.js";
import { loadFixturePackage } from "../src/fixtures/loadFixturePackage.js";
import { generateReport } from "../src/report/generate.js";
import { writeReport } from "../src/report/writeReport.js";
import { sha256Json } from "../src/utils/hash.js";
import { evaluateRequirementChecks } from "../src/requirements/evaluateRequirementChecks.js";
import { renderRequirementCheckMarkdown } from "../src/requirements/markdown.js";
import { requirementTestFilePrefix, selectRequirementChecks } from "../src/requirements/selection.js";

const fixturesRoot = resolve("fixtures/v1-alpha");
const outRoot = resolve("reports/fixtures-v1-alpha");
const reportDir = resolve(outRoot, "closed-loop-fixture-evaluation");
const requirementsDir = resolve(outRoot, "requirements");
const requestedIds = process.argv.slice(2);
const selectedChecks = selectRequirementChecks(requestedIds);
const config = loadConfig(resolve(fixturesRoot, "configs/reference-registrar.local.json"));
const fixturePackage = loadFixturePackage(fixturesRoot);

mkdirSync(requirementsDir, { recursive: true });

const fixtureResults = await runCases(config, fixtureEvaluationCases(fixturePackage));
const fixtureReport = generateReport(config, fixtureResults, fixturePackage);
writeReport(reportDir, fixtureReport);

const repeatability = await runRepeatabilitySummary();
const requirementReport = evaluateRequirementChecks({
  fixtureManifest: fixturePackage.manifest,
  fixtureReport,
  repeatability,
  packageJson: JSON.parse(readFileSync(resolve("package.json"), "utf8")),
  existingFiles: new Set([
    "README.md",
    "EVALUATION_PACKAGE.md",
    "package.json",
    "scripts/run-evaluation-check.ts",
    "src/config/endpointResolver.ts",
    "src/evidence/redact.ts",
    "src/report/markdown.ts",
    "src/report/model.ts",
    "fixtures/v1-alpha/manifest.json",
    "fixtures/v1-alpha/case-matrix.md",
    "fixtures/v1-alpha/requirements-traceability-matrix.md",
    "fixtures/v1-alpha/mock-responses/health.ok.json",
    "fixtures/v1-alpha/configs/reference-registrar.local.json",
    "fixtures/v1-alpha/configs/reference-discovery.local.json",
    "data/authorized_domain_taxonomy.v1.json",
  ]),
}, selectedChecks);

const reportName = selectedChecks.length === 1
  ? `requirement-check-${requirementTestFilePrefix(selectedChecks[0].id).slice(0, -1)}`
  : "requirement-checks";

writeFileSync(resolve(requirementsDir, `${reportName}.json`), `${JSON.stringify(requirementReport, null, 2)}\n`, "utf8");
writeFileSync(resolve(requirementsDir, `${reportName}.md`), renderRequirementCheckMarkdown(requirementReport), "utf8");

console.log(`requirement checks: ${requirementReport.summary.outcome.toUpperCase()} (${requirementReport.summary.pass}/${requirementReport.summary.total} passed)`);
console.log(`wrote ${resolve(requirementsDir, `${reportName}.json`)}`);
console.log(`wrote ${resolve(requirementsDir, `${reportName}.md`)}`);

process.exitCode = requirementReport.summary.outcome === "pass" ? 0 : 1;

async function runRepeatabilitySummary(): Promise<{ outcome: string; driftCount: number; repeatCount: number }> {
  const repeatCount = 3;
  const runs = [];
  for (let index = 0; index < repeatCount; index += 1) {
    const results = await runCases(config, fixtureEvaluationCases(fixturePackage));
    const report = generateReport(config, results, fixturePackage);
    runs.push({
      outcome: report.summary.outcome,
      stableHash: sha256Json({
        configHash: report.configHash,
        fixtures: report.fixtures,
        summary: {
          pass: report.summary.pass,
          fail: report.summary.fail,
          total: report.summary.total,
          outcome: report.summary.outcome,
          conclusion: report.summary.conclusion,
          levels: report.summary.levels,
        },
        results: report.results.map((item) => ({
          id: item.id,
          verdict: item.verdict,
          passed: item.passed,
          message: item.message,
        })),
      }),
    });
  }
  const referenceHash = runs[0]?.stableHash;
  const driftCount = runs.filter((item) => item.stableHash !== referenceHash).length;
  return {
    repeatCount,
    driftCount,
    outcome: driftCount === 0 && runs.every((item) => item.outcome === "pass") ? "pass" : "fail",
  };
}
