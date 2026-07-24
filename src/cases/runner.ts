// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import type { NodeAdmissionConfig } from "../config/schema.js";
import type { CaseResult, TestCase } from "./model.js";

export async function runCases(config: NodeAdmissionConfig, cases: TestCase[]): Promise<CaseResult[]> {
  const results: CaseResult[] = [];
  for (const testCase of cases) {
    const started = performance.now();
    try {
      const result = await testCase.run({ config });
      results.push({ ...result, durationMs: Math.round(performance.now() - started) });
    } catch (error) {
      results.push({
        id: testCase.id,
        title: testCase.title,
        status: "fail",
        passed: false,
        verdict: "FAIL",
        message: error instanceof Error ? error.message : String(error),
        durationMs: Math.round(performance.now() - started),
      });
    }
  }
  return results;
}

