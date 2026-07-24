// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { requirementChecks } from "./checks.js";
import type { RequirementCheck } from "./model.js";

export function resolveRequirementCheckId(rawId: string): string {
  const id = rawId.trim().replace(/^`|`$/g, "");
  const exact = requirementChecks.find((item) => item.id === id);
  if (exact) {
    return exact.id;
  }

  const matches = requirementChecks.filter((item) => item.id.startsWith(`${id}-`));
  if (matches.length === 1) {
    return matches[0].id;
  }
  if (matches.length > 1) {
    throw new Error(`Requirement ID "${id}" is ambiguous. Use the full ID.`);
  }

  throw new Error(`Unknown requirement ID "${id}".`);
}

export function selectRequirementChecks(ids?: string[]): RequirementCheck[] {
  if (!ids || ids.length === 0) {
    return requirementChecks;
  }

  const selectedIds = new Set(ids.map(resolveRequirementCheckId));
  return requirementChecks.filter((item) => selectedIds.has(item.id));
}

export function requirementTestFilePrefix(id: string): string {
  const match = /^REQ-(\d+\.\d+\.\d+)-0?(\d+)-/.exec(resolveRequirementCheckId(id));
  if (!match) {
    throw new Error(`Cannot derive test-file prefix from requirement ID "${id}".`);
  }
  return `${match[1]}-${Number.parseInt(match[2], 10)}-`;
}
