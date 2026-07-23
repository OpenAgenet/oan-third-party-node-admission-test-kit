// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import type { AdmissionReport } from "./model.js";

export function renderMarkdownReport(report: AdmissionReport): string {
  const lines = [
    "# OAN Node Admission Test Report",
    "",
    `- Profile: \`${report.profile}\``,
    `- Node: \`${report.node.role}:${report.node.id}\``,
    `- Generated at: \`${report.generatedAt}\``,
    `- Outcome: **${report.summary.outcome.toUpperCase()}**`,
    `- Report hash: \`${report.reportHash}\``,
    "",
    "## Summary",
    "",
    "| Pass | Fail | Total |",
    "| ---: | ---: | ---: |",
    `| ${report.summary.pass} | ${report.summary.fail} | ${report.summary.total} |`,
    "",
    "## Cases",
    "",
    "| ID | Verdict | Passed | Message |",
    "| --- | --- | --- | --- |",
    ...report.results.map((result) => `| \`${result.id}\` | ${result.verdict} | ${result.passed ? "true" : "false"} | ${escapeTable(result.message)} |`),
    "",
  ];
  return `${lines.join("\n")}\n`;
}

function escapeTable(value: string): string {
  return value.replaceAll("|", "\\|").replaceAll("\n", " ");
}

