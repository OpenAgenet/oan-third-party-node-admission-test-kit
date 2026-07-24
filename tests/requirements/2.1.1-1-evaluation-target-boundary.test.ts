// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.1.1-1 evaluation-target-boundary", () => {
  it("passes REQ-2.1.1-01-测试对象边界", async () => {
    await expectRequirementCheckPass("REQ-2.1.1-01-测试对象边界");
  });
});
