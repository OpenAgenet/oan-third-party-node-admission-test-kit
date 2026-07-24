// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.1.2-4 fixtures-mock-evaluation", () => {
  it("passes REQ-2.1.2-04-fixtures-mock测试方式", async () => {
    await expectRequirementCheckPass("REQ-2.1.2-04-fixtures-mock测试方式");
  });
});
