// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.4.2-3 revoked-state", () => {
  it("passes REQ-2.4.2-03-revoked状态样例", async () => {
    await expectRequirementCheckPass("REQ-2.4.2-03-revoked状态样例");
  });
});
