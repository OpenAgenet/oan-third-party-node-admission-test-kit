// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const targets = process.argv.slice(2);
const defaultTargets = readdirSync(join("tests", "requirements"))
  .filter((fileName) => /^\d+\.\d+\.\d+-\d+-.*\.test\.ts$/.test(fileName))
  .sort()
  .map((fileName) => join("tests", "requirements", fileName));
const vitestArgs = ["run", ...(targets.length > 0 ? targets : defaultTargets)];
const args = [resolve("node_modules/vitest/vitest.mjs"), ...vitestArgs];

const result = spawnSync(process.execPath, args, { stdio: "inherit" });

if (result.error) {
  console.error(`failed to run requirement tests: ${result.error.message}`);
}

process.exitCode = result.status ?? 1;
