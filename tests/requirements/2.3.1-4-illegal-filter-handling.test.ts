// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectFixtureCasesPass, expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.3.1-4 illegal-filter-handling", () => {
  it("passes REQ-2.3.1-04-非法过滤条件样例", async () => {
    await expectRequirementCheckPass("REQ-2.3.1-04-非法过滤条件样例");
    await expectFixtureCasesPass([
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
