// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.7.2-5 transparent-determination-rules", () => {
  it("passes REQ-2.7.2-05-判定规则透明", async () => {
    await expectRequirementCheckPass("REQ-2.7.2-05-判定规则透明");
  });
});
