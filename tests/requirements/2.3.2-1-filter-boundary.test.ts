// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectFixtureCasesPass, expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.3.2-1 filter-boundary", () => {
  it("passes REQ-2.3.2-01-过滤条件边界", async () => {
    await expectRequirementCheckPass("REQ-2.3.2-01-过滤条件边界");
    await expectFixtureCasesPass([
      "fixture.discovery.filters-by-domain-and-lifecycle",
      "fixture.discovery.rejects-invalid-filter",
      "fixture.discovery.rejects-invalid-capability-tag",
      "fixture.discovery.rejects-invalid-resource-type",
      "fixture.discovery.rejects-invalid-protocol",
      "fixture.discovery.rejects-negative-limit",
      "fixture.discovery.rejects-oversized-limit",
      "fixture.discovery.rejects-too-short-query",
    ]);
  });
});
