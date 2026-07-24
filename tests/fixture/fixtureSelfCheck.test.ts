// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/config/loadConfig.js";
import { runCases } from "../../src/cases/runner.js";
import { selectSelfCheckCases } from "../../src/cases/selfCheck.js";
import { fixtureEvaluationCases } from "../../src/fixtures/evaluateFixturePackage.js";
import { loadFixturePackage } from "../../src/fixtures/loadFixturePackage.js";
import { generateReport } from "../../src/report/generate.js";

type ExpectedSummary = {
  profile: "self-check";
  nodeId: string;
  nodeRole: "registrar" | "discovery";
  summary: {
    pass: number;
    fail: number;
    total: number;
    outcome: "pass" | "fail";
  };
  caseIds: string[];
};

const fixtureRoot = resolve("fixtures/v1-alpha");

describe("V1-alpha fixed fixtures", () => {
  it.each([
    ["reference-registrar.local.json", "reference-registrar-summary.json"],
    ["reference-discovery.local.json", "reference-discovery-summary.json"],
  ])("matches expected self-check output for %s", async (configFile, expectedFile) => {
    const config = loadConfig(resolve(fixtureRoot, "configs", configFile));
    const expected = readJson<ExpectedSummary>(resolve(fixtureRoot, "expected-reports", expectedFile));
    const results = await runCases(config, selectSelfCheckCases(config));
    const report = generateReport(config, results);

    expect(report.profile).toBe(expected.profile);
    expect(report.node.id).toBe(expected.nodeId);
    expect(report.node.role).toBe(expected.nodeRole);
    expect(report.summary).toMatchObject(expected.summary);
    expect(results.map((result) => result.id)).toEqual(expected.caseIds);
    expect(results.every((result) => result.verdict === "PASS" && result.passed === true)).toBe(true);
  });

  it("runs the closed-loop fixture package without an OAN runtime", async () => {
    const fixturePackage = loadFixturePackage(fixtureRoot);
    const config = loadConfig(resolve(fixtureRoot, "configs", "reference-registrar.local.json"));
    const results = await runCases(config, fixtureEvaluationCases(fixturePackage));
    const report = generateReport(config, results, fixturePackage);

    expect(results.map((result) => result.id)).toEqual([
      "fixture.manifest.valid",
      ...fixturePackage.manifest.cases.map((testCase) => testCase.id),
    ]);
    expect(report.summary).toMatchObject({
      pass: fixturePackage.manifest.cases.length + 1,
      fail: 0,
      total: fixturePackage.manifest.cases.length + 1,
      outcome: "pass",
    });
    expect(report.fixtures).toMatchObject({
      packageId: "oan-admission-fixtures-v1-alpha",
      version: "0.1.0-alpha.0",
      taxonomySnapshotHash: "sha256:c8d3f2c2a918776be57a3b5b8419ce10918a91ed4610eb570276700ddf41b1e0",
    });
    expect(report.fixtures?.packageHash).toMatch(/^sha256:/);
    expect(results.every((result) => result.verdict === "PASS" && result.passed === true)).toBe(true);
    expect(results.every((result) => result.evidence && typeof result.evidence === "object")).toBe(true);
  });

  it("keeps negative fixtures as expected invalid outcomes with binary PASS case verdicts", async () => {
    const fixturePackage = loadFixturePackage(fixtureRoot);
    const config = loadConfig(resolve(fixtureRoot, "configs", "reference-registrar.local.json"));
    const results = await runCases(config, fixtureEvaluationCases(fixturePackage));
    const negativeResults = results.filter((result) => result.id.includes("rejects"));

    expect(negativeResults.length).toBeGreaterThan(0);
    for (const result of negativeResults) {
      expect(result).toMatchObject({
        status: "pass",
        passed: true,
        verdict: "PASS",
      });
      expect(JSON.stringify(result.evidence)).toContain('"expectedOutcome":"invalid"');
      expect(JSON.stringify(result.evidence)).toContain('"actualOutcome":"invalid"');
    }
  });
});

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}
