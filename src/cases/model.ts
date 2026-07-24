// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import type { NodeAdmissionConfig } from "../config/schema.js";

export type CaseStatus = "pass" | "fail";

export type CaseResult = {
  id: string;
  title: string;
  status: CaseStatus;
  passed: boolean;
  verdict: "PASS" | "FAIL";
  message: string;
  durationMs?: number;
  evidence?: unknown;
};

export type TestCase = {
  id: string;
  title: string;
  run: (context: CaseContext) => Promise<CaseResult> | CaseResult;
};

export type CaseContext = {
  config: NodeAdmissionConfig;
};

export function pass(id: string, title: string, message: string, evidence?: unknown): CaseResult {
  return { id, title, status: "pass", passed: true, verdict: "PASS", message, evidence };
}

export function fail(id: string, title: string, message: string, evidence?: unknown): CaseResult {
  return { id, title, status: "fail", passed: false, verdict: "FAIL", message, evidence };
}

