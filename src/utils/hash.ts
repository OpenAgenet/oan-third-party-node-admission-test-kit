// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { createHash } from "node:crypto";
import { stableJson } from "./stableJson.js";

export function sha256Hex(input: string | Buffer): string {
  return createHash("sha256").update(input).digest("hex");
}

export function sha256Json(value: unknown): string {
  return `sha256:${sha256Hex(stableJson(value))}`;
}

