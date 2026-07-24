// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectFixtureCasesPass, expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.2.3-1 credential-sample-validation", () => {
  it("passes REQ-2.2.3-01-凭证样例校验", async () => {
    await expectRequirementCheckPass("REQ-2.2.3-01-凭证样例校验");
    await expectFixtureCasesPass([
      "fixture.registrar.rejects-tampered-proof",
      "fixture.registrar.rejects-credential-subject-mismatch",
      "fixture.registrar.rejects-credential-domain-mismatch",
      "fixture.registrar.rejects-credential-hash-mismatch",
      "fixture.registrar.rejects-missing-credential-proof",
      "fixture.registrar.rejects-missing-package-proof",
    ]);
  });
});
