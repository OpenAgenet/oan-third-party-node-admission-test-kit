// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { requirementChecks } from "./checks.js";
import type { RequirementCheck, RequirementCheckContext, RequirementCheckReport, RequirementCheckResult } from "./model.js";

export function evaluateRequirementChecks(
  context: RequirementCheckContext,
  checks: RequirementCheck[] = requirementChecks,
): RequirementCheckReport {
  const results = checks.map((item): RequirementCheckResult => {
    const passed = item.verify(context);
    return {
      id: item.id,
      section: item.section,
      importance: item.importance,
      title: item.title,
      requirement: item.requirement,
      status: passed ? "pass" : "fail",
      passed,
      verdict: passed ? "PASS" : "FAIL",
      message: passed ? "Requirement check passed." : "Requirement check failed.",
      evidence: item.evidence,
    };
  });
  const pass = results.filter((item) => item.passed).length;
  const fail = results.length - pass;
  return {
    generatedAt: new Date().toISOString(),
    summary: {
      pass,
      fail,
      total: results.length,
      outcome: fail === 0 ? "pass" : "fail",
    },
    results,
  };
}
