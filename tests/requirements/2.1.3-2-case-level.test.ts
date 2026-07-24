// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.1.3-2 case-level", () => {
  it("passes REQ-2.1.3-02-用例分级", async () => {
    await expectRequirementCheckPass("REQ-2.1.3-02-用例分级");
  });
});
