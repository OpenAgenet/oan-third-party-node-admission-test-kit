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
    `- Suite conclusion: **${report.summary.conclusion.toUpperCase()}**`,
    `- Report hash: \`${report.reportHash}\``,
    `- Config hash: \`${report.configHash}\``,
    `- Protocol version: \`${report.protocolVersion}\``,
    `- Resource namespace: \`${report.resourceNamespace}\``,
    `- Runtime: \`${report.environment.nodeVersion} ${report.environment.platform}/${report.environment.arch}\``,
    `- Total duration: \`${report.summary.totalDurationMs}ms\``,
    ...(report.fixtures
      ? [
          `- Fixture package: \`${report.fixtures.packageId}@${report.fixtures.version}\``,
          `- Fixture package hash: \`${report.fixtures.packageHash}\``,
          `- Taxonomy snapshot hash: \`${report.fixtures.taxonomySnapshotHash}\``,
        ]
      : []),
    "",
    "## Summary",
    "",
    "| Pass | Fail | Total |",
    "| ---: | ---: | ---: |",
    `| ${report.summary.pass} | ${report.summary.fail} | ${report.summary.total} |`,
    "",
    "## Level Summary",
    "",
    "| Level | Pass | Fail | Total |",
    "| --- | ---: | ---: | ---: |",
    ...Object.entries(report.summary.levels).map(([level, value]) => `| ${level} | ${value.pass} | ${value.fail} | ${value.total} |`),
    "",
    "## Scope Boundary",
    "",
    "This report evaluates the fixed offline test kit package only. It does not certify any live Registrar or Discovery node and does not grant OAN governance authorization.",
    "",
    "## Independence Statement",
    "",
    "The fixed-fixture evaluation does not require OAN governance private keys, server root passwords, production database credentials, or production service access.",
    "",
    "## Cases",
    "",
    "| ID | Verdict | Passed | Duration | Message |",
    "| --- | --- | --- | ---: | --- |",
    ...report.results.map((result) => `| \`${result.id}\` | ${result.verdict} | ${result.passed ? "true" : "false"} | ${result.durationMs ?? 0}ms | ${escapeTable(result.message)} |`),
    "",
    "## Remediation And Retest",
    "",
    "Any failed case should be fixed in the test kit or fixture package, then rerun with the same frozen fixtures before issuing a final evaluation report.",
    "",
  ];
  return `${lines.join("\n")}\n`;
}

function escapeTable(value: string): string {
  return value.replaceAll("|", "\\|").replaceAll("\n", " ");
}

