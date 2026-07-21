// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import type { NodeAdmissionConfig } from "../config/schema.js";

export type CaseStatus = "pass" | "fail" | "skip";

export type CaseResult = {
  id: string;
  title: string;
  status: CaseStatus;
  message: string;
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
  return { id, title, status: "pass", message, evidence };
}

export function fail(id: string, title: string, message: string, evidence?: unknown): CaseResult {
  return { id, title, status: "fail", message, evidence };
}

export function skip(id: string, title: string, message: string, evidence?: unknown): CaseResult {
  return { id, title, status: "skip", message, evidence };
}

