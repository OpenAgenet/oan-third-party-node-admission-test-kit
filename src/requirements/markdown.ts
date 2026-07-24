// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import type { RequirementCheckReport } from "./model.js";

export function renderRequirementCheckMarkdown(report: RequirementCheckReport): string {
  const lines = [
    "# OAN Admission Test Kit Requirement Checks",
    "",
    `- Generated at: \`${report.generatedAt}\``,
    `- Outcome: **${report.summary.outcome.toUpperCase()}**`,
    `- Requirement checks: **${report.summary.pass}/${report.summary.total} PASS**`,
    "",
    "| ID | Section | Importance | Verdict | Title | Evidence |",
    "| --- | --- | --- | --- | --- | --- |",
    ...report.results.map((item) => `| \`${item.id}\` | ${item.section} | ${item.importance} | ${item.verdict} | ${escapeTable(item.title)} | ${escapeTable(item.evidence.join("<br>"))} |`),
    "",
    "Every requirement check is binary. The suite does not emit skip, warning, manual-review, or ambiguous verdicts.",
    "",
  ];
  return `${lines.join("\n")}\n`;
}

function escapeTable(value: string): string {
  return value.replaceAll("|", "\\|").replaceAll("\n", " ");
}
