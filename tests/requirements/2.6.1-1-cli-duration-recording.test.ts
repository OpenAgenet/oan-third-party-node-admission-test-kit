// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { describe, it } from "vitest";
import { expectRequirementCheckPass } from "./requirementCheckHelper.js";

describe("2.6.1-1 cli-duration-recording", () => {
  it("passes REQ-2.6.1-01-CLI执行耗时记录", async () => {
    await expectRequirementCheckPass("REQ-2.6.1-01-CLI执行耗时记录");
  });
});
