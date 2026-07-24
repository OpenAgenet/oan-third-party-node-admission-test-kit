// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.7.1-3 report-sections", () => {
  it("passes REQ-2.7.1-03-报告章节", async () => {
    await expectRequirementCheckPass("REQ-2.7.1-03-报告章节");
  });
});
