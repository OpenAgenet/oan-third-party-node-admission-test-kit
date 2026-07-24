// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import type { AdmissionReport } from "../report/model.js";
import type { FixtureManifest } from "../fixtures/model.js";

export type RequirementCheckStatus = "pass" | "fail";

export type RequirementCheck = {
  id: string;
  section: string;
  importance: "star" | "hash";
  title: string;
  requirement: string;
  evidence: string[];
  verify: (context: RequirementCheckContext) => boolean;
};

export type RequirementCheckContext = {
  fixtureManifest: FixtureManifest;
  fixtureReport: AdmissionReport;
  repeatability: {
    outcome: string;
    driftCount: number;
    repeatCount: number;
  };
  packageJson: {
    scripts?: Record<string, string>;
    files?: string[];
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    engines?: Record<string, string>;
  };
  existingFiles: Set<string>;
};

export type RequirementCheckResult = {
  id: string;
  section: string;
  importance: RequirementCheck["importance"];
  title: string;
  requirement: string;
  status: RequirementCheckStatus;
  passed: boolean;
  verdict: "PASS" | "FAIL";
  message: string;
  evidence: string[];
};

export type RequirementCheckReport = {
  generatedAt: string;
  summary: {
    pass: number;
    fail: number;
    total: number;
    outcome: RequirementCheckStatus;
  };
  results: RequirementCheckResult[];
};
