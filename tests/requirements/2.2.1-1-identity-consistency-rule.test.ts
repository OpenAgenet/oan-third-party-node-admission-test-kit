// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectFixtureCasesPass, expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.2.1-1 identity-consistency-rule", () => {
  it("passes REQ-2.2.1-01-身份一致性规则", async () => {
    await expectRequirementCheckPass("REQ-2.2.1-01-身份一致性规则");
    await expectFixtureCasesPass([
      "fixture.node.identity-consistent",
      "fixture.node.rejects-role-mismatch",
      "fixture.node.rejects-did-mismatch",
      "fixture.node.rejects-endpoint-mismatch",
      "fixture.node.rejects-domain-mismatch",
      "fixture.node.rejects-protocol-version-mismatch",
      "fixture.node.rejects-lifecycle-mismatch",
    ]);
  });
});
