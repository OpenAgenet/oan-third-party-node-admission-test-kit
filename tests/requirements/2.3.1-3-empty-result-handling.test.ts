// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.3.1-3 empty-result-handling", () => {
  it("passes REQ-2.3.1-03-空结果处理样例", async () => {
    await expectRequirementCheckPass("REQ-2.3.1-03-空结果处理样例");
  });
});
