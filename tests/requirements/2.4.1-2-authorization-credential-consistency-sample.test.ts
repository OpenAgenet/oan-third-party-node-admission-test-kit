// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectFixtureCasesPass, expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.4.1-2 authorization-credential-consistency-sample", () => {
  it("passes REQ-2.4.1-02-授权凭证一致性样例", async () => {
    await expectRequirementCheckPass("REQ-2.4.1-02-授权凭证一致性样例");
    await expectFixtureCasesPass([
      "fixture.node.identity-consistent",
      "fixture.node.rejects-lifecycle-mismatch",
      "fixture.registrar.rejects-tampered-proof",
    ]);
  });
});
