// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.2.2-3 parent-child-domain-coverage", () => {
  it("passes REQ-2.2.2-03-父子域覆盖关系", async () => {
    await expectRequirementCheckPass("REQ-2.2.2-03-父子域覆盖关系");
  });
});
