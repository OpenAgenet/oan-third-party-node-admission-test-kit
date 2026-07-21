// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { redactValue } from "./redact.js";

export function writeEvidence(outDir: string, caseId: string, value: unknown): string {
  const evidenceDir = join(outDir, "evidence");
  mkdirSync(evidenceDir, { recursive: true });
  const file = join(evidenceDir, `${caseId}.json`);
  writeFileSync(file, `${JSON.stringify(redactValue(value), null, 2)}\n`, "utf8");
  return file;
}

