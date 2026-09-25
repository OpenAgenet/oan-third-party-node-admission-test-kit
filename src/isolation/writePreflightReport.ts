import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { IsolationPreflightReport } from "./preflight.js";

export function writeIsolationPreflightReport(outDir: string, report: IsolationPreflightReport): void {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "preflight.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");
  const lines = [
    "# OAN Phase Five Isolation Preflight",
    "",
    `- Outcome: **${report.outcome.toUpperCase()}**`,
    `- Environment: \`${report.environmentId ?? "missing"}\``,
    "",
    "| Check | Result | Message |",
    "| --- | --- | --- |",
    ...report.checks.map((item) => `| \`${item.id}\` | ${item.passed ? "PASS" : "FAIL"} | ${item.message} |`),
    "",
    "This is a read-only startup gate. It does not contact production services or perform governance writes.",
    "",
  ];
  writeFileSync(join(outDir, "preflight.md"), lines.join("\n"), "utf8");
}
