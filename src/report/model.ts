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
  summary: {
    pass: number;
    fail: number;
    skip: number;
    total: number;
    outcome: "pass" | "fail";
  };
  results: CaseResult[];
  reportHash: string;
};

