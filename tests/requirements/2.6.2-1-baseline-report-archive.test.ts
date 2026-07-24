// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.6.2-1 baseline-report-archive", () => {
  it("passes REQ-2.6.2-01-基线报告归档", async () => {
    await expectRequirementCheckPass("REQ-2.6.2-01-基线报告归档");
  });
});
