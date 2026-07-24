// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.1.3-3 auditable-expected-result", () => {
  it("passes REQ-2.1.3-03-用例期望可审计", async () => {
    await expectRequirementCheckPass("REQ-2.1.3-03-用例期望可审计");
  });
});
