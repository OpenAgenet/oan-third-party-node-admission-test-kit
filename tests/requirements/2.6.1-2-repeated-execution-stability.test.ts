// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.6.1-2 repeated-execution-stability", () => {
  it("passes REQ-2.6.1-02-重复运行稳定性", async () => {
    await expectRequirementCheckPass("REQ-2.6.1-02-重复运行稳定性");
  });
});
