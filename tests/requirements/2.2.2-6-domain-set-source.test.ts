// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.2.2-6 domain-set-source", () => {
  it("passes REQ-2.2.2-06-域集合来源", async () => {
    await expectRequirementCheckPass("REQ-2.2.2-06-域集合来源");
  });
});
