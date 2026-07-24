// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.1.3-1 stable-case-identifiers", () => {
  it("passes REQ-2.1.3-01-稳定用例编号", async () => {
    await expectRequirementCheckPass("REQ-2.1.3-01-稳定用例编号");
  });
});
