// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, expect, it } from "vitest";
import { nodeAdmissionConfigSchema } from "../src/config/schema.js";
import { selfCheckCases } from "../src/cases/selfCheck.js";
import { runCases } from "../src/cases/runner.js";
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
    const results = await runCases(config, selfCheckCases);
    const report = generateReport(config, results);
    expect(report.summary.fail).toBe(0);
    expect(report.summary.pass).toBeGreaterThan(0);
    expect(report.reportHash).toMatch(/^sha256:/);
    expect(renderMarkdownReport(report)).toContain("OAN Node Admission Test Report");
  });
});

