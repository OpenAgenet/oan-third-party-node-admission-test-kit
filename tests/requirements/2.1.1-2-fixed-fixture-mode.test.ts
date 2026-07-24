// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.1.1-2 fixed-fixture-mode", () => {
  it("passes REQ-2.1.1-02-固定fixtures测评模式", async () => {
    await expectRequirementCheckPass("REQ-2.1.1-02-固定fixtures测评模式");
  });
});
