// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.4.1-3 authorization-status-sample", () => {
  it("passes REQ-2.4.1-03-授权状态样例", async () => {
    await expectRequirementCheckPass("REQ-2.4.1-03-授权状态样例");
  });
});
