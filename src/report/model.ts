// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import type { NodeAdmissionConfig } from "../config/schema.js";
import type { CaseResult } from "../cases/model.js";

export type AdmissionReport = {
  kitVersion: string;
  generatedAt: string;
  profile: NodeAdmissionConfig["profile"];
  node: NodeAdmissionConfig["node"];
  protocolVersion: NodeAdmissionConfig["protocolVersion"];
  resourceNamespace: NodeAdmissionConfig["resourceNamespace"];
  configHash: string;
  environment: {
    nodeVersion: string;
    platform: string;
    arch: string;
  };
  dependencies: {
    runtime: Record<string, string>;
    development: Record<string, string>;
  };
  fixtures?: {
    packageId: string;
    version: string;
    packageHash: string;
    taxonomySnapshotHash: string;
  };
  summary: {
    pass: number;
    fail: number;
    total: number;
    outcome: "pass" | "fail";
    conclusion: "pass" | "conditional-pass" | "fail";
    totalDurationMs: number;
    levels: Record<string, { pass: number; fail: number; total: number }>;
  };
  results: CaseResult[];
  reportHash: string;
};

