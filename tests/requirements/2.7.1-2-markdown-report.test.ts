// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.7.1-2 markdown-report", () => {
  it("passes REQ-2.7.1-02-Markdown报告", async () => {
    await expectRequirementCheckPass("REQ-2.7.1-02-Markdown报告");
  });
});
