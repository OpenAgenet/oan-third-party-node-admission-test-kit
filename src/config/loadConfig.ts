// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { readFileSync } from "node:fs";
import { nodeAdmissionConfigSchema, type NodeAdmissionConfig } from "./schema.js";

export function loadConfig(path: string): NodeAdmissionConfig {
  const raw = JSON.parse(readFileSync(path, "utf8"));
  return nodeAdmissionConfigSchema.parse(raw);
}

