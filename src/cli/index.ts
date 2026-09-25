#!/usr/bin/env node
// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn
import { Command } from "commander";
import { loadConfig } from "../config/loadConfig.js";
import { selectSelfCheckCases } from "../cases/selfCheck.js";
import { runCases } from "../cases/runner.js";
import { generateReport } from "../report/generate.js";
import { writeReport } from "../report/writeReport.js";
import { runIsolationPreflight } from "../isolation/preflight.js";
import { writeIsolationPreflightReport } from "../isolation/writePreflightReport.js";

const program = new Command();

program
  .name("oan-node-admission-test")
  .description("OAN third-party Registrar and Discovery node admission test kit.")
  .version("0.1.0-alpha.0");

program
  .command("self-check")
  .description("Run V1-alpha local and optional network self-check cases.")
  .requiredOption("-c, --config <path>", "Path to a node admission profile JSON file.")
  .option("-o, --out <dir>", "Output report directory.", "reports/self-check")
  .action(async (options: { config: string; out: string }) => {
    const config = loadConfig(options.config);
    const results = await runCases(config, selectSelfCheckCases(config));
    const report = generateReport(config, results);
    writeReport(options.out, report);
    console.log(`Wrote ${options.out}/report.json and ${options.out}/report.md`);
    process.exitCode = report.summary.outcome === "pass" ? 0 : 1;
  });

program
  .command("isolation-preflight")
  .description("Validate that a phase-five configuration is isolated from production.")
  .requiredOption("-c, --config <path>", "Path to a phase-five isolation profile JSON file.")
  .option("-o, --out <dir>", "Output report directory.", "reports/phase5-preflight")
  .action((options: { config: string; out: string }) => {
    const report = runIsolationPreflight(loadConfig(options.config));
    writeIsolationPreflightReport(options.out, report);
    console.log(`Wrote ${options.out}/preflight.json and ${options.out}/preflight.md`);
    process.exitCode = report.outcome === "pass" ? 0 : 1;
  });

for (const commandName of ["reference", "formal"] as const) {
  program
    .command(commandName)
    .description(`${commandName} profile placeholder for post-alpha admission workflows.`)
    .action(() => {
      console.error(`${commandName} is intentionally not implemented in V1-alpha. Use self-check for the current release.`);
      process.exitCode = 2;
    });
}

program.parseAsync().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
