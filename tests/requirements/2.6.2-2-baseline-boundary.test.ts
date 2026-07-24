// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.6.2-2 baseline-boundary", () => {
  it("passes REQ-2.6.2-02-基线边界", async () => {
    await expectRequirementCheckPass("REQ-2.6.2-02-基线边界");
  });
});
