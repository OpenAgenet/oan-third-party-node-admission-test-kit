// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectFixtureCasesPass, expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.2.2-5 did-package-metadata-consistency", () => {
  it("passes REQ-2.2.2-05-DID与包元数据一致性", async () => {
    await expectRequirementCheckPass("REQ-2.2.2-05-DID与包元数据一致性");
    await expectFixtureCasesPass([
      "fixture.registrar.rejects-package-hash-mismatch",
      "fixture.registrar.rejects-subject-control-challenge-mismatch",
      "fixture.registrar.rejects-missing-controller-authorization-proof",
      "fixture.registrar.rejects-controller-authorization-mismatch",
    ]);
  });
});
