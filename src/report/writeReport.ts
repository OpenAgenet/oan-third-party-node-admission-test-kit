// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { AdmissionReport } from "./model.js";
import { renderMarkdownReport } from "./markdown.js";

export function writeReport(outDir: string, report: AdmissionReport): void {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "report.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");
  writeFileSync(join(outDir, "report.md"), renderMarkdownReport(report), "utf8");
}

