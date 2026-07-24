// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.7.2-4 independence-statement", () => {
  it("passes REQ-2.7.2-04-独立性声明", async () => {
    await expectRequirementCheckPass("REQ-2.7.2-04-独立性声明");
  });
});
