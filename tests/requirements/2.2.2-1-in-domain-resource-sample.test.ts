// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.2.2-1 in-domain-resource-sample", () => {
  it("passes REQ-2.2.2-01-域内资源样例", async () => {
    await expectRequirementCheckPass("REQ-2.2.2-01-域内资源样例");
  });
});
