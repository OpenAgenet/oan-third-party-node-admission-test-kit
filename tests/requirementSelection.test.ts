// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, expect, it } from "vitest";
import { requirementTestFilePrefix, resolveRequirementCheckId, selectRequirementChecks } from "../src/requirements/selection.js";

describe("requirement check selection", () => {
  it("resolves a full self-describing requirement ID", () => {
    expect(resolveRequirementCheckId("REQ-2.2.2-04-非规范域拒绝")).toBe("REQ-2.2.2-04-非规范域拒绝");
  });

  it("resolves a unique short requirement ID", () => {
    expect(resolveRequirementCheckId("REQ-2.2.2-04")).toBe("REQ-2.2.2-04-非规范域拒绝");
  });

  it("keeps reports and tests mapped to the canonical requirement check", () => {
    const selected = selectRequirementChecks(["REQ-2.2.2-04"]);
    expect(selected).toHaveLength(1);
    expect(selected[0].id).toBe("REQ-2.2.2-04-非规范域拒绝");
    expect(requirementTestFilePrefix(selected[0].id)).toBe("2.2.2-4-");
  });

  it("rejects an unknown requirement ID", () => {
    expect(() => resolveRequirementCheckId("REQ-9.9.9-99")).toThrow(/Unknown requirement ID/);
  });
});
