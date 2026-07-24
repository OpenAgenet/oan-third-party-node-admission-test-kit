// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectFixtureCasesPass, expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.2.2-4 noncanonical-domain-rejection", () => {
  it("passes REQ-2.2.2-04-非规范域拒绝", async () => {
    await expectRequirementCheckPass("REQ-2.2.2-04-非规范域拒绝");
    await expectFixtureCasesPass([
      "fixture.domains.rejects-noncanonical",
      "fixture.domains.rejects-unknown-domain",
      "fixture.domains.rejects-uppercase-domain",
      "fixture.domains.rejects-duplicate-domain",
      "fixture.domains.rejects-wildcard-mixed",
    ]);
  });
});
