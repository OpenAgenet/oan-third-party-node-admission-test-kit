// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { requirementTestFilePrefix, resolveRequirementCheckId } from "../src/requirements/selection.js";

const command = process.platform === "win32" ? "cmd.exe" : "npm";
const requestedId = process.argv[2];
const selectedId = requestedId ? resolveRequirementCheckId(requestedId) : undefined;
const selectedTestFile = selectedId ? findRequirementTestFile(selectedId) : undefined;

const steps: Array<{ title: string; description: string; script: string }> = [
  {
    title: "Preparation 1/2: toolkit implementation precheck",
    description: "Core unit tests for helper modules. These are not requirement checks.",
    script: "test",
  },
  {
    title: "Preparation 2/2: fixed-fixture package precheck",
    description: "Fixture integrity and expected-output checks. These are not requirement checks.",
    script: "test:fixtures",
  },
  {
    title: "Requirement checks: 49 Vitest files",
    description: "Runs the 49 requirement-check Vitest files.",
    script: "test:requirements",
  },
  {
    title: "Evidence preparation: fixture report",
    description: "Generates the closed-loop fixture report used as evidence for requirement checks.",
    script: "fixture:evaluate",
  },
  {
    title: "Post-check A: fixture repeatability validation",
    description: "Repeats fixture evaluation to verify deterministic output. These are not requirement checks.",
    script: "evaluation:repeat",
  },
  {
    title: "Post-check B: requirement report generation",
    description: "Generates the 49-item PASS/FAIL requirement-check report.",
    script: "requirements:check",
  },
  {
    title: "Post-check C: package build validation",
    description: "Compiles the package after all evaluation steps pass.",
    script: "build",
  },
];

const selectedSteps: Array<{ title: string; description: string; script: string; args?: string[] }> = selectedId && selectedTestFile ? [
  {
    title: `Requirement check: ${selectedId}`,
    description: "Runs one selected requirement-check Vitest file.",
    script: "test:requirements",
    args: [selectedTestFile],
  },
  {
    title: `Requirement report: ${selectedId}`,
    description: "Generates a one-item PASS/FAIL requirement-check report.",
    script: "requirements:check",
    args: [selectedId],
  },
] : steps;

for (const step of selectedSteps) {
  console.log("");
  console.log(`== ${step.title} ==`);
  console.log(step.description);

  const args = process.platform === "win32"
    ? ["/d", "/s", "/c", `npm run ${step.script}${step.args?.length ? ` -- ${step.args.join(" ")}` : ""}`]
    : ["run", step.script, ...(step.args?.length ? ["--", ...step.args] : [])];
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.error) {
    console.error(`failed to run npm script "${step.script}": ${result.error.message}`);
  }
  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
    break;
  }
}

function findRequirementTestFile(id: string): string {
  const prefix = requirementTestFilePrefix(id);
  const requirementsDir = join("tests", "requirements");
  const matches = readdirSync(requirementsDir)
    .filter((fileName) => fileName.startsWith(prefix) && fileName.endsWith(".test.ts"));

  if (matches.length !== 1) {
    throw new Error(`Expected one requirement test file for "${id}", found ${matches.length}.`);
  }

  return join(requirementsDir, matches[0]);
}
