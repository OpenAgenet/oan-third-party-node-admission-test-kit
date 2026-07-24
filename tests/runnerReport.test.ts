// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, expect, it } from "vitest";
import { nodeAdmissionConfigSchema } from "../src/config/schema.js";
import { selectSelfCheckCases, selfCheckCases } from "../src/cases/selfCheck.js";
import { runCases } from "../src/cases/runner.js";
import type { TestCase } from "../src/cases/model.js";
import { generateReport } from "../src/report/generate.js";
import { renderMarkdownReport } from "../src/report/markdown.js";

describe("self-check runner and reports", () => {
  it("runs the V1-alpha self-check fixture without failures", async () => {
    const config = nodeAdmissionConfigSchema.parse({
      node: {
        id: "example-registrar",
        role: "registrar",
        expectedAuthorizedDomains: ["*"],
      },
    });
    const cases = selectSelfCheckCases(config);
    expect(cases.some((testCase) => testCase.id === "endpoint.health")).toBe(false);
    const results = await runCases(config, cases);
    const report = generateReport(config, results);
    expect(report.summary.fail).toBe(0);
    expect(report.summary.pass).toBeGreaterThan(0);
    expect(results.every((result) => result.passed === true && result.verdict === "PASS")).toBe(true);
    expect(report.reportHash).toMatch(/^sha256:/);
    expect(report.configHash).toMatch(/^sha256:/);
    expect(report.environment.nodeVersion).toMatch(/^v/);
    expect(renderMarkdownReport(report)).toContain("OAN Node Admission Test Report");
    expect(renderMarkdownReport(report)).toContain("## Independence Statement");
    expect(renderMarkdownReport(report)).toContain("| Verdict | Passed | Duration |");
  });

  it("reports unmet network preconditions as explicit FAIL instead of skip", async () => {
    const config = nodeAdmissionConfigSchema.parse({
      node: {
        id: "example-discovery",
        role: "discovery",
        expectedAuthorizedDomains: ["*"],
      },
      execution: {
        allowNetwork: false,
      },
    });
    const healthCase = selfCheckCases.find((testCase) => testCase.id === "endpoint.health");
    expect(healthCase).toBeDefined();
    const results = await runCases(config, [healthCase!]);
    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({
      status: "fail",
      passed: false,
      verdict: "FAIL",
    });
    expect(results[0]?.evidence).toMatchObject({
      reasonCode: "PRECONDITION_FAILED",
    });
    const report = generateReport(config, results);
    expect(report.summary).toMatchObject({
      pass: 0,
      fail: 1,
      total: 1,
      outcome: "fail",
    });
  });

  it("turns thrown case errors into explicit FAIL results", async () => {
    const config = nodeAdmissionConfigSchema.parse({
      node: {
        id: "example-registrar",
        role: "registrar",
        expectedAuthorizedDomains: ["*"],
      },
    });
    const cases: TestCase[] = [
      {
        id: "case.throws",
        title: "Case throws",
        run: () => {
          throw new Error("boom");
        },
      },
    ];
    const results = await runCases(config, cases);
    expect(results[0]).toMatchObject({
      id: "case.throws",
      status: "fail",
      passed: false,
      verdict: "FAIL",
      message: "boom",
    });
  });
});

