// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repository = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const workspace = resolve(repository, "..");
const npm = "npm";
const cargo = process.platform === "win32" ? "cargo.exe" : "cargo";

const gates = [
  ["oan-protocol-common", cargo, ["test", "--workspace"]],
  ["oan-root-services", cargo, ["test", "-p", "root-node"]],
  ["oan-registrar-node", cargo, ["test", "-p", "registrar-node"]],
  ["oan-discovery-node", cargo, ["test", "-p", "discovery-node"]],
  ["oan-sdk-ts", npm, ["run", "typecheck"]],
  ["oan-sdk-ts", npm, ["run", "build"]],
  ["oan-sdk-ts", npm, ["test"]],
  ["oan-identity-runtime", npm, ["run", "typecheck"]],
  ["oan-identity-runtime", npm, ["run", "build"]],
  ["oan-identity-runtime", npm, ["test"]],
  ["oan-identity-gateway", cargo, ["test", "--lib", "--bins"]],
  ["oan-identity-gateway", cargo, ["test", "--test", "boundary", "--test", "outbound_presentation", "--test", "windows_pipe"]],
  ["oan-identity-sidecar", cargo, ["test", "--lib", "--bins"]],
  ["oan-identity-sidecar", cargo, ["test", "--test", "boundary", "--test", "outbound_presentation", "--test", "windows_pipe"]],
  ["oan-trust-indexer", cargo, ["test", "--workspace"]],
  ["oan-agent-e2e-demos", npm, ["run", "typecheck"]],
  ["oan-agent-e2e-demos", npm, ["test"]],
  ["oan-third-party-node-admission-test-kit", npm, ["run", "build"]],
  ["oan-third-party-node-admission-test-kit", npm, ["test"]],
];

for (const [name, command, args] of gates) {
  const cwd = resolve(workspace, name);
  if (!existsSync(cwd)) throw new Error(`step4_local_gate_repository_missing:${name}`);
  const executable = process.platform === "win32" && command === npm
    ? process.env.ComSpec ?? "cmd.exe" : command;
  const commandArgs = process.platform === "win32" && command === npm
    ? ["/d", "/s", "/c", "npm", ...args] : args;
  const result = spawnSync(executable, commandArgs, { cwd, stdio: "inherit", shell: false });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
