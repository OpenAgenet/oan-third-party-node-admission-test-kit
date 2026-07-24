// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectFixtureCasesPass, expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.7.2-3 evidence-integrity", () => {
  it("passes REQ-2.7.2-03-证据完整性", async () => {
    await expectRequirementCheckPass("REQ-2.7.2-03-证据完整性");
    await expectFixtureCasesPass([
      "fixture.crypto.accepts-valid-signature",
      "fixture.crypto.rejects-tampered-payload",
      "fixture.governance.accepts-active-registrar-authorization",
      "fixture.governance.rejects-revoked-discovery-authorization",
      "fixture.provenance.records-public-source",
    ]);
  });
});
