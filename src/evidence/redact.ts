// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

const secretKeyPattern = /(authorization|cookie|set-cookie|x-api-key|token|secret|password|privatekey)/i;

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
  return value;
}

