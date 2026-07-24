// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect } from "vitest";
import { loadConfig } from "../../src/config/loadConfig.js";
import { runCases } from "../../src/cases/runner.js";
import { fixtureEvaluationCases } from "../../src/fixtures/evaluateFixturePackage.js";
import { loadFixturePackage } from "../../src/fixtures/loadFixturePackage.js";
import type { LoadedFixturePackage } from "../../src/fixtures/model.js";
import type { NodeAdmissionConfig } from "../../src/config/schema.js";
import { generateReport } from "../../src/report/generate.js";
import { sha256Json } from "../../src/utils/hash.js";
import { evaluateRequirementChecks } from "../../src/requirements/evaluateRequirementChecks.js";
import type { RequirementCheckContext } from "../../src/requirements/model.js";

const contextPromise = buildRequirementContext();

export async function expectRequirementCheckPass(id: string): Promise<void> {
  const context = await contextPromise;
  const report = evaluateRequirementChecks(context);
  const result = report.results.find((item) => item.id === id);

  expect(result, `${id} should exist`).toBeDefined();
  expect(result).toMatchObject({
    id,
    status: "pass",
    passed: true,
    verdict: "PASS",
  });
}

export async function expectFixtureCasesPass(ids: string[]): Promise<void> {
  const context = await contextPromise;
  for (const id of ids) {
    const manifestCase = context.fixtureManifest.cases.find((item) => item.id === id);
    const result = context.fixtureReport.results.find((item) => item.id === id);

    expect(manifestCase, `${id} should exist in fixture manifest`).toBeDefined();
    expect(manifestCase?.expected, `${id} should reference expected output`).toBeTruthy();
    expect(result, `${id} should exist in fixture report`).toBeDefined();
    expect(result).toMatchObject({
      id,
      status: "pass",
      passed: true,
      verdict: "PASS",
    });
  }
}

async function buildRequirementContext(): Promise<RequirementCheckContext> {
  const fixturesRoot = resolve("fixtures/v1-alpha");
  const config = loadConfig(resolve(fixturesRoot, "configs/reference-registrar.local.json"));
  const fixturePackage = loadFixturePackage(fixturesRoot);
  const fixtureResults = await runCases(config, fixtureEvaluationCases(fixturePackage));
  const fixtureReport = generateReport(config, fixtureResults, fixturePackage);

  return {
    fixtureManifest: fixturePackage.manifest,
    fixtureReport,
    repeatability: await runRepeatabilitySummary(config, fixturePackage),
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
  };
}

async function runRepeatabilitySummary(
  config: NodeAdmissionConfig,
  fixturePackage: LoadedFixturePackage,
): Promise<{ outcome: string; driftCount: number; repeatCount: number }> {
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
