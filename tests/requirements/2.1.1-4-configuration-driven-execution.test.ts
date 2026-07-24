// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.1.1-4 configuration-driven-execution", () => {
  it("passes REQ-2.1.1-04-配置文件驱动", async () => {
    await expectRequirementCheckPass("REQ-2.1.1-04-配置文件驱动");
  });
});
