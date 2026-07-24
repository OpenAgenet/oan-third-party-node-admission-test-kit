// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectFixtureCasesPass, expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.5.1-2 abnormal-input-handling", () => {
  it("passes REQ-2.5.1-02", async () => {
    await expectRequirementCheckPass("REQ-2.5.1-02");
    await expectFixtureCasesPass([
      "fixture.discovery.rejects-malformed-json",
      "fixture.discovery.rejects-oversized-body",
      "fixture.discovery.rejects-invalid-method",
      "fixture.discovery.rejects-missing-required-field",
      "fixture.discovery.rejects-empty-body",
      "fixture.discovery.rejects-wrong-query-type",
      "fixture.discovery.rejects-wrong-content-type",
    ]);
  });
});
