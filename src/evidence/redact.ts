// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

const secretKeyPattern = /(authorization|cookie|set-cookie|x-api-key|token|secret|password|privatekey)/i;
const secretValuePattern = /(postgres:\/\/|mysql:\/\/|mongodb:\/\/|private-key|super-secret|[A-Za-z]:\\[^\s"]+|\/(?:root|home|var|etc)\/[^\s"]+)/i;

export function redactValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactValue);
  }
  if (value && typeof value === "object") {
    const output: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      output[key] = secretKeyPattern.test(key) ? "[REDACTED]" : redactValue(item);
    }
    return output;
  }
  if (typeof value === "string" && secretValuePattern.test(value)) {
    return "[REDACTED]";
  }
  return value;
}

