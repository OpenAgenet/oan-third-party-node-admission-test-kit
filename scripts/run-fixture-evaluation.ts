// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { loadConfig } from "../src/config/loadConfig.js";
import { runCases } from "../src/cases/runner.js";
import { fixtureEvaluationCases } from "../src/fixtures/evaluateFixturePackage.js";
import { loadFixturePackage } from "../src/fixtures/loadFixturePackage.js";
import { generateReport } from "../src/report/generate.js";
import { writeReport } from "../src/report/writeReport.js";

const fixturesRoot = resolve("fixtures/v1-alpha");
const outRoot = resolve("reports/fixtures-v1-alpha");
const configPath = resolve(fixturesRoot, "configs/reference-registrar.local.json");
const reportDir = resolve(outRoot, "closed-loop-fixture-evaluation");

mkdirSync(outRoot, { recursive: true });

const config = loadConfig(configPath);
const fixturePackage = loadFixturePackage(fixturesRoot);
const results = await runCases(config, fixtureEvaluationCases(fixturePackage));
const report = generateReport(config, results, fixturePackage);

writeReport(reportDir, report);
console.log(`fixture package: ${fixturePackage.manifest.packageId}@${fixturePackage.manifest.version}`);
console.log(`fixture package hash: ${fixturePackage.packageHash}`);
console.log(`report: ${report.summary.outcome.toUpperCase()} (${report.summary.pass}/${report.summary.total} passed)`);
console.log(`wrote ${reportDir}/report.json and ${reportDir}/report.md`);

process.exitCode = report.summary.outcome === "pass" ? 0 : 1;
